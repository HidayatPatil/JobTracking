const express = require('express');
const router = express.Router();
const db = require('../db/db');

// GET /listings - View all job listings
router.get('/', async (req, res, next) => {
    try {
        const result = await db.query(
            'SELECT * FROM job_listings ORDER BY fetched_at DESC'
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
        const queries = [
            'UX Designer Canada',
            'UI Designer Canada',
            'Product Designer Canada',
            'Web Designer Canada',
            'Graphic Designer Canada',
            'Visual Designer Canada',
            'Interaction Designer Canada'
        ];

        const designerTitles = [
            'product designer',
            'ux designer',
            'ui designer',
            'web designer',
            'graphic designer',
            'visual designer',
            'interaction designer'
        ];

        // Fetch all queries in parallel
        const fetchPromises = queries.map(query =>
            fetch(`https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(query)}&num_pages=3&date_posted=3days`, {
                method: 'GET',
                headers: {
                    'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
                    'X-RapidAPI-Key': process.env.JSEARCH_API_KEY
                }
            }).then(res => res.json()).catch(err => {
                console.error(`Failed query "${query}":`, err.message);
                return { data: [] };
            })
        );

        const results = await Promise.all(fetchPromises);

        // Combine all results
        const allJobs = results.flatMap(r => r.data || []);

        // Deduplicate by job_id
        const seen = new Set();
        const uniqueJobs = allJobs.filter(job => {
            if (!job.job_id || seen.has(job.job_id)) return false;
            seen.add(job.job_id);
            return true;
        });

        // Filter for designer titles
        const filteredJobs = uniqueJobs.filter(job => {
            const title = (job.job_title || '').toLowerCase();
            return designerTitles.some(t => title.includes(t));
        });

        console.log(`Fetched ${allJobs.length} total, ${uniqueJobs.length} unique, ${filteredJobs.length} after filter`);

        // Upsert each job
        for (const job of filteredJobs) {
            const jobId = job.job_id;
            const title = job.job_title || '';
            const company = job.employer_name || 'Unknown';
            const city = job.job_city || '';
            const country = job.job_country || '';
            const location = [city, country].filter(Boolean).join(', ');
            const description = (job.job_description || '').substring(0, 500);
            const source = job.job_publisher || '';
            const url = job.job_apply_link || job.job_google_link || '';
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
                    date_posted = EXCLUDED.date_posted,
                    fetched_at = CURRENT_TIMESTAMP`,
                [jobId, title, company, location, description, source, url, datePosted]
            );
        }

        res.redirect('/listings');
    } catch (err) {
        console.error('LISTINGS REFRESH ERROR:', err.message);
        next(err);
    }
});

// POST /listings/add-to-applications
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