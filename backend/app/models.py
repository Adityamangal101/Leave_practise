from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    name = Column(String(100))
    email = Column(String(100), unique=True)
    password = Column(String(255))
    role = Column(String(20), default="employee")
    leave_balance = Column(Integer, default=20)
    created_at = Column(DateTime, server_default=func.now())

    leaves = relationship("Leave", back_populates="user")

    

class Leave(Base):
    __tablename__ = "leaves"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    start_date = Column(Date)
    end_date = Column(Date)
    leave_type = Column(String(20))
    total_days = Column(Integer)
    status = Column(String(20), default="pending")
    manager_comment = Column(String(255), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="leaves")