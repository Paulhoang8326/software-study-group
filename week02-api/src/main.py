import mysql.connector
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from src.database import get_connection
from src.schemas import EnrollmentCreate, StudentCreate, StudentUpdate

app = FastAPI(title="Student Course Management API")


@app.exception_handler(StarletteHTTPException)
async def http_error_handler(_request: Request, exc: StarletteHTTPException):
    return JSONResponse(status_code=exc.status_code, content={"error": str(exc.detail)})


@app.exception_handler(RequestValidationError)
async def validation_error_handler(_request: Request, _exc: RequestValidationError):
    return JSONResponse(status_code=400, content={"error": "Invalid or missing fields"})


@app.exception_handler(Exception)
async def server_error_handler(_request: Request, _exc: Exception):
    return JSONResponse(status_code=500, content={"error": "Internal server error"})


# 1. POST /students
@app.post("/students", status_code=201)
def create_student(student: StudentCreate):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT 1 FROM Departments WHERE department_id = %s", (student.department_id,))
        if cursor.fetchone() is None:
            raise HTTPException(status_code=400, detail="Department does not exist")

        cursor.execute(
            """
            INSERT INTO Students (student_id, full_name, date_of_birth, hometown, national_id, email, department_id)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            (
                student.student_id,
                student.full_name,
                student.date_of_birth,
                student.hometown,
                student.national_id,
                student.email,
                student.department_id,
            ),
        )
        conn.commit()

        cursor.execute("SELECT * FROM Students WHERE student_id = %s", (student.student_id,))
        return cursor.fetchone()
    except mysql.connector.IntegrityError:
        conn.rollback()
        raise HTTPException(status_code=409, detail="Student ID, national ID, or email already exists")
    finally:
        cursor.close()
        conn.close()


# 2. GET /students
@app.get("/students", status_code=200)
def get_students():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM Students ORDER BY student_id")
        return cursor.fetchall()
    finally:
        cursor.close()
        conn.close()


# 3. GET /students/{student_id}
@app.get("/students/{student_id}", status_code=200)
def get_student(student_id: str):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM Students WHERE student_id = %s", (student_id,))
        student = cursor.fetchone()
        if student is None:
            raise HTTPException(status_code=404, detail="Student not found")
        return student
    finally:
        cursor.close()
        conn.close()


# 4. PUT /students/{student_id}
@app.put("/students/{student_id}", status_code=200)
def update_student(student_id: str, student: StudentUpdate):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT 1 FROM Students WHERE student_id = %s", (student_id,))
        if cursor.fetchone() is None:
            raise HTTPException(status_code=404, detail="Student not found")

        cursor.execute("SELECT 1 FROM Departments WHERE department_id = %s", (student.department_id,))
        if cursor.fetchone() is None:
            raise HTTPException(status_code=400, detail="Department does not exist")

        cursor.execute(
            """
            UPDATE Students
            SET full_name = %s, date_of_birth = %s, hometown = %s, national_id = %s, email = %s, department_id = %s
            WHERE student_id = %s
            """,
            (
                student.full_name,
                student.date_of_birth,
                student.hometown,
                student.national_id,
                student.email,
                student.department_id,
                student_id,
            ),
        )
        conn.commit()

        cursor.execute("SELECT * FROM Students WHERE student_id = %s", (student_id,))
        return cursor.fetchone()
    except mysql.connector.IntegrityError:
        conn.rollback()
        raise HTTPException(status_code=409, detail="National ID or email already exists")
    finally:
        cursor.close()
        conn.close()


# 5. DELETE /students/{student_id}
@app.delete("/students/{student_id}", status_code=204)
def delete_student(student_id: str):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT 1 FROM Students WHERE student_id = %s", (student_id,))
        if cursor.fetchone() is None:
            raise HTTPException(status_code=404, detail="Student not found")

        cursor.execute("DELETE FROM Enrollments WHERE student_id = %s", (student_id,))
        cursor.execute("DELETE FROM Students WHERE student_id = %s", (student_id,))
        conn.commit()
        return Response(status_code=204)
    except Exception:
        conn.rollback()
        raise
    finally:
        cursor.close()
        conn.close()


# 6. GET /courses
@app.get("/courses", status_code=200)
def get_courses():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            """
            SELECT c.course_id, c.course_name, c.credits, c.department_id, c.instructor_id,
                   COUNT(e.student_id) AS enrolled_count
            FROM Courses c
            LEFT JOIN Enrollments e ON c.course_id = e.course_id
            GROUP BY c.course_id, c.course_name, c.credits, c.department_id, c.instructor_id
            ORDER BY c.course_id
            """
        )
        return cursor.fetchall()
    finally:
        cursor.close()
        conn.close()


# 7. POST /enrollments
@app.post("/enrollments", status_code=201)
def create_enrollment(enrollment: EnrollmentCreate):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT 1 FROM Students WHERE student_id = %s", (enrollment.student_id,))
        if cursor.fetchone() is None:
            raise HTTPException(status_code=404, detail="Student not found")

        cursor.execute("SELECT 1 FROM Courses WHERE course_id = %s", (enrollment.course_id,))
        if cursor.fetchone() is None:
            raise HTTPException(status_code=404, detail="Course not found")

        cursor.execute(
            "INSERT INTO Enrollments (student_id, course_id) VALUES (%s, %s)",
            (enrollment.student_id, enrollment.course_id),
        )
        conn.commit()

        cursor.execute(
            "SELECT student_id, course_id, enrolled_time FROM Enrollments WHERE student_id = %s AND course_id = %s",
            (enrollment.student_id, enrollment.course_id),
        )
        return cursor.fetchone()
    except mysql.connector.IntegrityError:
        conn.rollback()
        raise HTTPException(status_code=409, detail="Student already enrolled in this course")
    finally:
        cursor.close()
        conn.close()


# 8. GET /students/{student_id}/courses
@app.get("/students/{student_id}/courses", status_code=200)
def get_student_courses(student_id: str):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT 1 FROM Students WHERE student_id = %s", (student_id,))
        if cursor.fetchone() is None:
            raise HTTPException(status_code=404, detail="Student not found")

        cursor.execute(
            """
            SELECT c.course_id, c.course_name, c.credits, e.enrolled_time
            FROM Enrollments e
            JOIN Courses c ON c.course_id = e.course_id
            WHERE e.student_id = %s
            ORDER BY c.course_id
            """,
            (student_id,),
        )
        return cursor.fetchall()
    finally:
        cursor.close()
        conn.close()
