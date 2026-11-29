from typing import List
from fastapi import FastAPI, Depends, HTTPException, Path, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from database import get_db
import models
import schemas

app = FastAPI(
    title="Student Courses Management API",
    description="Hệ thống API quản lý sinh viên, môn học và đăng ký học phần.",
    version="1.0.0",
)


# 1. POST /students
@app.post(
    "/students",
    response_model=schemas.StudentResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Students"],
    summary="Tạo sinh viên mới",
    responses={
        201: {"description": "Tạo sinh viên thành công"},
        400: {"description": "Dữ liệu không hợp lệ hoặc trùng mã sinh viên / số điện thoại / email"},
    },
)
def create_student(student: schemas.StudentCreate, db: Session = Depends(get_db)):
    """
    Thêm một sinh viên mới vào cơ sở dữ liệu từ dữ liệu JSON gửi lên:
    - Kiểm tra trùng lặp `student_id`, `phone_number`, hoặc `email`.
    - Trả về mã `201 Created` kèm thông tin sinh viên vừa tạo.
    """
    existing = db.query(models.Student).filter(
        (models.Student.student_id == student.student_id)
        | (models.Student.phone_number == student.phone_number)
        | (models.Student.email == student.email)
    ).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mã sinh viên, số điện thoại hoặc email đã tồn tại trong hệ thống.",
        )

    db_student = models.Student(**student.model_dump())
    db.add(db_student)
    try:
        db.commit()
        db.refresh(db_student)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vi phạm ràng buộc dữ liệu khi tạo sinh viên.",
        )
    return db_student


# 2. GET /students
@app.get(
    "/students",
    response_model=List[schemas.StudentResponse],
    status_code=status.HTTP_200_OK,
    tags=["Students"],
    summary="Lấy danh sách sinh viên",
    responses={
        200: {"description": "Danh sách toàn bộ sinh viên trong hệ thống"},
    },
)
def get_students(db: Session = Depends(get_db)):
    """
    Trả về danh sách tất cả sinh viên hiện có trong bảng `students`.
    """
    return db.query(models.Student).all()


# 3. GET /students/{student_id}
@app.get(
    "/students/{student_id}",
    response_model=schemas.StudentResponse,
    status_code=status.HTTP_200_OK,
    tags=["Students"],
    summary="Lấy thông tin chi tiết một sinh viên",
    responses={
        200: {"description": "Thông tin chi tiết của sinh viên"},
        404: {"description": "Không tìm thấy sinh viên với `student_id` cung cấp"},
    },
)
def get_student(
    student_id: str = Path(..., description="Mã số sinh viên cần tra cứu", examples=["25520244"]),
    db: Session = Depends(get_db),
):
    """
    Tra cứu thông tin của một sinh viên dựa trên `student_id`.
    """
    student = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy sinh viên có mã '{student_id}'.",
        )
    return student


# 4. PUT /students/{student_id}
@app.put(
    "/students/{student_id}",
    response_model=schemas.StudentResponse,
    status_code=status.HTTP_200_OK,
    tags=["Students"],
    summary="Cập nhật thông tin sinh viên",
    responses={
        200: {"description": "Cập nhật thông tin sinh viên thành công"},
        400: {"description": "Dữ liệu cập nhật bị trùng số điện thoại / email với sinh viên khác"},
        404: {"description": "Không tìm thấy sinh viên cần cập nhật"},
    },
)
def update_student(
    student_update: schemas.StudentUpdate,
    student_id: str = Path(..., description="Mã số sinh viên cần cập nhật", examples=["25520244"]),
    db: Session = Depends(get_db),
):
    """
    Cập nhật thông tin hồ sơ của sinh viên theo `student_id`:
    - Không cho phép thay đổi khóa chính `student_id`.
    - Kiểm tra tính duy nhất của `phone_number` và `email` nếu có thay đổi.
    """
    student = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy sinh viên có mã '{student_id}'.",
        )

    update_data = student_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(student, key, value)

    try:
        db.commit()
        db.refresh(student)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Số điện thoại hoặc email mới bị trùng với sinh viên khác.",
        )
    return student


# 5. DELETE /students/{student_id}
@app.delete(
    "/students/{student_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["Students"],
    summary="Xóa sinh viên",
    responses={
        204: {"description": "Xóa sinh viên thành công (không trả về nội dung)"},
        404: {"description": "Không tìm thấy sinh viên cần xóa"},
        409: {"description": "Không thể xóa do sinh viên đang có dữ liệu đăng ký môn học (vi phạm khóa ngoại)"},
    },
)
def delete_student(
    student_id: str = Path(..., description="Mã số sinh viên cần xóa", examples=["25520211"]),
    db: Session = Depends(get_db),
):
    """
    Xóa sinh viên khỏi hệ thống theo `student_id`:
    - **Chính sách ràng buộc khóa ngoại:** Nếu sinh viên đã có ít nhất một lượt đăng ký trong bảng `enrollments`, hệ thống từ chối xóa và trả về mã `409 Conflict` để bảo toàn toàn vẹn dữ liệu.
    - Nếu sinh viên chưa đăng ký môn nào, thực hiện xóa và trả về `204 No Content`.
    """
    student = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy sinh viên có mã '{student_id}'.",
        )

    has_enrollments = db.query(models.Enrollment).filter(models.Enrollment.student_id == student_id).first()
    if has_enrollments:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Không thể xóa sinh viên '{student_id}' vì đang tồn tại dữ liệu đăng ký môn học.",
        )

    db.delete(student)
    db.commit()
    return None


