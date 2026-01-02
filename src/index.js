const express = require('express');
const path = require('path');
const fs = require('fs');
const { getInstaLists } = require('./scraper');

const app = express();
const PORT = 3000;

// Serve your HTML files
app.use(express.static(path.join(__dirname, '../public')));

// Simple, safe listing of the `public/` directory at /files
app.get('/files', (req, res) => {
    const publicDir = path.join(__dirname, '../public');
    fs.readdir(publicDir, { withFileTypes: true }, (err, items) => {
        if (err) return res.status(500).send('Unable to read public directory');
        items.sort((a, b) => {
            if (a.isDirectory() && !b.isDirectory()) return -1;
            if (!a.isDirectory() && b.isDirectory()) return 1;
            return a.name.localeCompare(b.name);
        });
        const rows = items.map(item => {
            const name = item.name;
            const href = encodeURIComponent(name);
            return `<li class="${item.isDirectory() ? 'dir' : 'file'}"><a href="/${href}">${name}${item.isDirectory() ? '/' : ''}</a></li>`;
        }).join('');
        res.send(`<!doctype html><html><head><meta charset="utf-8"><title>Public Files</title><link rel="stylesheet" href="/theme.css"><style>body{padding:20px}</style></head><body><div class="container"><h2>Public Folder</h2><p class="small">Contents of <code>/public</code></p><ul>${rows}</ul><p><a href="/">Back</a></p></div></body></html>`);
    });
});

app.get('/api/scrape', async (req, res) => {
    try {
        console.log("📥 Received scan request...");
        // Change 'tysowxvyy' to your target username
        const data = await getInstaLists('tysowxvyy');
        res.json(data);
    } catch (err) {
        console.error("❌ API Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// Health check endpoint for simple server availability checks
app.get('/api/health', (req, res) => {
    res.json({ ok: true, uptime: process.uptime(), time: new Date().toISOString() });
});

// If an API route wasn't found, return JSON 404
app.use('/api', (req, res) => {
    res.status(404).json({ error: `Endpoint not found: ${req.method} ${req.path}` });
});

// Global error handler for API routes — respond with JSON so the frontend can parse errors reliably
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err && err.stack ? err.stack : err);
    if (req.path && req.path.startsWith('/api')) {
        return res.status(500).json({ error: err.message || 'Internal Server Error' });
    }
    next(err);
});

// THIS PART KEEPS THE SERVER RUNNING
app.listen(PORT, () => {
    console.log(`-----------------------------------------`);
    console.log(`✅ SERVER LIVE: http://localhost:3000`);
    console.log(`🚀 Open your browser and click 'Scan'`);
    console.log(`-----------------------------------------`);
}).on('error', (err) => {
    console.error("❌ SERVER FAILED TO START:", err.message);
});