// subjects.js route
const express = require('express');
const db = require('../db');
const router = express.Router();

// GET all subjects with faculty info
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT s.*, f.name as faculty_name, f.department as faculty_dept
            FROM subjects s 
            LEFT JOIN faculty f ON s.faculty_id = f.faculty_id
            ORDER BY s.subject_code
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET subjects by semester
router.get('/semester/:sem', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT s.*, f.name as faculty_name
            FROM subjects s 
            JOIN faculty f ON s.faculty_id = f.faculty_id
            WHERE s.semester = ?
        `, [req.params.sem]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET single subject
router.get('/:code', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT s.*, f.name as faculty_name 
            FROM subjects s 
            JOIN faculty f ON s.faculty_id = f.faculty_id 
            WHERE s.subject_code = ?
        `, [req.params.code]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Subject not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST add subject
router.post('/', async (req, res) => {
    const { subject_code, subject_name, faculty_id, semester, credits } = req.body;
    try {
        await db.query(
            'INSERT INTO subjects VALUES (?, ?, ?, ?, ?)',
            [subject_code, subject_name, faculty_id, semester, credits || 3]
        );
        res.json({ message: 'Subject added successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT update subject
router.put('/:code', async (req, res) => {
    const { subject_name, faculty_id, semester, credits } = req.body;
    try {
        await db.query(
            'UPDATE subjects SET subject_name=?, faculty_id=?, semester=?, credits=? WHERE subject_code=?',
            [subject_name, faculty_id, semester, credits, req.params.code]
        );
        res.json({ message: 'Subject updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE subject
router.delete('/:code', async (req, res) => {
    try {
        await db.query('DELETE FROM subjects WHERE subject_code=?', [req.params.code]);
        res.json({ message: 'Subject deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;