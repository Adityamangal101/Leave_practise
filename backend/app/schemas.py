from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    leaveBalance: int
    createdAt: datetime

    class Config:
        orm_mode = True


class LeaveResponse(BaseModel):
    id: int
    userId: int
    startDate: date
    endDate: date
    leaveType: str
    totalDays: int
    status: str
    managerComment: Optional[str]
    createdAt: datetime
    # user: Optional[UserResponse]

    class Config:
        orm_mode = True