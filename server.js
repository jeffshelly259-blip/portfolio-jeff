const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve your frontend files from a 'public' folder

// ──────────────────────────────────────────────
// MySQL connection using Railway environment vars
// ──────────────────────────────────────────────
const dbConfig = {
    host: process.env.MYSQLHOST,
    port: process.env.MYSQLPORT || 3306,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD,
    database: process.env.MYSQLDATABASE,
    ssl: { rejectUnauthorized: false } // Railway requires SSL
};

let db;

async function initDB() {
    try {
        db = await mysql.createPool(dbConfig);

        // Create the messages table if it doesn't exist
        await db.execute(`
            CREATE TABLE IF NOT EXISTS messages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) NOT NULL,
                message TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Connected to MySQL & table ready');
    } catch (err) {
        console.error('❌ DB init error:', err.message);
        process.exit(1);
    }
}

// ──────────────────────────────────────────────
// POST /api/contact  – save a new message
// ──────────────────────────────────────────────
app.post('/api/contact', async (req, res) => {
    const { name, email, message } = req.body;

    // Basic validation
    if (!name || !email || !message) {
        return res.status(400).json({ success: false, error: 'All fields are required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ success: false, error: 'Invalid email address.' });
    }

    try {
        await db.execute(
            'INSERT INTO messages (name, email, message) VALUES (?, ?, ?)',
            [name.trim(), email.trim(), message.trim()]
        );
        res.json({ success: true, message: 'Message received! I\'ll get back to you soon.' });
    } catch (err) {
        console.error('DB insert error:', err.message);
        res.status(500).json({ success: false, error: 'Server error. Please try again later.' });
    }
});

// ──────────────────────────────────────────────
// GET /api/messages  – view all messages (optional admin route)
// ──────────────────────────────────────────────
app.get('/api/messages', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM messages ORDER BY created_at DESC');
        res.json({ success: true, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

const PORT = process.env.PORT || 3000;

initDB().then(() => {
    app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
});
