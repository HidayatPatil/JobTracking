const express = require('express');
const router = express.Router();
const db = require('../db/db');

// GET /listings - View all job listings
router.get('/', async (req, res, next) => {
    try {
        const result = await db.query(
            'SELECT * FROM job_listings ORDER BY date_posted DESC'
        );
        res.render('listings', {
            title: 'Job Listings',
            listings: result.rows
        });
    } catch (err) {
        next(err);
    }
});

// POST /listings/refresh - Fetch new listings from JSearch API
router.post('/refresh', async (req, res, next) => {
    try {
        const response = await fetch('https://jsearch.p.rapidapi.com/search?query=designer+jobs+in+Canada&num_pages=3', {
            method: 'GET',
            headers: {
                'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
                'X-RapidAPI-Key': process.env.JSEARCH_API_KEY
            }
        });

        const data = await response.json();

        if (data.data && Array.isArray(data.data)) {
            // Filter for designer positions
            const designerTitles = [
                'Product Designer',
                'UX Designer',
                'UI Designer',
                'Web Designer',
                'Graphic Designer',
                'Visual Designer',
                'Interaction Designer'
            ];

            const filteredJobs = data.data.filter(job => {
                const title = job.job_title || '';
                return designerTitles.some(designerTitle =>
                    title.toLowerCase().includes(designerTitle.toLowerCase())
                );
            });

            // Upsert each job into the database
            for (const job of filteredJobs) {
                const jobId = job.job_id;
                const title = job.job_title || '';
                const company = job.employer_name || 'Unknown';
                const location = `${job.job_city || ''}, ${job.job_country || ''}`.trim();
                const description = (job.job_description || '').substring(0, 500);
                const source = job.job_publisher || '';
                const url = job.job_apply_link || '';
                const datePosted = job.job_posted_at_datetime_utc || null;

                await db.query(
                    `INSERT INTO job_listings (job_id, title, company, location, description, source, url, date_posted)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                     ON CONFLICT (job_id)
                     DO UPDATE SET
                        title = EXCLUDED.title,
                        company = EXCLUDED.company,
                        location = EXCLUDED.location,
                        description = EXCLUDED.description,
                        source = EXCLUDED.source,
                        url = EXCLUDED.url,
                        date_posted = EXCLUDED.date_posted`,
                    [jobId, title, company, location, description, source, url, datePosted]
                );
            }
        }

        res.redirect('/listings');
    } catch (err) {
        console.error('LISTINGS ERROR:', err.message);
        console.error('FULL ERROR:', err);
        res.send(`Error: ${err.message}`);
    }
});

// POST /listings/add-to-applications - Add a listing to applications
router.post('/add-to-applications', async (req, res, next) => {
    try {
        const { company, role, description, source, link } = req.body;
        const today = new Date().toISOString().split('T')[0];

        await db.query(
            'INSERT INTO applications (company, role, description, source, link, date_applied, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
            [company, role, description, source, link, today, 'Applied']
        );

        res.redirect('/');
    } catch (err) {
        next(err);
    }
});

module.exports = router;
