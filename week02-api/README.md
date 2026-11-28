# Week 02 — Student Course Management API

## Thông tin người nộp

- **Họ và tên:** Lê Phạm Tuấn Anh
- **GitHub:** `kan-ckm`
- **Email:** `at2356116@gmail.com`
- **Branch:** `le-pham-tuan-anh-week02`
- **Stack:** NestJS, TypeScript, Prisma, MySQL 8.4 (Docker)

## API Contract

- **Format:** JSON `camelCase` (`studentId`, `studentCode`, `fullName`, `enrollmentYear`, `courseId`, `courseCode`, `courseName`, `enrolledCount`, `enrolledAt`).
- **Error format:** `{ "error": "..." }`
- **`DELETE /students/{id}`:** Khóa ngoại `Enrollments.student_id` dùng `ON DELETE CASCADE` (`database.sql`), nên xóa sinh viên sẽ xóa luôn các lượt đăng ký liên quan (`204`).

| # | Method | Path | Mô tả | Status code |
| --- | --- | --- | --- | --- |
| 0 | `GET` | `/health` | Kiểm tra API và kết nối MySQL | `200`, `500` |
| 1 | `POST` | `/students` | Tạo sinh viên (`studentCode`, `fullName`, `email`, `major`, `enrollmentYear`) | `201`, `400`, `409` |
| 2 | `GET` | `/students` | Danh sách sinh viên | `200` |
| 3 | `GET` | `/students/{id}` | Chi tiết một sinh viên | `200`, `400`, `404` |
| 4 | `PUT` | `/students/{id}` | Cập nhật thông tin sinh viên | `200`, `400`, `404`, `409` |
| 5 | `DELETE` | `/students/{id}` | Xóa sinh viên | `204`, `400`, `404` |
| 6 | `GET` | `/courses` | Danh sách môn học kèm `enrolledCount` (gồm cả môn 0 SV) | `200` |
| 7 | `POST` | `/enrollments` | Đăng ký môn (`studentId`, `courseId`), chặn trùng | `201`, `400`, `404`, `409` |
| 8 | `GET` | `/students/{id}/courses` | Các môn sinh viên đã đăng ký (`404` nếu SV không tồn tại) | `200`, `400`, `404` |

## Cách chạy

```bash
cd week02-api
cp .env.example .env
docker compose up -d
pnpm install
pnpm prisma:generate
pnpm start:dev
```

- Server chạy tại `http://localhost:3000`.
- MySQL tự khởi tạo bảng và dữ liệu mẫu từ `database.sql` khi `docker compose up -d` lần đầu.

## API Test Results

> Sẽ cập nhật 4 ảnh chụp Postman (`screenshots/01-create-student.png` → `04-student-courses.png`) sau khi hoàn tất implement và test API.
