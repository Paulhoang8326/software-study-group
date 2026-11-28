# Week 02 - Express.js REST API & SQL Server

- **Họ và tên:** Lê Duy Đạt
- **GitHub:** [@didatium](https://github.com/didatium)

---

## Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js (`^4.21.2`)
- **Database:** Microsoft SQL Server (`mssql` `^12.8.1` — `ConnectionPool` & Parameterized Queries)
- **Utilities & Middleware:** `dotenv`, `cors`
- **Kiến trúc:** Phân tầng `Routes → Controllers → Models → DB Pool` kết hợp `notFoundHandler` và `errorHandler` tập trung

---

## Cấu trúc thư mục

```text
week02-api/
├── screenshots/                # Ảnh kết quả test API
├── src/
│   ├── config/
│   │   └── env.js              # Đọc và export biến môi trường
│   ├── controllers/
│   │   ├── courses.controller.js
│   │   ├── enrollments.controller.js
│   │   ├── health.controller.js
│   │   └── students.controller.js
│   ├── db/
│   │   └── pool.js             # Quản lý SQL Server ConnectionPool (getPool, getRequest, testConnection)
│   ├── middlewares/
│   │   ├── errorHandler.js     # Xử lý lỗi tập trung & map mã lỗi SQL Server
│   │   └── notFound.js         # Xử lý route không tồn tại (404)
│   ├── models/
│   │   ├── courses.model.js
│   │   ├── enrollments.model.js
│   │   └── students.model.js
│   ├── routes/
│   │   ├── courses.routes.js
│   │   ├── enrollments.routes.js
│   │   ├── health.routes.js
│   │   ├── index.js
│   │   └── students.routes.js
│   ├── app.js                  # Cấu hình Express app & middlewares
│   └── server.js               # Entry point khởi chạy server
├── .env.example                # Mẫu cấu hình biến môi trường
├── .gitignore
├── database.sql                # Script tạo database SCHOOL & dữ liệu mẫu
├── package.json
└── README.md
```

---

## Cách chạy Project

### 1. Cài đặt thư viện
```bash
npm install
```

### 2. Tạo Database trên SQL Server
1. Mở SQL Server Management Studio (SSMS) hoặc Azure Data Studio, mở file `database.sql` và chạy toàn bộ để khởi tạo database `SCHOOL`, 4 bảng (`Students`, `Courses`, `Instructors`, `Enrollments`) cùng dữ liệu mẫu.
2. Tạo thêm `SEQUENCE` để API tạo sinh viên tự động sinh `StudentID` dạng `2552xxxx`:
   ```sql
   USE SCHOOL;
   GO
   CREATE SEQUENCE dbo.Seq_StudentID
       AS INT
       START WITH 1
       INCREMENT BY 1;
   ```

### 3. Cấu hình biến môi trường (`.env`)
Tạo file `.env` từ `.env.example` và điền thông tin SQL Server của bạn:
```env
PORT=3000
NODE_ENV=development
DB_USER=your_sql_username
DB_PWD=your_sql_password
DB_SERVER=localhost
DB_NAME=SCHOOL
```

### 4. Chạy server
- Chế độ development (tự động reload khi sửa code):
  ```bash
  npm run dev
  ```
- Chế độ production:
  ```bash
  npm start
  ```

---

## API Contract

Base URL mặc định: `http://localhost:3000`

| Method | Endpoint | Mô tả | Request Body (JSON) | Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | Kiểm tra server đang hoạt động | — | `200` |
| `GET` | `/api/health` | Kiểm tra kết nối API & SQL Server (`SELECT 1`) | — | `200`, `500`, `503` |
| `GET` | `/api/students` | Lấy danh sách toàn bộ sinh viên | — | `200` |
| `GET` | `/api/students/:id` | Lấy chi tiết 1 sinh viên theo `StudentID` | — | `200`, `404` |
| `GET` | `/api/students/:id/courses` | Lấy danh sách môn học sinh viên đã đăng ký | — | `200`, `404` |
| `POST` | `/api/students` | Tạo sinh viên mới (tự sinh `StudentID` `2552xxxx`) | `{ "StudentName", "Birthday", "Class", "Gender" }` | `201`, `400` |
| `PUT` | `/api/students/:id` | Cập nhật thông tin sinh viên theo `StudentID` | `{ "StudentName", "Birthday", "Class", "Gender" }` | `200`, `400`, `404` |
| `DELETE` | `/api/students/:id` | Xóa sinh viên theo `StudentID` | — | `204`, `400`, `404` |
| `GET` | `/api/courses` | Thống kê danh sách môn học kèm số lượng sinh viên đăng ký | — | `200` |
| `POST` | `/api/enrollments` | Đăng ký môn học cho sinh viên | `{ "StudentID", "CourseID", "Semester" }` | `201`, `400`, `409` |

---

## Bonus Features

- **Tự động sinh mã sinh viên (`2552xxxx`):** Dùng `SEQUENCE dbo.Seq_StudentID` kết hợp `OUTPUT INSERTED.*` trong SQL Server để sinh `StudentID` tăng dần an toàn khi nhiều request đồng thời.
- **Chống trùng lặp & bảo vệ dữ liệu:**
  - Kiểm tra trùng đăng ký môn học trong `POST /api/enrollments` và trả `409 Conflict`.
  - Dùng `ConnectionPool` tái sử dụng kết nối (`getPool`, `getRequest`) và **Parameterized Queries** (`.input(...)`) chống SQL Injection.
- **Viết tài liệu API bằng Swagger Autogen và hiển thị bằng SwaggerUI**
- **Xử lý lỗi tập trung (`errorHandler`):** Tự động chuyển đổi mã lỗi SQL Server (`2627`/`2601` → `409`, `547`/`241`/`242`/`8114`/`2628`/`8152` → `400`, `ESOCKET`/`ELOGIN`/`ETIMEOUT` → `503`) và lỗi cú pháp JSON (`400`).

---

## API Test Results

### 01. Create Student (`POST /api/students`)
![Create student](screenshots/01-create-student.png)

### 02. Student Not Found (`GET /api/students/:id`)
![Student not found](screenshots/02-student-not-found.png)

### 03. Enroll Duplicate (`POST /api/enrollments`)
![Enroll duplicate](screenshots/03-enroll-duplicate.png)

### 04. Student Courses (`GET /api/students/:id/courses`)
![Student courses](screenshots/04-student-courses.png)
