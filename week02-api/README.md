# Week 02 - Student Course Management REST API

## Thông tin người nộp
- Họ và tên: Nguyễn Ngọc Huy
- MSSV: 26520727
- Team: Development - GDGoC-UIT Software Study Group

## Stack đã chọn
- Node.js, Express.js
- MySQL (`mysql2/promise`)
- `dotenv`

## Cách chạy

1. Tạo database: chạy file `database.sql` trên MySQL Workbench để khởi tạo database và dữ liệu mẫu.
2. Cài thư viện:
   ```bash
   npm install
   ```
3. Điền `.env`: tạo file `.env` từ `.env.example` và cập nhật thông tin kết nối MySQL:
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=Week01_GDOC
   ```
4. Chạy server:
   ```bash
   npm start
   ```

## Bảng API Contract

| Method | Endpoint | Mô tả | Status Codes |
| :--- | :--- | :--- | :--- |
| `POST` | `/students` | Tạo sinh viên mới | `201`, `400`, `409`, `500` |
| `GET` | `/students` | Lấy danh sách sinh viên | `200`, `500` |
| `GET` | `/students/:id` | Lấy thông tin sinh viên theo ID | `200`, `404`, `500` |
| `PUT` | `/students/:id` | Cập nhật thông tin sinh viên | `200`, `400`, `404`, `409`, `500` |
| `DELETE` | `/students/:id` | Xóa sinh viên và đăng ký liên quan | `200`, `404`, `500` |
| `GET` | `/courses` | Lấy danh sách môn học kèm sĩ số | `200`, `500` |
| `POST` | `/enrollments` | Đăng ký môn học cho sinh viên | `201`, `400`, `404`, `409`, `500` |
| `GET` | `/students/:id/courses` | Lấy danh sách môn học của sinh viên | `200`, `404`, `500` |


## API Test Results

### 1. Create student
![Create student](screenshots/01-create-student.png)

### 2. Student not found
![Student not found](screenshots/02-student-not-found.png)

### 3. Enroll duplicate
![Enroll duplicate](screenshots/03-enroll-duplicate.png)

### 4. Student courses
![Student courses](screenshots/04-student-courses.png)