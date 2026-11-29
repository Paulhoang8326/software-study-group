CREATE DATABASE StudentCourse CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE StudentCourse;

-- ---------------------------------------------------------

CREATE TABLE Departments (
    department_id VARCHAR(8) PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    head_id VARCHAR(8)
);

CREATE TABLE Instructors (
    instructor_id VARCHAR(8) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    hometown VARCHAR(100),
    national_id VARCHAR(12) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    department_id VARCHAR(8) NOT NULL,
    CONSTRAINT fk_instructors_department FOREIGN KEY (department_id) REFERENCES Departments(department_id)
);

ALTER TABLE Departments
    ADD CONSTRAINT fk_departments_head FOREIGN KEY (head_id) REFERENCES Instructors(instructor_id);

CREATE TABLE Students (
    student_id VARCHAR(8) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    hometown VARCHAR(100),
    national_id VARCHAR(12) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    department_id VARCHAR(8) NOT NULL,
    CONSTRAINT fk_students_department FOREIGN KEY (department_id) REFERENCES Departments(department_id)
);

CREATE TABLE Courses (
    course_id VARCHAR(8) PRIMARY KEY,
    course_name VARCHAR(100) NOT NULL,
    credits TINYINT NOT NULL CHECK (credits > 0),
    department_id VARCHAR(8) NOT NULL,
    instructor_id VARCHAR(8) NOT NULL,
    CONSTRAINT fk_courses_department FOREIGN KEY (department_id) REFERENCES Departments(department_id),
    CONSTRAINT fk_courses_instructor FOREIGN KEY (instructor_id) REFERENCES Instructors(instructor_id)
);

CREATE TABLE Enrollments (
    student_id  VARCHAR(8) NOT NULL,
    course_id   VARCHAR(8) NOT NULL,
    enrolled_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id, course_id),
    CONSTRAINT fk_enr_student FOREIGN KEY (student_id) REFERENCES Students(student_id),
    CONSTRAINT fk_enr_course FOREIGN KEY (course_id) REFERENCES Courses(course_id)
);

-- ---------------------------------------------------------

INSERT INTO Departments (department_id, department_name) VALUES
('HTTT', 'Hệ thống thông tin'),
('KHMT', 'Khoa học máy tính');

INSERT INTO Instructors (instructor_id, full_name, date_of_birth, hometown, national_id, email, department_id) VALUES
('GV001', 'Cao Thị Nhạn', '1980-04-15', 'Huế', '079080000001', 'nhanct@uit.edu.vn', 'HTTT'),
('GV002', 'Ngô Đức Thành', '1985-09-20', 'Đà Nẵng', '079085000002', 'thanhnd@uit.edu.vn', 'KHMT');

UPDATE Departments SET head_id = 'GV001' WHERE department_id = 'HTTT';
UPDATE Departments SET head_id = 'GV002' WHERE department_id = 'KHMT';

INSERT INTO Courses (course_id, course_name, credits, department_id, instructor_id) VALUES
('IT004', 'Cơ sở dữ liệu', 4, 'HTTT', 'GV001'),
('IT003', 'Cấu trúc dữ liệu và giải thuật', 4, 'KHMT', 'GV002'),
('IT002', 'Lập trình hướng đối tượng', 4, 'KHMT', 'GV002');

INSERT INTO Students (student_id, full_name, date_of_birth, hometown, national_id, email, department_id) VALUES
('25520001', 'Hà Anh Tuấn', '2007-03-12', 'Đồng Nai', '079207000001', '25520001@gm.uit.edu.vn', 'HTTT'),
('25520006', 'Bùi Anh Tuấn', '2007-09-02', 'Bến Tre', '079207000006', '25520006@gm.uit.edu.vn', 'KHMT'),
('25520002', 'Hà An Huy', '2007-07-25', 'Long An', '079207000002', '25520002@gm.uit.edu.vn', 'KHMT'),
('25520003', 'Phan Mạnh Quỳnh', '2007-01-09', 'Bình Dương', '079207000003', '25520003@gm.uit.edu.vn', 'HTTT'),
('25520004', 'Tăng Phúc', '2007-11-30', 'Tiền Giang', '079207000004', '25520004@gm.uit.edu.vn', 'KHMT'),
('25520005', 'Tăng Duy Tân', '2007-05-18', 'TP.HCM', '079207000005', '25520005@gm.uit.edu.vn', 'HTTT');

INSERT INTO Enrollments (student_id, course_id) VALUES
('25520001', 'IT004'), ('25520001', 'IT003'),
('25520002', 'IT004'), ('25520002', 'IT002'),
('25520003', 'IT004'),
('25520004', 'IT003'), ('25520004', 'IT002'),
('25520005', 'IT003');
