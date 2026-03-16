const express = require('express');
const router = express.Router();
const db = require('../db/db');

// GET / - Dashboard: list all applications
router.get('/', async (req, res, next) => {
    try {
        const result = await db.query(
            'SELECT * FROM applications ORDER BY date_applied DESC'
        );
        res.render('index', {
            title: 'Job Application Tracker',
            applications: result.rows
        });
    } catch (err) {
        next(err);
    }
});

// GET /applications/new - Form to add a new application
router.get('/applications/new', (req, res) => {
    res.render('new', { title: 'Add New Application' });
});

// POST /applications - Submit new application
router.post('/applications', async (req, res, next) => {
    try {
        const { company, role, description, source, link, date_applied, status } = req.body;

        await db.query(
            'INSERT INTO applications (company, role, description, source, link, date_applied, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
            [company, role, description, source, link, date_applied, status]
        );

        res.redirect('/');
    } catch (err) {
        next(err);
    }
});

// GET /applications/:id - View single application + its notes
router.get('/applications/:id', async (req, res, next) => {
    try {
        const appId = req.params.id;

        // Get application details
        const appResult = await db.query(
            'SELECT * FROM applications WHERE id = $1',
            [appId]
        );

        if (appResult.rows.length === 0) {
            return res.status(404).send('Application not found');
        }

        // Get notes for this application
        const notesResult = await db.query(
            'SELECT * FROM notes WHERE application_id = $1 ORDER BY created_at DESC',
            [appId]
        );

        res.render('show', {
            title: 'Application Details',
            application: appResult.rows[0],
            notes: notesResult.rows
        });
    } catch (err) {
        next(err);
    }
});

// GET /applications/:id/edit - Edit application form
router.get('/applications/:id/edit', async (req, res, next) => {
    try {
        const appId = req.params.id;

        const result = await db.query(
            'SELECT * FROM applications WHERE id = $1',
            [appId]
        );

        if (result.rows.length === 0) {
            return res.status(404).send('Application not found');
        }

        res.render('edit', {
            title: 'Edit Application',
            application: result.rows[0]
        });
    } catch (err) {
        next(err);
    }
});

// POST /applications/:id/update - Save edits
router.post('/applications/:id/update', async (req, res, next) => {
    try {
        const appId = req.params.id;
        const { company, role, description, source, link, date_applied, status } = req.body;

        await db.query(
            'UPDATE applications SET company = $1, role = $2, description = $3, source = $4, link = $5, date_applied = $6, status = $7 WHERE id = $8',
            [company, role, description, source, link, date_applied, status, appId]
        );

        res.redirect(`/applications/${appId}`);
    } catch (err) {
        next(err);
    }
});

// POST /applications/:id/delete - Delete application
router.post('/applications/:id/delete', async (req, res, next) => {
    try {
        const appId = req.params.id;

        await db.query('DELETE FROM applications WHERE id = $1', [appId]);

        res.redirect('/');
    } catch (err) {
        next(err);
    }
});

// POST /applications/:id/status - Quick status update
router.post('/applications/:id/status', async (req, res, next) => {
    try {
        const appId = req.params.id;
        const { status } = req.body;

        await db.query(
            'UPDATE applications SET status = $1 WHERE id = $2',
            [status, appId]
        );

        res.redirect(`/applications/${appId}`);
    } catch (err) {
        next(err);
    }
});

// POST /applications/:id/notes - Add a note to an application
router.post('/applications/:id/notes', async (req, res, next) => {
    try {
        const appId = req.params.id;
        const { content } = req.body;

        if (!content || content.trim() === '') {
            return res.redirect(`/applications/${appId}`);
        }

        await db.query(
            'INSERT INTO notes (application_id, content) VALUES ($1, $2)',
            [appId, content]
        );

        res.redirect(`/applications/${appId}`);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
