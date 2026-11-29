const express = require('express');
require('dotenv').config();
const pool = require('./db');

const app = express();
app.use(express.json());

// 1. GET /students - Danh sách sinh viên
app.get('/students', async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            'SELECT mssv AS studentID, tenSV AS fullname FROM Students'
        );
        res.status(200).json({
            message: 'Success',
            data: rows
        });
    } catch (err) {
        next(err);
    }
});

// 2. POST /students - Tạo sinh viên mới
app.post('/students', async (req, res, next) => {
    try {
        const { studentID, fullname } = req.body || {};

        if (typeof studentID !== 'string' || typeof fullname !== 'string') {
            return res.status(400).json({ error: 'studentID and fullname must be strings' });
        }

        const id = studentID.trim();
        const name = fullname.trim();

        if (!id || !name || id.length > 5 || name.length > 50) {
            return res.status(400).json({
                error: 'studentID (max 5 chars) and fullname (max 50 chars) cannot be empty'
            });
        }

        await pool.query('INSERT INTO Students (mssv, tenSV) VALUES (?, ?)', [id, name]);

        return res.status(201).json({
            message: 'Student created successfully',
            data: { studentID: id, fullname: name }
        });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Student ID already exists' });
        }
        next(err);
    }
});

// 3. GET /students/:id - Thông tin một sinh viên
app.get('/students/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(
            'SELECT mssv AS studentID, tenSV AS fullname FROM Students WHERE mssv = ?',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }

        res.status(200).json({
            message: 'Success',
            data: rows[0]
        });
    } catch (err) {
        next(err);
    }
});

// 4. PUT /students/:id - Sửa thông tin sinh viên
app.put('/students/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { fullname } = req.body || {};

        if (typeof fullname !== 'string') {
            return res.status(400).json({ error: 'fullname must be a string' });
        }

        const name = fullname.trim();
        if (!name || name.length > 50) {
            return res.status(400).json({ error: 'fullname (max 50 chars) cannot be empty' });
        }

        const [result] = await pool.query(
            'UPDATE Students SET tenSV = ? WHERE mssv = ?',
            [name, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }

        res.status(200).json({
            message: 'Student updated successfully',
            data: { studentID: id, fullname: name }
        });
    } catch (err) {
        next(err);
    }
});

// 5. DELETE /students/:id - Xóa sinh viên (xóa kèm lượt đăng ký trong Enrollments)
app.delete('/students/:id', async (req, res, next) => {
    const conn = await pool.getConnection();
    try {
        const { id } = req.params;
        await conn.beginTransaction();

        await conn.query('DELETE FROM Enrollments WHERE mssv = ?', [id]);
        const [result] = await conn.query('DELETE FROM Students WHERE mssv = ?', [id]);

        if (result.affectedRows === 0) {
            await conn.rollback();
            return res.status(404).json({ error: 'Student not found' });
        }

        await conn.commit();
        res.status(204).send();
    } catch (err) {
        await conn.rollback();
        next(err);
    } finally {
        conn.release();
    }
});

// 6. GET /courses - Danh sách môn học kèm số sinh viên đã đăng ký
app.get('/courses', async (req, res, next) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                c.maMH AS courseID,
                c.tenMH AS courseName,
                c.maGV AS instructorID,
                COUNT(e.mssv) AS totalStudents
            FROM Courses c
            LEFT JOIN Enrollments e ON c.maMH = e.maMH
            GROUP BY c.maMH, c.tenMH, c.maGV
            ORDER BY c.maMH
        `);

        res.status(200).json({
            message: 'Success',
            data: rows
        });
    } catch (err) {
        next(err);
    }
});

// 7. POST /enrollments - Đăng ký môn học cho sinh viên
app.post('/enrollments', async (req, res, next) => {
    const conn = await pool.getConnection();
    try {
        const { studentID, courseID } = req.body || {};

        if (typeof studentID !== 'string' || typeof courseID !== 'string') {
            return res.status(400).json({ error: 'studentID and courseID must be strings' });
        }

        const sid = studentID.trim();
        const cid = courseID.trim();

        if (!sid || !cid) {
            return res.status(400).json({ error: 'studentID and courseID cannot be empty' });
        }

        await conn.beginTransaction();

        const [students] = await conn.query('SELECT mssv FROM Students WHERE mssv = ?', [sid]);
        if (students.length === 0) {
            await conn.rollback();
            return res.status(404).json({ error: 'Student not found' });
        }

        const [courses] = await conn.query('SELECT maMH FROM Courses WHERE maMH = ?', [cid]);
        if (courses.length === 0) {
            await conn.rollback();
            return res.status(404).json({ error: 'Course not found' });
        }

        // Sinh mã đăng ký tiếp theo dạng DKxxx (tối đa 5 ký tự theo schema char(5))
        const [maxRows] = await conn.query(
            `SELECT MAX(CAST(SUBSTRING(maDK, 3) AS UNSIGNED)) AS maxNum
             FROM Enrollments
             WHERE maDK LIKE 'DK%'
             FOR UPDATE`
        );
        const nextNum = (maxRows[0]?.maxNum || 0) + 1;
        const maDK = `DK${String(nextNum).padStart(3, '0')}`;

        await conn.query(
            'INSERT INTO Enrollments (maDK, ngayDK, mssv, maMH) VALUES (?, CURDATE(), ?, ?)',
            [maDK, sid, cid]
        );

        await conn.commit();

        return res.status(201).json({
            message: 'Enrolled successfully',
            data: { enrollmentID: maDK, studentID: sid, courseID: cid }
        });
    } catch (err) {
        await conn.rollback();
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Student already enrolled in this course' });
        }
        next(err);
    } finally {
        conn.release();
    }
});

// 8. GET /students/:id/courses - Các môn một sinh viên đã đăng ký
app.get('/students/:id/courses', async (req, res, next) => {
    try {
        const { id } = req.params;

        const [students] = await pool.query('SELECT mssv FROM Students WHERE mssv = ?', [id]);
        if (students.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }

        const [courses] = await pool.query(`
            SELECT c.maMH AS courseID, c.tenMH AS courseName
            FROM Enrollments e
            JOIN Courses c ON e.maMH = c.maMH
            WHERE e.mssv = ?
            ORDER BY c.maMH
        `, [id]);

        res.status(200).json({
            message: 'Success',
            data: courses
        });
    } catch (err) {
        next(err);
    }
});

// Middleware xử lý lỗi chung
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON in request body' });
    }
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
