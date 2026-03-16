require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
const applicationRoutes = require('./routes/applications');
const listingsRoutes = require('./routes/listings');
app.use('/', applicationRoutes);
app.use('/listings', listingsRoutes);

// 404 Error handler
app.use((req, res) => {
    res.status(404).render('layout', {
        title: '404 - Not Found',
        body: `
            <div style="text-align: center; padding: 60px 20px;">
                <h1 style="font-size: 72px; margin: 0; color: #1d1d1f;">404</h1>
                <p style="font-size: 21px; color: #86868b; margin: 20px 0;">Page not found</p>
                <a href="/" style="color: #0071e3; text-decoration: none;">Go back home</a>
            </div>
        `
    });
});

// General error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).render('layout', {
        title: 'Error',
        body: `
            <div style="text-align: center; padding: 60px 20px;">
                <h1 style="font-size: 48px; margin: 0; color: #1d1d1f;">Something went wrong</h1>
                <p style="font-size: 17px; color: #86868b; margin: 20px 0;">${err.message || 'An unexpected error occurred'}</p>
                <a href="/" style="color: #0071e3; text-decoration: none;">Go back home</a>
            </div>
        `
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`);
});
