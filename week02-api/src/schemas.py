from pydantic import BaseModel, EmailStr
from datetime import date
from typing import Optional

class StudentCreate(BaseModel):
    StudentID: str
    StudentName: str
    DateOfBirth: Optional[date] = None
    StudentEmail: Optional[EmailStr] = None
    Major: Optional[str] = None

class StudentUpdate(BaseModel):
    StudentName: str
    DateOfBirth: Optional[date] = None
    StudentEmail: Optional[EmailStr] = None
    Major: Optional[str] = None

class EnrollmentCreate(BaseModel):
    StudentID: str
    CourseID: str
    EnrollmentDate: date