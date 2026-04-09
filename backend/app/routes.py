from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import List
from jose import jwt, JWTError
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import os

from .database import SessionLocal
from .models import User, Leave
from .schemas import UserResponse, LeaveResponse
from .utils import hash_password, verify_password, create_token

router = APIRouter()
security = HTTPBearer()
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"


# -------------------- DB Dependency --------------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# -------------------- Auth Dependency --------------------
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("id")
    except JWTError:
        raise HTTPException(status_code=401, detail="Unauthorized")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return user


# -------------------- Utility --------------------
def calculate_leave_days(start_date, end_date):
    total_days = 0
    current = start_date
    while current <= end_date:
        if current.weekday() < 5:  # Exclude weekends
            total_days += 1
        current += timedelta(days=1)
    return total_days


def check_overlap(db, user_id, start_date, end_date):
    return (
        db.query(Leave)
        .filter(
            Leave.user_id == user_id,
            Leave.status.in_(["pending", "approved"]),
            Leave.start_date <= end_date,
            Leave.end_date >= start_date,
        )
        .first()
    )


# =========================================================
# AUTH ROUTES
# =========================================================

@router.post("/auth/register", response_model=UserResponse, status_code=201)
def register(data: dict, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == data["email"]).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")

    user = User(
        name=data["name"],
        email=data["email"],
        password=hash_password(data["password"]),
        role=data.get("role", "employee"),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "leaveBalance": user.leave_balance,
        "createdAt": user.created_at,
    }


@router.post("/auth/login")
def login(data: dict, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data["email"]).first()
    if not user or not verify_password(data["password"], user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_token({"id": user.id})
    return {
        "token": token,
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "leaveBalance": user.leave_balance,
        "createdAt": user.created_at,
    }


@router.get("/auth/me", response_model=UserResponse)
def me(user: User = Depends(get_current_user)):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "leaveBalance": user.leave_balance,
        "createdAt": user.created_at,
    }


@router.post("/auth/logout")
def logout():
    return {"message": "Logged out successfully"}


# =========================================================
# LEAVE ROUTES
# =========================================================

@router.post("/leaves/apply", response_model=LeaveResponse, status_code=201)
def apply_leave(data: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):

    start_date = datetime.strptime(data["startDate"], "%Y-%m-%d").date()
    end_date = datetime.strptime(data["endDate"], "%Y-%m-%d").date()

    if start_date > end_date:
        raise HTTPException(status_code=400, detail="Invalid date range")

    if check_overlap(db, user.id, start_date, end_date):
        raise HTTPException(status_code=400, detail="Leave overlaps existing leave")

    total_days = calculate_leave_days(start_date, end_date)

    if total_days > user.leave_balance:
        raise HTTPException(status_code=400, detail="Insufficient leave balance")

    user.leave_balance -= total_days

    leave = Leave(
        user_id=user.id,
        start_date=start_date,
        end_date=end_date,
        leave_type=data["leaveType"],
        total_days=total_days,
        status="pending",
    )

    db.add(leave)
    db.commit()
    db.refresh(leave)

    return {
        "id": leave.id,
        "userId": leave.user_id,
        "startDate": leave.start_date,
        "endDate": leave.end_date,
        "leaveType": leave.leave_type,
        "totalDays": leave.total_days,
        "status": leave.status,
        "managerComment": leave.manager_comment,
        "createdAt": leave.created_at,
    }


