#  Week 02 - REST API & Backend Basics

##  API Endpoints Specification

| # | Method | Path | Description | Status Code |
| :-: | :-: | :-: | :--- | :--- |
| **1** | `POST` | `/students` | Tạo sinh viên mới từ body JSON. | `201`, `400` |
| **2** | `GET` | `/students` | Lấy danh sách toàn bộ sinh viên. | `200` |
| **3** | `GET` | `/students/{id}` | Lấy thông tin chi tiết một sinh viên theo ID. | `200`, `404` |
| **4** | `PUT` | `/students/{id}` | Cập nhật thông tin sinh viên theo ID. | `200`, `400`, `404` |
| **5** | `DELETE` | `/students/{id}` | Xóa sinh viên theo ID (Xử lý ràng buộc khóa ngoại nếu sinh viên đã có lịch đăng ký). | `204`, `404` |
| **6** | `GET` | `/courses` | Lấy danh sách môn học kèm số lượng sinh viên đã đăng ký (kể cả môn chưa có ai đăng ký). | `200`|
| **7** | `POST` | `/enrollments` | Đăng ký môn học cho sinh viên (Body gồm `student_id` và `course_id`, giới hạn một sinh viên chỉ đăng ký 1 môn 1 lần). | `201`, `404`, `409`|
| **8** | `GET` | `/students/{id}/courses` | Lấy danh sách các môn học mà một sinh viên cụ thể đã đăng ký. | `200`, `404` |



