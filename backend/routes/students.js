// students.js route
const express = require('express');
const db = require('../db');
const router = express.Router();

// GET all active students
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM students WHERE status = "active" ORDER BY student_id'
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET student by ID with attendance summary
router.get('/:id', async (req, res) => {
    try {
        const [student] = await db.query(
            'SELECT * FROM students WHERE student_id = ?',
            [req.params.id]
        );
        if (student.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        
        const [attendance] = await db.query(`
            SELECT * FROM view_student_attendance_summary 
            WHERE student_id = ?
        `, [req.params.id]);
        
        res.json({ ...student[0], attendanceSummary: attendance });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST add new student
router.post('/', async (req, res) => {
    const { student_id, name, email, department, semester } = req.body;
    
    if (!student_id || !name || !email || !department || !semester) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    
    try {
        await db.query(
            'INSERT INTO students (student_id, name, email, department, semester) VALUES (?, ?, ?, ?, ?)',
            [student_id, name, email, department, semester]
        );
        res.json({ message: 'Student added successfully', student_id });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            res.status(409).json({ error: 'Student ID or Email already exists' });
        } else {
            res.status(500).json({ error: err.message });
        }
    }
});

// PUT update student
router.put('/:id', async (req, res) => {
    const { name, email, department, semester } = req.body;
    try {
        await db.query(
            'UPDATE students SET name=?, email=?, department=?, semester=? WHERE student_id=?',
            [name, email, department, semester, req.params.id]
        );
        res.json({ message: 'Student updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE soft delete student
router.delete('/:id', async (req, res) => {
    try {
        await db.query('UPDATE students SET status="inactive" WHERE student_id=?', [req.params.id]);
        res.json({ message: 'Student deactivated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET search students by name
router.get('/search/:query', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM students WHERE name LIKE ? AND status="active"',
            [`%${req.params.query}%`]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET filter by department
router.get('/filter/department/:dept', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM students WHERE department = ? AND status="active"',
            [req.params.dept]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;