@router.get("/leaves/my-leaves", response_model=List[LeaveResponse])
def my_leaves(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    leaves = db.query(Leave).filter(Leave.user_id == user.id).all()

    return [
        {
            "id": l.id,
            "userId": l.user_id,
            "startDate": l.start_date,
            "endDate": l.end_date,
            "leaveType": l.leave_type,
            "totalDays": l.total_days,
            "status": l.status,
            "managerComment": l.manager_comment,
            "createdAt": l.created_at,
        }
        for l in leaves
    ]


@router.put("/leaves/cancel/{id}", response_model=LeaveResponse)
def cancel_leave(id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    leave = db.query(Leave).filter(Leave.id == id, Leave.user_id == user.id).first()

    if not leave:
        raise HTTPException(status_code=404, detail="Leave not found")

    if leave.status != "pending":
        raise HTTPException(status_code=400, detail="Only pending leaves can be cancelled")

    user.leave_balance += leave.total_days
    leave.status = "cancelled"

    db.commit()
    db.refresh(leave)

    return {
        "id": leave.id,
        "userId": leave.user_id,
        "startDate": leave.start_date,
        "endDate": leave.end_date,
        "leaveType": leave.leave_type,
        "totalDays": leave.total_days,
        "status": leave.status,
        "managerComment": leave.manager_comment,
        "createdAt": leave.created_at,
    }


@router.get("/leaves/calendar", response_model=List[LeaveResponse])
def calendar(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    leaves = db.query(Leave).filter(Leave.status == "approved").all()

    return [
        {
            "id": l.id,
            "userId": l.user_id,
            "startDate": l.start_date,
            "endDate": l.end_date,
            "leaveType": l.leave_type,
            "totalDays": l.total_days,
            "status": l.status,
            "managerComment": l.manager_comment,
            "createdAt": l.created_at,
        }
        for l in leaves
    ]


# =========================================================
# MANAGER ROUTES
# =========================================================

@router.get("/manager/pending", response_model=List[LeaveResponse])
def pending_leaves(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role != "manager":
        raise HTTPException(status_code=401, detail="Unauthorized")

    leaves = db.query(Leave).filter(Leave.status == "pending").all()

    return [
        {
            "id": l.id,
            "userId": l.user_id,
            "startDate": l.start_date,
            "endDate": l.end_date,
            "leaveType": l.leave_type,
            "totalDays": l.total_days,
            "status": l.status,
            "managerComment": l.manager_comment,
            "createdAt": l.created_at,
        }
        for l in leaves
    ]


@router.put("/manager/approve/{id}", response_model=LeaveResponse)
def approve_leave(id: int, data: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role != "manager":
        raise HTTPException(status_code=401, detail="Unauthorized")

    leave = db.query(Leave).filter(Leave.id == id).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Leave not found")

    leave.status = "approved"
    leave.manager_comment = data.get("managerComment")

    db.commit()
    db.refresh(leave)

    return {
        "id": leave.id,
        "userId": leave.user_id,
        "startDate": leave.start_date,
        "endDate": leave.end_date,
        "leaveType": leave.leave_type,
        "totalDays": leave.total_days,
        "status": leave.status,
        "managerComment": leave.manager_comment,
        "createdAt": leave.created_at,
    }


@router.put("/manager/reject/{id}", response_model=LeaveResponse)
def reject_leave(id: int, data: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role != "manager":
        raise HTTPException(status_code=401, detail="Unauthorized")

    leave = db.query(Leave).filter(Leave.id == id).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Leave not found")

    leave.status = "rejected"
    leave.manager_comment = data.get("managerComment")

    employee = db.query(User).filter(User.id == leave.user_id).first()
    employee.leave_balance += leave.total_days

    db.commit()
    db.refresh(leave)

    return {
        "id": leave.id,
        "userId": leave.user_id,
        "startDate": leave.start_date,
        "endDate": leave.end_date,
        "leaveType": leave.leave_type,
        "totalDays": leave.total_days,
        "status": leave.status,
        "managerComment": leave.manager_comment,
        "createdAt": leave.created_at,
    }


# =========================================================
# ANALYTICS
# =========================================================

@router.get("/analytics/dashboard")
def dashboard(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    total_employees = db.query(User).count()
    total_leaves = db.query(Leave).count()
    approved_leaves = db.query(Leave).filter(Leave.status == "approved").count()
    pending_leaves = db.query(Leave).filter(Leave.status == "pending").count()

    leave_type_distribution = (
        db.query(Leave.leave_type, func.count(Leave.id))
        .group_by(Leave.leave_type)
        .all()
    )

    monthly_leave_count = (
        db.query(func.month(Leave.created_at), func.count(Leave.id))
        .group_by(func.month(Leave.created_at))
        .all()
    )

    return {
        "totalEmployees": total_employees,
        "totalLeaves": total_leaves,
        "approvedLeaves": approved_leaves,
        "pendingLeaves": pending_leaves,
        "leaveTypeDistribution": [
            {"name": lt, "value": count} for lt, count in leave_type_distribution
        ],
        "monthlyLeaveCount": [
            {"month": str(month), "count": count}
            for month, count in monthly_leave_count
        ],
    }