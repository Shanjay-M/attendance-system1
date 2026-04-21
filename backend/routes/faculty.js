// faculty.js route
const express = require('express');
const db = require('../db');
const router = express.Router();

// GET all faculty
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM faculty ORDER BY name');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET faculty with workload
router.get('/workload', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM view_faculty_workload');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET single faculty
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM faculty WHERE faculty_id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Faculty not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST add faculty
router.post('/', async (req, res) => {
    const { faculty_id, name, email, department } = req.body;
    try {
        await db.query(
            'INSERT INTO faculty VALUES (?, ?, ?, ?, NOW())',
            [faculty_id, name, email, department]
        );
        res.json({ message: 'Faculty added successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT update faculty
router.put('/:id', async (req, res) => {
    const { name, email, department } = req.body;
    try {
        await db.query(
            'UPDATE faculty SET name=?, email=?, department=? WHERE faculty_id=?',
            [name, email, department, req.params.id]
        );
        res.json({ message: 'Faculty updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE faculty
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM faculty WHERE faculty_id=?', [req.params.id]);
        res.json({ message: 'Faculty deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;