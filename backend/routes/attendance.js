const express = require('express');
const db = require('../db');
const router = express.Router();

// GET all attendance records
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT a.*, s.name as student_name, sub.subject_name 
            FROM attendance a
            JOIN students s ON a.student_id = s.student_id
            JOIN subjects sub ON a.subject_code = sub.subject_code
            ORDER BY a.attendance_date DESC, a.period
            LIMIT 100
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST mark single attendance
router.post('/', async (req, res) => {
    const { student_id, subject_code, attendance_date, period, status, marked_by } = req.body;
    
    if (!student_id || !subject_code || !attendance_date || !period) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    try {
        await db.query(
            `INSERT INTO attendance (student_id, subject_code, attendance_date, period, status, marked_by) 
             VALUES (?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE status = ?, marked_by = ?`,
            [student_id, subject_code, attendance_date, period, status || 'absent', marked_by || 201, 
             status || 'absent', marked_by || 201]
        );
        res.json({ message: 'Attendance marked successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST bulk attendance for a subject
router.post('/bulk', async (req, res) => {
    const { subject_code, attendance_date, period, marked_by, student_statuses } = req.body;
    
    if (!subject_code || !attendance_date || !student_statuses) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        
        for (const item of student_statuses) {
            await connection.query(
                `INSERT INTO attendance (student_id, subject_code, attendance_date, period, status, marked_by) 
                 VALUES (?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE status = ?, marked_by = ?`,
                [item.student_id, subject_code, attendance_date, period, item.status, marked_by,
                 item.status, marked_by]
            );
        }
        
        await connection.commit();
        res.json({ message: 'Bulk attendance marked successfully', count: student_statuses.length });
    } catch (err) {
        await connection.rollback();
        res.status(500).json({ error: err.message });
    } finally {
        connection.release();
    }
});

// GET attendance percentage for a student
router.get('/percentage/:student_id', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                s.name,
                s.student_id,
                sub.subject_code,
                sub.subject_name,
                COUNT(DISTINCT a.attendance_date) AS total_classes,
                SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present_days,
                ROUND(SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS percentage
            FROM attendance a
            JOIN students s ON a.student_id = s.student_id
            JOIN subjects sub ON a.subject_code = sub.subject_code
            WHERE a.student_id = ?
            GROUP BY a.subject_code
            ORDER BY percentage DESC
        `, [req.params.student_id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET shortage list (students with <75% attendance)
router.get('/shortage', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                s.student_id,
                s.name,
                s.department,
                sub.subject_code,
                sub.subject_name,
                ROUND(SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS percentage,
                COUNT(*) AS total_classes,
                SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS attended
            FROM attendance a
            JOIN students s ON a.student_id = s.student_id
            JOIN subjects sub ON a.subject_code = sub.subject_code
            GROUP BY a.student_id, a.subject_code
            HAVING percentage < 75
            ORDER BY percentage ASC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET subject-wise attendance analytics
router.get('/analytics/subject/:subject_code', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                s.student_id,
                s.name,
                ROUND(SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS percentage,
                COUNT(*) AS total_classes,
                SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS attended,
                SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent,
                SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) AS late_days
            FROM attendance a
            JOIN students s ON a.student_id = s.student_id
            WHERE a.subject_code = ?
            GROUP BY a.student_id
            ORDER BY percentage DESC
        `, [req.params.subject_code]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT update attendance status
router.put('/:id', async (req, res) => {
    const { status } = req.body;
    try {
        await db.query('UPDATE attendance SET status=? WHERE attendance_id=?', [status, req.params.id]);
        res.json({ message: 'Attendance updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE attendance record
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM attendance WHERE attendance_id=?', [req.params.id]);
        res.json({ message: 'Attendance record deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET attendance with date filter
router.get('/filter/date', async (req, res) => {
    const { start_date, end_date, subject_code, student_id } = req.query;
    try {
        let query = `
            SELECT a.*, s.name as student_name, sub.subject_name 
            FROM attendance a
            JOIN students s ON a.student_id = s.student_id
            JOIN subjects sub ON a.subject_code = sub.subject_code
            WHERE 1=1
        `;
        const params = [];
        
        if (start_date && end_date) {
            query += ` AND a.attendance_date BETWEEN ? AND ?`;
            params.push(start_date, end_date);
        }
        if (subject_code) {
            query += ` AND a.subject_code = ?`;
            params.push(subject_code);
        }
        if (student_id) {
            query += ` AND a.student_id = ?`;
            params.push(student_id);
        }
        
        query += ` ORDER BY a.attendance_date DESC, a.period`;
        
        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;