# 6. GET /courses
@app.get(
    "/courses",
    response_model=List[schemas.CourseWithCountResponse],
    status_code=status.HTTP_200_OK,
    tags=["Courses"],
    summary="Danh sách môn học kèm số lượng sinh viên đăng ký",
    responses={
        200: {"description": "Danh sách môn học và sĩ số đăng ký tương ứng"},
    },
)
def get_courses_with_student_count(db: Session = Depends(get_db)):
    """
    Lấy danh sách tất cả môn học kèm tổng số sinh viên đã đăng ký (`student_count`).
    Sử dụng `LEFT OUTER JOIN` để bao gồm cả những môn học chưa có sinh viên nào đăng ký (`student_count = 0`).
    """
    results = (
        db.query(
            models.Course.course_id,
            models.Course.course_name,
            models.Course.instructor_id,
            func.count(models.Enrollment.student_id).label("student_count"),
        )
        .outerjoin(models.Enrollment, models.Course.course_id == models.Enrollment.course_id)
        .group_by(models.Course.course_id, models.Course.course_name, models.Course.instructor_id)
        .all()
    )

    return [
        schemas.CourseWithCountResponse(
            course_id=row.course_id,
            course_name=row.course_name,
            instructor_id=row.instructor_id,
            student_count=row.student_count,
        )
        for row in results
    ]


# 7. POST /enrollments
@app.post(
    "/enrollments",
    response_model=schemas.EnrollmentResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Enrollments"],
    summary="Đăng ký môn học cho sinh viên",
    responses={
        201: {"description": "Đăng ký môn học thành công"},
        404: {"description": "Không tìm thấy sinh viên hoặc môn học tương ứng"},
        409: {"description": "Sinh viên đã đăng ký môn học này trước đó"},
    },
)
def create_enrollment(enrollment: schemas.EnrollmentCreate, db: Session = Depends(get_db)):
    """
    Tạo một lượt đăng ký môn học mới cho sinh viên (`student_id` và `course_id`):
    - Kiểm tra sự tồn tại của `student_id` và `course_id` (trả về `404` nếu không tồn tại).
    - Kiểm tra trùng lặp cặp `(student_id, course_id)` (một sinh viên chỉ được đăng ký một môn một lần, trả về `409 Conflict` nếu đã đăng ký).
    """
    student = db.query(models.Student).filter(models.Student.student_id == enrollment.student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy sinh viên có mã '{enrollment.student_id}'.",
        )

    course = db.query(models.Course).filter(models.Course.course_id == enrollment.course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy môn học có mã '{enrollment.course_id}'.",
        )

    duplicate = db.query(models.Enrollment).filter(
        models.Enrollment.student_id == enrollment.student_id,
        models.Enrollment.course_id == enrollment.course_id,
    ).first()
    if duplicate:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Sinh viên '{enrollment.student_id}' đã đăng ký môn '{enrollment.course_id}' trước đó.",
        )

    new_enrollment = models.Enrollment(
        student_id=enrollment.student_id,
        course_id=enrollment.course_id,
    )
    db.add(new_enrollment)
    db.commit()
    db.refresh(new_enrollment)
    return new_enrollment


# 8. GET /students/{student_id}/courses
@app.get(
    "/students/{student_id}/courses",
    response_model=List[schemas.StudentCourseResponse],
    status_code=status.HTTP_200_OK,
    tags=["Students"],
    summary="Danh sách môn học một sinh viên đã đăng ký",
    responses={
        200: {"description": "Danh sách các môn học mà sinh viên đã đăng ký"},
        404: {"description": "Không tìm thấy sinh viên với `student_id` cung cấp"},
    },
)
def get_courses_by_student(
    student_id: str = Path(..., description="Mã số sinh viên cần xem danh sách môn học", examples=["25520244"]),
    db: Session = Depends(get_db),
):
    """
    Trả về danh sách các môn học (kèm thông tin giảng viên phụ trách) mà sinh viên có mã `student_id` đã đăng ký.
    """
    student = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Không tìm thấy sinh viên có mã '{student_id}'.",
        )

    return [
        schemas.StudentCourseResponse(
            course_id=e.course.course_id,
            course_name=e.course.course_name,
            instructor_id=e.course.instructor_id,
            instructor_name=e.course.instructor.full_name,
        )
        for e in student.enrollments
    ]