import os
import mysql.connector
from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel
from dotenv import load_dotenv
from database import get_db_connection

load_dotenv()

app = FastAPI(title="UIT Week 02 REST API", version="1.0")

class StudentCreate(BaseModel):
    student_id: int
    student_name: str
    birthday: str
    email: str

class StudentUpdate(BaseModel):
    student_name: str

class EnrollmentCreate(BaseModel):
    student_id: int
    course_id: int

# --- CRUD STUDENT ---
@app.get("/students", status_code=status.HTTP_200_OK)
def get_students():
    conn = get_db_connection()
    if not conn:
        raise HTTPException(status_code=500, detail="Database connection failed")
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM student")
        return cursor.fetchall()
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        cursor.close()
        conn.close()

@app.post("/students", status_code=status.HTTP_201_CREATED)
def create_student(student: StudentCreate):
    conn = get_db_connection()
    if not conn:
        raise HTTPException(status_code=500, detail="Database connection failed")
    cursor = conn.cursor()
    try:
        sql = "INSERT INTO student (student_id, student_name, birthday, email) VALUES (%s, %s, %s, %s)"
        cursor.execute(sql, (student.student_id, student.student_name, student.birthday, student.email))
        conn.commit()
        return {"message": "Thêm sinh viên thành công", "student_id": student.student_id}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        cursor.close()
        conn.close()

@app.get("/students/{student_id}", status_code=status.HTTP_200_OK)
def get_student_by_id(student_id: int):
    conn = get_db_connection()
    if not conn:
        raise HTTPException(status_code=500, detail="Database connection failed")
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM student WHERE student_id = %s", (student_id,))
        student = cursor.fetchone()
        if not student:
            raise HTTPException(status_code=404, detail="Not Found")
        return student
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        cursor.close()
        conn.close()

@app.put("/students/{student_id}", status_code=status.HTTP_200_OK)
def update_student(student_id: int, student: StudentUpdate):
    conn = get_db_connection()
    if not conn:
        raise HTTPException(status_code=500, detail="Database connection failed")
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM student WHERE student_id = %s", (student_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Not Found")
        cursor.execute("UPDATE student SET student_name = %s WHERE student_id = %s", (student.student_name, student_id))
        conn.commit()
        return {"message": "Cập nhật thành công", "student_id": student_id}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        cursor.close()
        conn.close()

@app.delete("/students/{student_id}", status_code=status.HTTP_200_OK)
def delete_student(student_id: int):
    conn = get_db_connection()
    if not conn:
        raise HTTPException(status_code=500, detail="Database connection failed")
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM student WHERE student_id = %s", (student_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Not Found")
        cursor.execute("DELETE FROM student WHERE student_id = %s", (student_id,))
        conn.commit()
        return {"message": "Xóa thành công", "student_id": student_id}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        cursor.close()
        conn.close()

# --- ENROLLMENTS & COURSES (Khớp đúng cấu trúc bảng enrollments có student_id & course_id) ---
@app.post("/enrollments", status_code=status.HTTP_201_CREATED)
def enroll_course(enrollment: EnrollmentCreate):
    conn = get_db_connection()
    if not conn:
        raise HTTPException(status_code=500, detail="Database connection failed")
    cursor = conn.cursor()
    try:
        sql = "INSERT INTO enrollments (student_id, course_id) VALUES (%s, %s)"
        cursor.execute(sql, (enrollment.student_id, enrollment.course_id))
        conn.commit()
        return {"message": "Đăng ký môn học thành công"}
    except mysql.connector.Error as err:
        if err.errno == 1062:
            raise HTTPException(status_code=409, detail="Sinh viên đã đăng ký môn học này rồi (Conflict)")
        raise HTTPException(status_code=400, detail=str(err))
    finally:
        cursor.close()
        conn.close()

@app.get("/students/{student_id}/courses", status_code=status.HTTP_200_OK)
def get_student_courses(student_id: int):
    conn = get_db_connection()
    if not conn:
        raise HTTPException(status_code=500, detail="Database connection failed")
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM student WHERE student_id = %s", (student_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Student Not Found")
        
        sql = """
            SELECT c.course_id, c.* 
            FROM enrollments e
            JOIN course c ON e.course_id = c.course_id
            WHERE e.student_id = %s
        """
        cursor.execute(sql, (student_id,))
        courses = cursor.fetchall()
        return {"student_id": student_id, "courses": courses}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        cursor.close()
        conn.close()