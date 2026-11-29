# GDGoC-UIT | Software Study Group
**Week 02 — REST API & backend basics**


## 1. Thông tin người nộp
- **Họ tên:** Lê Quốc Luân


## 2. Tech Stack
- **Python:** Ngôn ngữ lập trình
- **MySQL:** Hệ quản trị CSDL
- **MySQL Connector**: Kết nối Python với MySQL
- **FastAPI:** Xây dựng REST API
- **Pydantic:** Kiểm tra và xác thực dữ liệu
- **Uvicorn:** Chạy ứng dụng FastAPI
- **Postman:** Kiểm thử API


## 3. Cách chạy chương trình
### Cài thư viện
python -m pip install -r requirements.txt

### Tạo database
Mở MySQL Workbench và thực thi file database.sql.

### Cấu hình file .env
Tạo file .env từ file .env.example, sau đó cập nhật mật khẩu kết nối MySQL.

### Chạy server
python -m uvicorn src.main:app --reload
Sau khi server khởi chạy thành công, truy cập Swagger UI: http://127.0.0.1:8000/docs


## 4. API Contract
| # | Method | Path | Description | Request Body | Success code |
| --- | --- | --- | --- | --- | --- |
| 1 | POST | /students | Thêm sinh viên | StudentID, StudentName, DateOfBirth, StudentEmail, Major | 201 |
| 2 | GET | /students | Lấy danh sách sinh viên | Không có | 200 |
| 3 | GET | /students/{student_id} | Lấy thông tin sinh viên theo MSSV | Path Parameter: student_id | 200 |
| 4 | PUT | /students/{student_id} | Cập nhật thông tin sinh viên | StudentName, DateOfBirth, StudentEmail, Major | 200 |
| 5 | DELETE | /students/{student_id} | Xóa sinh viên | Path Parameter: student_id | 200 |
| 6 | GET | /courses | Lấy danh sách học phần | Không có | 200 |
| 7 | POST | /enrollments | Đăng ký học phần | StudentID, CourseID, EnrollmentDate | 201 |
| 8 | GET | /students/{student_id}/courses | Lấy danh sách học phần của sinh viên | Path Parameter: student_id | 200 |


## 5. API Test Results
### 1. Create Student
![Create Student](screenshots/01-create-student.png)

### 2. Student Not Found
![Student Not Found](screenshots/02-student-not-found.png)

### 3. Duplicate Enrollment
![Duplicate Enrollment](screenshots/03-enroll-duplicate.png)

### 4. Get Student Courses
![Student Courses](screenshots/04-student-courses.png)