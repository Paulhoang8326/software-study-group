from fastapi import APIRouter, HTTPException, Response
import mysql.connector

from src.database import get_db_connection
from src.schemas import StudentCreate, StudentUpdate, EnrollmentCreate

router = APIRouter()

@router.post("/students", status_code=201)
def create_student(student: StudentCreate):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            INSERT INTO STUDENTS
            (StudentID, StudentName, DateOfBirth, StudentEmail, Major)
            VALUES (%s, %s, %s, %s, %s)
        """

        values = (
            student.StudentID,
            student.StudentName,
            student.DateOfBirth,
            student.StudentEmail,
            student.Major
        )

        cursor.execute(query, values)
        connection.commit()

        return {
            "message": "Student created successfully",
            "StudentID": student.StudentID
        }

    except mysql.connector.IntegrityError:
        if connection:
            connection.rollback()

        raise HTTPException(
            status_code=400,
            detail="Student ID or Email already exists"
        )

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()

@router.get("/students")
def get_students():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = "SELECT * FROM STUDENTS ORDER BY StudentID"
        cursor.execute(query)

        students = cursor.fetchall()
        return students

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()

@router.get("/students/{student_id}")
def get_student(student_id: str):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = "SELECT * FROM STUDENTS WHERE StudentID = %s"
        cursor.execute(query, (student_id,))

        student = cursor.fetchone()

        if student is None:
            raise HTTPException(
                status_code=404,
                detail="Student not found"
            )

        return student

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


@router.put("/students/{student_id}")
def update_student(student_id: str, student: StudentUpdate):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "SELECT StudentID FROM STUDENTS WHERE StudentID = %s",
            (student_id,)
        )

        if cursor.fetchone() is None:
            raise HTTPException(
                status_code=404,
                detail="Student not found"
            )

        query = """
            UPDATE STUDENTS
            SET StudentName = %s,
                DateOfBirth = %s,
                StudentEmail = %s,
                Major = %s
            WHERE StudentID = %s
        """

        values = (
            student.StudentName,
            student.DateOfBirth,
            student.StudentEmail,
            student.Major,
            student_id
        )

        cursor.execute(query, values)
        connection.commit()

        return {
            "message": "Student updated successfully",
            "StudentID": student_id
        }

    except mysql.connector.IntegrityError:
        if connection:
            connection.rollback()

        raise HTTPException(
            status_code=400,
            detail="Student Email already exists"
        )

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()

@router.delete("/students/{student_id}", status_code=204)
def delete_student(student_id: str):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        query = "DELETE FROM STUDENTS WHERE StudentID = %s"

        cursor.execute(query, (student_id,))

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Student not found"
            )
        
        connection.commit()
        return Response(status_code=204)

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()

@router.get("/courses")
def get_courses():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                C.CourseID,
                C.CourseName,
                C.Credit,
                I.InstructorID,
                I.InstructorName,
                COUNT(E.StudentID) AS EnrollmentCount
            FROM COURSES C
            LEFT JOIN INSTRUCTORS I
                ON C.InstructorID = I.InstructorID
            LEFT JOIN ENROLLMENTS E
                ON C.CourseID = E.CourseID
            GROUP BY
                C.CourseID,
                C.CourseName,
                C.Credit,
                I.InstructorID,
                I.InstructorName
            ORDER BY C.CourseID
        """

        cursor.execute(query)

        courses = cursor.fetchall()

        return courses

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()

@router.post("/enrollments", status_code=201)
def create_enrollment(enrollment: EnrollmentCreate):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "SELECT StudentID FROM STUDENTS WHERE StudentID = %s",
            (enrollment.StudentID,)
        )

        if cursor.fetchone() is None:
            raise HTTPException(
                status_code=404,
                detail="Student not found"
            )

        cursor.execute(
            "SELECT CourseID FROM COURSES WHERE CourseID = %s",
            (enrollment.CourseID,)
        )

        if cursor.fetchone() is None:
            raise HTTPException(
                status_code=404,
                detail="Course not found"
            )

        query = """
            INSERT INTO ENROLLMENTS
            (StudentID, CourseID, EnrollmentDate)
            VALUES (%s, %s, %s)
        """

        values = (
            enrollment.StudentID,
            enrollment.CourseID,
            enrollment.EnrollmentDate
        )

        cursor.execute(query, values)
        connection.commit()

        return {
            "message": "Enrollment created successfully",
            "StudentID": enrollment.StudentID,
            "CourseID": enrollment.CourseID
        }

    except mysql.connector.IntegrityError:
        if connection:
            connection.rollback()

        raise HTTPException(
            status_code=409,
            detail="Enrollment already exists"
        )

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()

@router.get("/students/{student_id}/courses")
def get_student_courses(student_id: str):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        check_query = """
            SELECT StudentID
            FROM STUDENTS
            WHERE StudentID = %s
        """

        cursor.execute(check_query, (student_id,))
        student = cursor.fetchone()

        if student is None:
            raise HTTPException(
                status_code=404,
                detail="Student not found"
            )

        query = """
            SELECT
                C.CourseID,
                C.CourseName,
                C.Credit,
                E.EnrollmentDate
            FROM ENROLLMENTS E
            JOIN COURSES C
                ON E.CourseID = C.CourseID
            WHERE E.StudentID = %s
            ORDER BY C.CourseID
        """

        cursor.execute(query, (student_id,))
        courses = cursor.fetchall()

        return courses

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()