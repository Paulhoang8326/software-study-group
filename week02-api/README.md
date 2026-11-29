# Week 02 — Student Course Management API

- **Người nộp:** Đỗ Hoàng Anh Tú
- **Stack:** Node.js, Express (`^5.3.0`), MySQL (`mysql2/promise`), `dotenv`

---

## Cấu trúc thư mục

```text
week02-api/
├── src/
│   ├── db.js          # Cấu hình MySQL connection pool từ biến môi trường
│   └── index.js       # Express app, routes và error handling middleware
├── screenshots/       # Ảnh kết quả test API
├── .env.example       # Mẫu biến môi trường
├── .gitignore
├── database.sql       # Script tạo database StudentCourseManagement và dữ liệu mẫu
├── package.json
└── README.md
```

---

## Hướng dẫn chạy

### 1. Cài đặt thư viện
```bash
cd week02-api
npm install
```

### 2. Tạo database MySQL
Chạy file `database.sql` trong MySQL để tạo database `StudentCourseManagement`, 4 bảng (`Students`, `Courses`, `Instructors`, `Enrollments`) và dữ liệu mẫu.

### 3. Cấu hình biến môi trường
Tạo file `.env` dựa trên `.env.example`:
```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=StudentCourseManagement
```

### 4. Chạy server
```bash
npm run dev    # chạy với nodemon
# hoặc
npm start      # chạy bằng node
```

---

## API Contract

Base URL: `http://localhost:3000`

| # | Method | Path | Mô tả | Request Body (JSON) | Status Codes |
| --- | --- | --- | --- | --- | --- |
| 1 | `POST` | `/students` | Tạo sinh viên mới | `{ "studentID", "fullname" }` | `201`, `400`, `409` |
| 2 | `GET` | `/students` | Lấy danh sách sinh viên | — | `200` |
| 3 | `GET` | `/students/:id` | Lấy thông tin một sinh viên | — | `200`, `404` |
| 4 | `PUT` | `/students/:id` | Cập nhật tên sinh viên | `{ "fullname" }` | `200`, `400`, `404` |
| 5 | `DELETE` | `/students/:id` | Xóa sinh viên | — | `204`, `404` |
| 6 | `GET` | `/courses` | Danh sách môn học kèm số sinh viên đã đăng ký (kể cả môn có 0 SV) | — | `200` |
| 7 | `POST` | `/enrollments` | Đăng ký môn học cho sinh viên (mỗi SV chỉ đăng ký 1 môn 1 lần) | `{ "studentID", "courseID" }` | `201`, `400`, `404`, `409` |
| 8 | `GET` | `/students/:id/courses` | Danh sách môn học một sinh viên đã đăng ký | — | `200`, `404` |

### Quy ước xử lý
- Lỗi trả về thống nhất dạng `{ "error": "<message>" }`.
- **`DELETE /students/:id`:** Vì `Enrollments.mssv` có khóa ngoại trỏ tới `Students(mssv)`, API sử dụng transaction để xóa các lượt đăng ký của sinh viên trong `Enrollments` trước, sau đó mới xóa sinh viên trong `Students` và trả về `204 No Content`.

---

## API Test Results

![Create student](screenshots/01-create-student.png)
![Student not found](screenshots/02-student-not-found.png)
![Enroll duplicate](screenshots/03-enroll-duplicate.png)
![Student courses](screenshots/04-student-courses.png)
