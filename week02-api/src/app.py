from datetime import date

import pymysql
from flask import Flask, jsonify, request

from database import get_connection


app = Flask(__name__)


def error(message, status):
    return jsonify(error=message), status


def read_json():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def validate_student(data, require_name=True):
    name = data.get("fullName")
    birth_date = data.get("birthDate")

    if require_name and (not isinstance(name, str) or not name.strip()):
        return "fullName is required"
    if name is not None and (not isinstance(name, str) or not name.strip()):
        return "fullName must be a non-empty string"
    if birth_date is not None:
        if not isinstance(birth_date, str):
            return "birthDate must be a date string"
        try:
            date.fromisoformat(birth_date)
        except ValueError:
            return "birthDate must use YYYY-MM-DD format"
    return None


@app.get("/students")
def list_students():
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT students_id, students_full_name, students_birth_date "
                "FROM students ORDER BY students_id"
            )
            rows = cursor.fetchall()
    return jsonify([
        {
            "id": row["students_id"],
            "fullName": row["students_full_name"],
            "birthDate": row["students_birth_date"].isoformat()
            if row["students_birth_date"] else None,
        }
        for row in rows
    ])


@app.post("/students")
def create_student():
    data = read_json()
    validation_error = validate_student(data)
    if validation_error:
        return error(validation_error, 400)

    with get_connection() as connection:
        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    "INSERT INTO students (students_full_name, students_birth_date) "
                    "VALUES (%s, %s)",
                    (data["fullName"].strip(), data.get("birthDate")),
                )
                student_id = cursor.lastrowid
            connection.commit()
        except pymysql.MySQLError:
            connection.rollback()
            return error("Could not create student", 400)

    return jsonify({
        "id": student_id,
        "fullName": data["fullName"].strip(),
        "birthDate": data.get("birthDate"),
    }), 201


@app.get("/students/<int:student_id>")
def get_student(student_id):
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT students_id, students_full_name, students_birth_date "
                "FROM students WHERE students_id = %s",
                (student_id,),
            )
            row = cursor.fetchone()
    if not row:
        return error("Student not found", 404)
    return jsonify({
        "id": row["students_id"],
        "fullName": row["students_full_name"],
        "birthDate": row["students_birth_date"].isoformat()
        if row["students_birth_date"] else None,
    })


@app.put("/students/<int:student_id>")
def update_student(student_id):
    data = read_json()
    unknown_fields = set(data) - {"fullName", "birthDate"}
    if unknown_fields:
        return error("Unknown field: " + sorted(unknown_fields)[0], 400)
    validation_error = validate_student(data, require_name=False)
    if validation_error:
        return error(validation_error, 400)
    if not data:
        return error("At least one field is required", 400)

    fields = []
    values = []
    if "fullName" in data:
        fields.append("students_full_name = %s")
        values.append(data["fullName"].strip())
    if "birthDate" in data:
        fields.append("students_birth_date = %s")
        values.append(data["birthDate"])
    values.append(student_id)

    with get_connection() as connection:
        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    "SELECT 1 FROM students WHERE students_id = %s",
                    (student_id,),
                )
                if not cursor.fetchone():
                    return error("Student not found", 404)
                cursor.execute(
                    f"UPDATE students SET {', '.join(fields)} WHERE students_id = %s",
                    tuple(values),
                )
            connection.commit()
        except pymysql.MySQLError:
            connection.rollback()
            return error("Could not update student", 400)

    return get_student(student_id)


@app.delete("/students/<int:student_id>")
def delete_student(student_id):
    with get_connection() as connection:
        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    "SELECT 1 FROM students WHERE students_id = %s",
                    (student_id,),
                )
                if not cursor.fetchone():
                    return error("Student not found", 404)
                cursor.execute(
                    "SELECT 1 FROM enrollments WHERE students_id = %s LIMIT 1",
                    (student_id,),
                )
                if cursor.fetchone():
                    return error("Student has enrollments", 409)
                cursor.execute(
                    "DELETE FROM students WHERE students_id = %s",
                    (student_id,),
                )
            connection.commit()
        except pymysql.MySQLError:
            connection.rollback()
            return error("Could not delete student", 400)
    return "", 204


@app.get("/courses")
def list_courses():
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT c.courses_id, c.courses_title, COUNT(e.students_id) AS student_count "
                "FROM courses c "
                "LEFT JOIN enrollments e ON e.courses_id = c.courses_id "
                "GROUP BY c.courses_id, c.courses_title "
                "ORDER BY c.courses_id"
            )
            rows = cursor.fetchall()
    return jsonify([
        {
            "courseId": row["courses_id"],
            "courseName": row["courses_title"],
            "studentCount": int(row["student_count"]),
        }
        for row in rows
    ])


@app.post("/enrollments")
def create_enrollment():
    data = read_json()
    student_id = data.get("studentId")
    course_id = data.get("courseId")
    if not isinstance(student_id, int) or isinstance(student_id, bool):
        return error("studentId must be an integer", 400)
    if not isinstance(course_id, int) or isinstance(course_id, bool):
        return error("courseId must be an integer", 400)

    with get_connection() as connection:
        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    "SELECT 1 FROM students WHERE students_id = %s",
                    (student_id,),
                )
                if not cursor.fetchone():
                    return error("Student not found", 404)
                cursor.execute(
                    "SELECT 1 FROM courses WHERE courses_id = %s",
                    (course_id,),
                )
                if not cursor.fetchone():
                    return error("Course not found", 404)
                cursor.execute(
                    "INSERT INTO enrollments (students_id, courses_id) VALUES (%s, %s)",
                    (student_id, course_id),
                )
                enrollment_id = cursor.lastrowid
            connection.commit()
        except pymysql.err.IntegrityError as exc:
            connection.rollback()
            if exc.args and exc.args[0] == 1062:
                return error("Student already enrolled in this course", 409)
            return error("Could not create enrollment", 400)

    return jsonify({
        "id": enrollment_id,
        "studentId": student_id,
        "courseId": course_id,
    }), 201


@app.get("/students/<int:student_id>/courses")
def get_student_courses(student_id):
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT 1 FROM students WHERE students_id = %s",
                (student_id,),
            )
            if not cursor.fetchone():
                return error("Student not found", 404)
            cursor.execute(
                "SELECT c.courses_id, c.courses_title "
                "FROM courses c "
                "JOIN enrollments e ON e.courses_id = c.courses_id "
                "WHERE e.students_id = %s "
                "ORDER BY c.courses_id",
                (student_id,),
            )
            rows = cursor.fetchall()
    return jsonify([
        {"courseId": row["courses_id"], "courseName": row["courses_title"]}
        for row in rows
    ])


@app.errorhandler(404)
def route_not_found(_):
    return error("Not found", 404)


@app.errorhandler(500)
def internal_error(_):
    return error("Internal server error", 500)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
