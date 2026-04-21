const express = require('express');
const db = require('../db');
const router = express.Router();

// GET all leave requests
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT l.*, s.name as student_name, s.department, sub.subject_name
            FROM leave_requests l
            JOIN students s ON l.student_id = s.student_id
            JOIN subjects sub ON l.subject_code = sub.subject_code
            ORDER BY l.applied_on DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET pending leave requests
router.get('/pending', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT l.*, s.name as student_name, s.email, sub.subject_name
            FROM leave_requests l
            JOIN students s ON l.student_id = s.student_id
            JOIN subjects sub ON l.subject_code = sub.subject_code
            WHERE l.status = 'pending'
            ORDER BY l.applied_on ASC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET leave requests by student
router.get('/student/:student_id', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT l.*, sub.subject_name
            FROM leave_requests l
            JOIN subjects sub ON l.subject_code = sub.subject_code
            WHERE l.student_id = ?
            ORDER BY l.applied_on DESC
        `, [req.params.student_id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST submit leave request
router.post('/', async (req, res) => {
    const { student_id, subject_code, leave_date, reason } = req.body;
    
    if (!student_id || !subject_code || !leave_date) {
        return res.status(400).json({ error: 'Student ID, Subject, and Date are required' });
    }
    
    try {
        const [result] = await db.query(
            'INSERT INTO leave_requests (student_id, subject_code, leave_date, reason) VALUES (?, ?, ?, ?)',
            [student_id, subject_code, leave_date, reason || 'No reason provided']
        );
        res.json({ message: 'Leave request submitted successfully', request_id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT approve/reject leave request
router.put('/:id', async (req, res) => {
    const { status, approved_by } = req.body;
    
    if (!status || !['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Valid status (approved/rejected) is required' });
    }
    
    try {
        await db.query(
            'UPDATE leave_requests SET status=?, approved_by=?, approved_on=NOW() WHERE request_id=?',
            [status, approved_by || 201, req.params.id]
        );
        res.json({ message: `Leave request ${status} successfully` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE leave request
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM leave_requests WHERE request_id=?', [req.params.id]);
        res.json({ message: 'Leave request deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;