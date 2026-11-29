from datetime import date
from typing import Optional
from pydantic import BaseModel


class StudentCreate(BaseModel):
    student_id: str
    full_name: str
    date_of_birth: Optional[date] = None
    hometown: Optional[str] = None
    national_id: str
    email: str
    department_id: str


class StudentUpdate(BaseModel):
    full_name: str
    date_of_birth: Optional[date] = None
    hometown: Optional[str] = None
    national_id: str
    email: str
    department_id: str


class EnrollmentCreate(BaseModel):
    student_id: str
    course_id: str
