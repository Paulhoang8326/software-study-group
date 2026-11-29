const express = require("express");
const pool = require("./db");
require("dotenv").config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Kiểm tra chuỗi id không rỗng
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

// Kiểm tra định dạng ngày YYYY-MM-DD đơn giản
function isValidDate(dateStr) {
  return typeof dateStr === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
}

// 1. POST /students - Tạo sinh viên mới (201, 400, 409)
app.post("/students", async (req, res) => {
  try {
    const { student_id, full_name, email, birth_date } = req.body;

    if (!isNonEmptyString(student_id) || !isNonEmptyString(full_name) || !isNonEmptyString(email)) {
      return res.status(400).json({ error: "student_id, full_name and email are required" });
    }

    if (birth_date !== undefined && birth_date !== null && !isValidDate(birth_date)) {
      return res.status(400).json({ error: "birth_date must be in YYYY-MM-DD format" });
    }

    const cleanId = student_id.trim();
    const cleanName = full_name.trim();
    const cleanEmail = email.trim();
    const cleanBirthDate = birth_date || null;

    await pool.execute(
      "INSERT INTO Students (student_id, full_name, email, birth_date) VALUES (?, ?, ?, ?)",
      [cleanId, cleanName, cleanEmail, cleanBirthDate]
    );

    return res.status(201).json({
      studentId: cleanId,
      fullName: cleanName,
      email: cleanEmail,
      birthDate: cleanBirthDate,
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Student id or email already exists" });
    }
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// 2. GET /students - Danh sách sinh viên (200)
app.get("/students", async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT student_id AS studentId, full_name AS fullName, email, birth_date AS birthDate FROM Students ORDER BY student_id"
    );
    return res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// 3. GET /students/:id - Thông tin một sinh viên (200, 404)
app.get("/students/:id", async (req, res) => {
  try {
    const id = req.params.id.trim();
    const [rows] = await pool.execute(
      "SELECT student_id AS studentId, full_name AS fullName, email, birth_date AS birthDate FROM Students WHERE student_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    return res.status(200).json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// 4. PUT /students/:id - Sửa thông tin sinh viên (200, 400, 404, 409)
app.put("/students/:id", async (req, res) => {
  try {
    const id = req.params.id.trim();
    const { full_name, email, birth_date } = req.body;

    if (!isNonEmptyString(full_name) || !isNonEmptyString(email)) {
      return res.status(400).json({ error: "full_name and email are required" });
    }

    if (birth_date !== undefined && birth_date !== null && !isValidDate(birth_date)) {
      return res.status(400).json({ error: "birth_date must be in YYYY-MM-DD format" });
    }

    const cleanName = full_name.trim();
    const cleanEmail = email.trim();
    const cleanBirthDate = birth_date || null;

    const [result] = await pool.execute(
      "UPDATE Students SET full_name = ?, email = ?, birth_date = ? WHERE student_id = ?",
      [cleanName, cleanEmail, cleanBirthDate, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    return res.status(200).json({
      studentId: id,
      fullName: cleanName,
      email: cleanEmail,
      birthDate: cleanBirthDate,
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Email already exists" });
    }
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// 5. DELETE /students/:id - Xóa sinh viên (204, 404)
app.delete("/students/:id", async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const id = req.params.id.trim();

    await connection.beginTransaction();

    const [existing] = await connection.execute(
      "SELECT student_id FROM Students WHERE student_id = ?",
      [id]
    );

    if (existing.length === 0) {
      await connection.rollback();
      return res.status(404).json({ error: "Student not found" });
    }

    await connection.execute("DELETE FROM Enrollments WHERE student_id = ?", [id]);
    await connection.execute("DELETE FROM Students WHERE student_id = ?", [id]);

    await connection.commit();
    return res.status(204).send();
  } catch (err) {
    await connection.rollback();
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  } finally {
    connection.release();
  }
});

// 6. GET /courses - Danh sách môn học kèm số sinh viên đã đăng ký (200)
app.get("/courses", async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        c.course_id AS courseId,
        c.course_name AS courseName,
        c.room,
        c.instructor_id AS instructorId,
        COUNT(e.student_id) AS studentCount
      FROM Courses c
      LEFT JOIN Enrollments e ON c.course_id = e.course_id
      GROUP BY c.course_id, c.course_name, c.room, c.instructor_id
      ORDER BY c.course_id
    `);

    return res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// 7. POST /enrollments - Đăng ký môn cho sinh viên (201, 400, 404, 409)
app.post("/enrollments", async (req, res) => {
  try {
    const { studentId, courseId } = req.body;

    if (!isNonEmptyString(studentId) || !isNonEmptyString(courseId)) {
      return res.status(400).json({ error: "studentId and courseId are required" });
    }

    const cleanStudentId = studentId.trim();
    const cleanCourseId = courseId.trim();

    const [students] = await pool.execute(
      "SELECT student_id FROM Students WHERE student_id = ?",
      [cleanStudentId]
    );
    if (students.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    const [courses] = await pool.execute(
      "SELECT course_id FROM Courses WHERE course_id = ?",
      [cleanCourseId]
    );
    if (courses.length === 0) {
      return res.status(404).json({ error: "Course not found" });
    }

    const [duplicated] = await pool.execute(
      "SELECT enrollment_id FROM Enrollments WHERE student_id = ? AND course_id = ?",
      [cleanStudentId, cleanCourseId]
    );
    if (duplicated.length > 0) {
      return res.status(409).json({ error: "Student already enrolled in this course" });
    }

    // Tạo enrollment_id ngắn gọn (VD: E09, E10...) phù hợp cột VARCHAR(10)
    const enrollmentId = "E" + Date.now().toString().slice(-7);

    await pool.execute(
      "INSERT INTO Enrollments (enrollment_id, student_id, course_id) VALUES (?, ?, ?)",
      [enrollmentId, cleanStudentId, cleanCourseId]
    );

    return res.status(201).json({
      enrollmentId,
      studentId: cleanStudentId,
      courseId: cleanCourseId,
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Student already enrolled in this course" });
    }
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// 8. GET /students/:id/courses - Các môn một sinh viên đã đăng ký (200, 404)
app.get("/students/:id/courses", async (req, res) => {
  try {
    const id = req.params.id.trim();

    const [students] = await pool.execute(
      "SELECT student_id FROM Students WHERE student_id = ?",
      [id]
    );
    if (students.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    const [courses] = await pool.execute(
      `
      SELECT
        c.course_id AS courseId,
        c.course_name AS courseName
      FROM Enrollments e
      JOIN Courses c ON e.course_id = c.course_id
      WHERE e.student_id = ?
      ORDER BY c.course_id
      `,
      [id]
    );

    return res.status(200).json(courses);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});