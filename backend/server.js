const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const db = require('./db');

// Route imports
const studentRoutes = require('./routes/students');
const facultyRoutes = require('./routes/faculty');
const subjectRoutes = require('./routes/subjects');
const attendanceRoutes = require('./routes/attendance');
const leaveRoutes = require('./routes/leave');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Attendance system backend is running', timestamp: new Date() });
});

// Routes
app.use('/api/students', studentRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leave', leaveRoutes);

// Dashboard stats endpoint
app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const [students] = await db.query('SELECT COUNT(*) as count FROM students WHERE status = "active"');
        const [faculty] = await db.query('SELECT COUNT(*) as count FROM faculty');
        const [subjects] = await db.query('SELECT COUNT(*) as count FROM subjects');
        const [todayAttendance] = await db.query(
            'SELECT COUNT(*) as count FROM attendance WHERE attendance_date = CURDATE()'
        );
        const [shortage] = await db.query(`
            SELECT COUNT(DISTINCT student_id) as count FROM view_student_attendance_summary 
            WHERE percentage < 75
        `);
        
        res.json({
            totalStudents: students[0].count,
            totalFaculty: faculty[0].count,
            totalSubjects: subjects[0].count,
            todayAttendance: todayAttendance[0].count,
            shortageStudents: shortage[0].count
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Recent activity endpoint
app.get('/api/dashboard/recent', async (req, res) => {
    try {
        const [recent] = await db.query(`
            SELECT a.*, s.name as student_name, sub.subject_name 
            FROM attendance a
            JOIN students s ON a.student_id = s.student_id
            JOIN subjects sub ON a.subject_code = sub.subject_code
            ORDER BY a.marked_at DESC
            LIMIT 10
        `);
        res.json(recent);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 API endpoints available at /api/`);
});