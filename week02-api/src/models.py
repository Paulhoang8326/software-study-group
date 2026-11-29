from sqlalchemy import Column, String, Integer, Date, Enum, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base

class Student(Base):
    __tablename__ = "students"

    student_id = Column(String(10), primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    gender = Column(Enum("Male", "Female"), nullable=False)
    birth_date = Column(Date, nullable=False)
    phone_number = Column(String(15), nullable=False, unique=True)
    email = Column(String(100), nullable=False, unique=True)

    enrollments = relationship("Enrollment", back_populates="student")


class Instructor(Base):
    __tablename__ = "instructors"

    instructor_id = Column(String(10), primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    gender = Column(Enum("Male", "Female"), nullable=False)
    birth_date = Column(Date, nullable=False)
    phone_number = Column(String(15), nullable=False, unique=True)
    email = Column(String(100), nullable=False, unique=True)

    courses = relationship("Course", back_populates="instructor")


class Course(Base):
    __tablename__ = "courses"

    course_id = Column(String(10), primary_key=True, index=True)
    course_name = Column(String(100), nullable=False)
    instructor_id = Column(String(10), ForeignKey("instructors.instructor_id"), nullable=False)

    instructor = relationship("Instructor", back_populates="courses")
    enrollments = relationship("Enrollment", back_populates="course")


class Enrollment(Base):
    __tablename__ = "enrollments"

    enrollment_id = Column(Integer, primary_key=True, autoincrement=True)
    student_id = Column(String(10), ForeignKey("students.student_id"), nullable=False)
    course_id = Column(String(10), ForeignKey("courses.course_id"), nullable=False)

    __table_args__ = (UniqueConstraint("student_id", "course_id"),)

    student = relationship("Student", back_populates="enrollments")
    course = relationship("Course", back_populates="enrollments")