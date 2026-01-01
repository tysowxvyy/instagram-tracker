const express = require('express');
const path = require('path');
const { getInstaLists } = require('./scraper');

const app = express();
const PORT = 3000;

// Serve your HTML files
app.use(express.static(path.join(__dirname, '../public')));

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

// THIS PART KEEPS THE SERVER RUNNING
app.listen(PORT, () => {
    console.log(`-----------------------------------------`);
    console.log(`✅ SERVER LIVE: http://localhost:3000`);
    console.log(`🚀 Open your browser and click 'Scan'`);
    console.log(`-----------------------------------------`);
}).on('error', (err) => {
    console.error("❌ SERVER FAILED TO START:", err.message);
});