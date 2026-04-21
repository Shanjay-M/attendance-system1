-- =============================================
-- COMPLETE DATABASE SCHEMA FOR ATTENDANCE SYSTEM
-- Run this in MySQL Workbench or command line
-- =============================================

DROP DATABASE IF EXISTS attendance_db;
CREATE DATABASE attendance_db;
USE attendance_db;

-- 1. students table
CREATE TABLE students (
    student_id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    department VARCHAR(50) NOT NULL,
    semester INT CHECK (semester BETWEEN 1 AND 8),
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. faculty table
CREATE TABLE faculty (
    faculty_id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    department VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. subjects table
CREATE TABLE subjects (
    subject_code VARCHAR(10) PRIMARY KEY,
    subject_name VARCHAR(100) NOT NULL,
    faculty_id INT,
    semester INT,
    credits INT DEFAULT 3,
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id)
);

-- 4. timetable table
CREATE TABLE timetable (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject_code VARCHAR(10),
    day_of_week ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'),
    start_time TIME,
    end_time TIME,
    room_no VARCHAR(10),
    FOREIGN KEY (subject_code) REFERENCES subjects(subject_code)
);

-- 5. attendance table (core)
CREATE TABLE attendance (
    attendance_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    subject_code VARCHAR(10),
    attendance_date DATE,
    period INT CHECK (period BETWEEN 1 AND 8),
    status ENUM('present', 'absent', 'late') DEFAULT 'absent',
    marked_by INT,
    marked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_attendance (student_id, subject_code, attendance_date, period),
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (subject_code) REFERENCES subjects(subject_code),
    FOREIGN KEY (marked_by) REFERENCES faculty(faculty_id)
);

-- 6. leave_requests table
CREATE TABLE leave_requests (
    request_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    subject_code VARCHAR(10),
    leave_date DATE,
    reason TEXT,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    applied_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_by INT,
    approved_on TIMESTAMP NULL,
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (subject_code) REFERENCES subjects(subject_code),
    FOREIGN KEY (approved_by) REFERENCES faculty(faculty_id)
);

-- =============================================
-- SAMPLE DATA (For testing)
-- =============================================

-- Faculty
INSERT INTO faculty VALUES 
(201, 'Dr. Rajesh Mehta', 'mehta@college.edu', 'Computer Science', NOW()),
(202, 'Prof. Priya Singh', 'priya.singh@college.edu', 'Computer Science', NOW()),
(203, 'Dr. Amit Verma', 'amit.verma@college.edu', 'Information Technology', NOW()),
(204, 'Prof. Sneha Reddy', 'sneha.reddy@college.edu', 'Electronics', NOW());

-- Students (20 students for realistic data)
INSERT INTO students VALUES 
(101, 'Raj Sharma', 'raj.sharma@college.edu', 'CS', 3, 'active', NOW()),
(102, 'Priya Patel', 'priya.patel@college.edu', 'CS', 3, 'active', NOW()),
(103, 'Amit Kumar', 'amit.kumar@college.edu', 'CS', 3, 'active', NOW()),
(104, 'Neha Gupta', 'neha.gupta@college.edu', 'CS', 3, 'active', NOW()),
(105, 'Vikram Singh', 'vikram.singh@college.edu', 'CS', 3, 'active', NOW()),
(106, 'Anjali Desai', 'anjali.desai@college.edu', 'IT', 3, 'active', NOW()),
(107, 'Rahul Nair', 'rahul.nair@college.edu', 'IT', 3, 'active', NOW()),
(108, 'Meera Iyer', 'meera.iyer@college.edu', 'IT', 3, 'active', NOW()),
(109, 'Karthik Reddy', 'karthik.reddy@college.edu', 'ECE', 3, 'active', NOW()),
(110, 'Divya Menon', 'divya.menon@college.edu', 'ECE', 3, 'active', NOW());

-- Subjects
INSERT INTO subjects VALUES 
('CS301', 'Database Management Systems', 201, 3, 4),
('CS302', 'Operating Systems', 201, 3, 4),
('CS303', 'Computer Networks', 202, 3, 3),
('CS304', 'Web Technologies', 202, 3, 3),
('IT301', 'Data Structures', 203, 3, 4),
('IT302', 'Software Engineering', 203, 3, 3),
('EC301', 'Digital Electronics', 204, 3, 4),
('EC302', 'Microprocessors', 204, 3, 3);

-- Timetable
INSERT INTO timetable (subject_code, day_of_week, start_time, end_time, room_no) VALUES
('CS301', 'Monday', '09:00', '10:00', 'A-101'),
('CS301', 'Wednesday', '09:00', '10:00', 'A-101'),
('CS302', 'Tuesday', '10:00', '11:00', 'A-102'),
('CS302', 'Thursday', '10:00', '11:00', 'A-102'),
('CS303', 'Monday', '11:00', '12:00', 'A-103'),
('CS304', 'Wednesday', '14:00', '15:00', 'LAB-1'),
('IT301', 'Tuesday', '09:00', '10:00', 'B-201'),
('IT302', 'Friday', '10:00', '11:00', 'B-202');

-- Attendance records (50 records for testing)
INSERT INTO attendance (student_id, subject_code, attendance_date, period, status, marked_by) VALUES
-- CS301 attendance for week 1
(101, 'CS301', '2026-04-01', 1, 'present', 201),
(102, 'CS301', '2026-04-01', 1, 'present', 201),
(103, 'CS301', '2026-04-01', 1, 'absent', 201),
(104, 'CS301', '2026-04-01', 1, 'present', 201),
(105, 'CS301', '2026-04-01', 1, 'present', 201),
(101, 'CS301', '2026-04-02', 1, 'present', 201),
(102, 'CS301', '2026-04-02', 1, 'present', 201),
(103, 'CS301', '2026-04-02', 1, 'present', 201),
(104, 'CS301', '2026-04-02', 1, 'absent', 201),
(105, 'CS301', '2026-04-02', 1, 'late', 201),
(101, 'CS301', '2026-04-03', 1, 'present', 201),
(102, 'CS301', '2026-04-03', 1, 'absent', 201),
(103, 'CS301', '2026-04-03', 1, 'present', 201),
(104, 'CS301', '2026-04-03', 1, 'present', 201),
(105, 'CS301', '2026-04-03', 1, 'present', 201),
(101, 'CS301', '2026-04-04', 1, 'present', 201),
(102, 'CS301', '2026-04-04', 1, 'present', 201),
(103, 'CS301', '2026-04-04', 1, 'absent', 201),
(104, 'CS301', '2026-04-04', 1, 'present', 201),
(105, 'CS301', '2026-04-04', 1, 'present', 201),
(101, 'CS301', '2026-04-05', 1, 'late', 201),
(102, 'CS301', '2026-04-05', 1, 'present', 201),
(103, 'CS301', '2026-04-05', 1, 'present', 201),
(104, 'CS301', '2026-04-05', 1, 'present', 201),
(105, 'CS301', '2026-04-05', 1, 'absent', 201),

-- IT301 attendance (some students with shortage)
(106, 'IT301', '2026-04-01', 1, 'present', 203),
(107, 'IT301', '2026-04-01', 1, 'absent', 203),
(108, 'IT301', '2026-04-01', 1, 'absent', 203),
(106, 'IT301', '2026-04-02', 1, 'present', 203),
(107, 'IT301', '2026-04-02', 1, 'absent', 203),
(108, 'IT301', '2026-04-02', 1, 'absent', 203),
(106, 'IT301', '2026-04-03', 1, 'present', 203),
(107, 'IT301', '2026-04-03', 1, 'present', 203),
(108, 'IT301', '2026-04-03', 1, 'absent', 203),
(106, 'IT301', '2026-04-04', 1, 'present', 203),
(107, 'IT301', '2026-04-04', 1, 'absent', 203),
(108, 'IT301', '2026-04-04', 1, 'absent', 203),
(106, 'IT301', '2026-04-05', 1, 'present', 203),
(107, 'IT301', '2026-04-05', 1, 'present', 203),
(108, 'IT301', '2026-04-05', 1, 'absent', 203);

-- Leave requests
INSERT INTO leave_requests (student_id, subject_code, leave_date, reason, status) VALUES
(103, 'CS301', '2026-04-10', 'Medical emergency', 'pending'),
(107, 'IT301', '2026-04-12', 'Family function', 'pending'),
(101, 'CS302', '2026-04-15', 'Sports event', 'approved'),
(105, 'CS301', '2026-04-08', 'Not feeling well', 'rejected');

-- =============================================
-- VIEWS FOR REPORTS
-- =============================================

-- View 1: Student attendance summary
CREATE OR REPLACE VIEW view_student_attendance_summary AS
SELECT 
    s.student_id,
    s.name,
    s.department,
    s.semester,
    sub.subject_code,
    sub.subject_name,
    COUNT(DISTINCT a.attendance_date) AS total_classes,
    SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present_days,
    ROUND(SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS percentage,
    CASE 
        WHEN ROUND(SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) >= 75 THEN 'Eligible'
        ELSE 'Shortage'
    END AS eligibility
FROM attendance a
JOIN students s ON a.student_id = s.student_id
JOIN subjects sub ON a.subject_code = sub.subject_code
GROUP BY s.student_id, s.name, s.department, s.semester, sub.subject_code, sub.subject_name;

-- View 2: Faculty workload
CREATE OR REPLACE VIEW view_faculty_workload AS
SELECT 
    f.faculty_id,
    f.name AS faculty_name,
    f.department,
    COUNT(DISTINCT s.subject_code) AS subjects_taught,
    COUNT(DISTINCT t.id) AS weekly_classes,
    GROUP_CONCAT(DISTINCT s.subject_name) AS subjects_list
FROM faculty f
LEFT JOIN subjects s ON f.faculty_id = s.faculty_id
LEFT JOIN timetable t ON s.subject_code = t.subject_code
GROUP BY f.faculty_id, f.name, f.department;

-- View 3: Department-wise shortage report
CREATE OR REPLACE VIEW view_department_shortage AS
SELECT 
    s.department,
    sub.subject_name,
    COUNT(CASE WHEN v.percentage < 75 THEN 1 END) AS students_with_shortage,
    COUNT(*) AS total_students,
    ROUND(COUNT(CASE WHEN v.percentage < 75 THEN 1 END) * 100.0 / COUNT(*), 2) AS shortage_percentage
FROM view_student_attendance_summary v
JOIN students s ON v.student_id = s.student_id
JOIN subjects sub ON v.subject_code = sub.subject_code
GROUP BY s.department, sub.subject_name;

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

CREATE INDEX idx_attendance_date ON attendance(attendance_date);
CREATE INDEX idx_attendance_student ON attendance(student_id);
CREATE INDEX idx_attendance_subject ON attendance(subject_code);
CREATE INDEX idx_leave_status ON leave_requests(status);
CREATE INDEX idx_student_department ON students(department);

-- =============================================
-- STORED PROCEDURES
-- =============================================

DELIMITER //

CREATE PROCEDURE sp_mark_bulk_attendance(
    IN p_subject_code VARCHAR(10),
    IN p_attendance_date DATE,
    IN p_period INT,
    IN p_faculty_id INT
)
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_student_id INT;
    DECLARE cur CURSOR FOR SELECT student_id FROM students WHERE status = 'active';
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    OPEN cur;
    read_loop: LOOP
        FETCH cur INTO v_student_id;
        IF done THEN
            LEAVE read_loop;
        END IF;
        
        INSERT INTO attendance (student_id, subject_code, attendance_date, period, status, marked_by)
        VALUES (v_student_id, p_subject_code, p_attendance_date, p_period, 'present', p_faculty_id)
        ON DUPLICATE KEY UPDATE status = 'present', marked_by = p_faculty_id;
    END LOOP;
    CLOSE cur;
END //

DELIMITER ;

-- =============================================
-- TRIGGERS (Optional - for automation)
-- =============================================

DELIMITER //

CREATE TRIGGER trg_leave_approval_update_attendance
AFTER UPDATE ON leave_requests
FOR EACH ROW
BEGIN
    IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
        INSERT INTO attendance (student_id, subject_code, attendance_date, period, status, marked_by)
        VALUES (NEW.student_id, NEW.subject_code, NEW.leave_date, 1, 'present', NEW.approved_by)
        ON DUPLICATE KEY UPDATE status = 'present';
    END IF;
END //

DELIMITER ;

SELECT 'Database setup complete!' AS message;