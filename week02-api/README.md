# Week 02 - Student Course Management API

- Họ tên: Nguyễn Gia Toàn
- MSSV: `25521870`
- GitHub username: `nguyen-gia-toan`
- Stack: Python, FastAPI, MySQL

## Cách chạy

1. **Tạo database:** Mở MySQL và chạy file [`database.sql`](database.sql)
   ```bash
   mysql -u root -p < database.sql
   ```
2. **Cài thư viện:** Tạo môi trường ảo và cài các thư viện trong [`requirements.txt`](requirements.txt):
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
3. **Tạo file `.env`:** Copy từ [`.env.example`](.env.example) sang `.env` rồi điền `DB_USER` và `DB_PASSWORD` của MySQL:
   ```powershell
   Copy-Item .env.example .env
   ```
4. **Chạy server:**
   ```powershell
   uvicorn src.main:app --reload
   ```
   Server chạy tại `http://127.0.0.1:8000`

## API Contract

Các lỗi trả về theo cùng một mẫu JSON: `{ "error": "..." }`.

| # | Method | Path | Mô tả | Status code |
| --- | --- | --- | --- | --- |
| 1 | `POST` | `/students` | Tạo sinh viên mới từ body JSON | `201`, `400`, `409` |
| 2 | `GET` | `/students` | Danh sách tất cả sinh viên | `200` |
| 3 | `GET` | `/students/{student_id}` | Thông tin một sinh viên | `200`, `404` |
| 4 | `PUT` | `/students/{student_id}` | Sửa thông tin sinh viên | `200`, `400`, `404`, `409` |
| 5 | `DELETE` | `/students/{student_id}` | Xoá sinh viên (xoá các lượt đăng ký ở `Enrollments` trước trong cùng transaction rồi mới xoá sinh viên) | `204`, `404` |
| 6 | `GET` | `/courses` | Danh sách môn học kèm số sinh viên đã đăng ký (`enrolled_count`), kể cả môn có `0` sinh viên | `200` |
| 7 | `POST` | `/enrollments` | Đăng ký môn cho sinh viên (`student_id`, `course_id`). Mỗi sinh viên chỉ đăng ký một môn một lần | `201`, `400`, `404`, `409` |
| 8 | `GET` | `/students/{student_id}/courses` | Các môn một sinh viên đã đăng ký (`404` nếu sinh viên không tồn tại, `[]` nếu có sinh viên nhưng chưa đăng ký môn nào) | `200`, `404` |


## API Test Results

### 1. Tạo sinh viên thành công (201)

![Create student](screenshots/01-create-student.png)

### 2. Lấy sinh viên không tồn tại (404)

![Student not found](screenshots/02-student-not-found.png)

### 3. Đăng ký trùng môn (409)

![Enroll duplicate](screenshots/03-enroll-duplicate.png)

### 4. Danh sách môn của một sinh viên (200)

![Student courses](screenshots/04-student-courses.png)
