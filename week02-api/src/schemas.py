from datetime import date
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field, ConfigDict


# --- STUDENT SCHEMAS ---
class StudentBase(BaseModel):
    full_name: str = Field(..., max_length=100, description="Họ và tên sinh viên", examples=["Trần Bảo Đăng"])
    gender: Literal["Male", "Female"] = Field(..., description="Giới tính (`Male` hoặc `Female`)", examples=["Male"])
    birth_date: date = Field(..., description="Ngày sinh (YYYY-MM-DD)", examples=["2007-09-21"])
    phone_number: str = Field(..., max_length=15, description="Số điện thoại (duy nhất)", examples=["0123456789"])
    email: EmailStr = Field(..., max_length=100, description="Địa chỉ email (duy nhất)", examples=["tranbaodang@gmail.com"])


class StudentCreate(StudentBase):
    student_id: str = Field(..., max_length=10, description="Mã số sinh viên (khóa chính)", examples=["25520244"])


class StudentUpdate(BaseModel):
    full_name: Optional[str] = Field(None, max_length=100, description="Họ và tên sinh viên", examples=["Trần Bảo Đăng"])
    gender: Optional[Literal["Male", "Female"]] = Field(None, description="Giới tính (`Male` hoặc `Female`)", examples=["Male"])
    birth_date: Optional[date] = Field(None, description="Ngày sinh (YYYY-MM-DD)", examples=["2007-09-21"])
    phone_number: Optional[str] = Field(None, max_length=15, description="Số điện thoại (duy nhất)", examples=["0123456789"])
    email: Optional[EmailStr] = Field(None, max_length=100, description="Địa chỉ email (duy nhất)", examples=["tranbaodang@gmail.com"])


class StudentResponse(StudentBase):
    student_id: str = Field(..., max_length=10, description="Mã số sinh viên (khóa chính)", examples=["25520244"])

    model_config = ConfigDict(from_attributes=True)


# --- COURSE SCHEMAS ---
class CourseWithCountResponse(BaseModel):
    course_id: str = Field(..., max_length=10, description="Mã môn học", examples=["CS115"])
    course_name: str = Field(..., max_length=100, description="Tên môn học", examples=["Toán cho khoa học máy tính"])
    instructor_id: str = Field(..., max_length=10, description="Mã giảng viên phụ trách", examples=["I001"])
    student_count: int = Field(..., description="Tổng số sinh viên đã đăng ký môn học", examples=[2])


class StudentCourseResponse(BaseModel):
    course_id: str = Field(..., max_length=10, description="Mã môn học", examples=["CS115"])
    course_name: str = Field(..., max_length=100, description="Tên môn học", examples=["Toán cho khoa học máy tính"])
    instructor_id: str = Field(..., max_length=10, description="Mã giảng viên phụ trách", examples=["I001"])
    instructor_name: str = Field(..., description="Họ tên giảng viên phụ trách", examples=["Lương Ngọc Hoàng"])


# --- ENROLLMENT SCHEMAS ---
class EnrollmentCreate(BaseModel):
    student_id: str = Field(..., max_length=10, description="Mã số sinh viên đăng ký", examples=["25520244"])
    course_id: str = Field(..., max_length=10, description="Mã môn học đăng ký", examples=["CS106"])


class EnrollmentResponse(BaseModel):
    enrollment_id: int = Field(..., description="Mã lượt đăng ký tự động tăng", examples=[9])
    student_id: str = Field(..., max_length=10, description="Mã số sinh viên", examples=["25520244"])
    course_id: str = Field(..., max_length=10, description="Mã môn học", examples=["CS106"])

    model_config = ConfigDict(from_attributes=True)