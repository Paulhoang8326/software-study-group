# Week 02 — Student Course Management API

## Thông tin người nộp

- Họ và tên: Nguyễn Minh Đức
- MSSV: 26520338
- Team: Development - GDGoC-UIT Software Study Group

## Thông tin

- Stack: Python, Flask, PyMySQL, MySQL
- Database: reuse Week 01 schema and sample data

## API contract

| Method | Path | Description | Responses |
| --- | --- | --- | --- |
| POST | `/students` | Create a student | 201, 400 |
| GET | `/students` | List students | 200 |
| GET | `/students/{id}` | Get a student | 200, 404 |
| PUT | `/students/{id}` | Update a student | 200, 400, 404 |
| DELETE | `/students/{id}` | Delete a student | 204, 404, 409 |
| GET | `/courses` | List courses and enrolled student counts | 200 |
| POST | `/enrollments` | Enroll a student in a course | 201, 400, 404, 409 |
| GET | `/students/{id}/courses` | List a student's courses | 200, 404 |

Student deletion is blocked with `409` while enrollments exist. Remove the enrollment records first when needed.
All errors use the JSON format `{ "error": "message" }`.

## Setup

```powershell
cd week02-api
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt

Copy-Item .env.example .env
# Update .env with the local MySQL credentials
mysql -u root -p < database.sql

py src/app.py
```

The API runs at `http://127.0.0.1:5000`.

## Example requests

```json
POST /students
{ "fullName": "Nguyen Van An", "birthDate": "2008-01-15" }

POST /enrollments
{ "studentId": 1, "courseId": 1 }
```

## API Test Results

Place the four Postman screenshots in `screenshots/`:

![Create student](screenshots/01-create-student.png)
![Student not found](screenshots/02-student-not-found.png)
![Duplicate enrollment](screenshots/03-enroll-duplicate.png)
![Student courses](screenshots/04-student-courses.png)
