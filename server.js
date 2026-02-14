const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'supersecretkey'; // In production, use environment variable

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Database Setup
const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) {
        console.error('Error opening database', err);
    } else {
        console.log('Connected to SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT,
            role TEXT
        )`, (err) => {
            if (!err) {
                // Create default admin if not exists
                const adminPassword = 'admin123';
                const salt = bcrypt.genSaltSync(10);
                const hash = bcrypt.hashSync(adminPassword, salt);
                db.run('INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)', ['admin', hash, 'admin']);
            }
        });

        db.run(`CREATE TABLE IF NOT EXISTS participants (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            name TEXT,
            college TEXT,
            event TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )`);
    }
});

// Helper function to verify token
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).json({ message: 'No token provided.' });

    jwt.verify(token.split(' ')[1], SECRET_KEY, (err, decoded) => {
        if (err) return res.status(500).json({ message: 'Failed to authenticate token.' });
        req.userId = decoded.id;
        req.userRole = decoded.role;
        next();
    });
};

const verifyAdmin = (req, res, next) => {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ message: 'Require Admin Role!' });
    }
    next();
};

// Routes

// Auth: Register
app.post('/api/auth/register', (req, res) => {
    const { username, password } = req.body;
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);

    db.run('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hash, 'user'], function(err) {
        if (err) return res.status(500).json({ message: 'Error registering user.' });
        res.status(200).json({ message: 'User registered successfully.' });
    });
});

// Auth: Login
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
        if (err) return res.status(500).json({ message: 'Error on server.' });
        if (!user) return res.status(404).json({ message: 'User not found.' });

        const passwordIsValid = bcrypt.compareSync(password, user.password);
        if (!passwordIsValid) return res.status(401).json({ token: null, message: 'Invalid password.' });

        const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: 86400 });
        res.status(200).json({ auth: true, token: token, role: user.role });
    });
});

// Participant: Register Details
app.post('/api/participants', verifyToken, (req, res) => {
    const { name, college, event } = req.body;
    db.run('INSERT INTO participants (user_id, name, college, event) VALUES (?, ?, ?, ?)', [req.userId, name, college, event], function(err) {
        if (err) return res.status(500).json({ message: 'Error adding participant details.' });
        res.status(200).json({ message: 'Participant details added successfully.' });
    });
});

// Participant: Get My Details
app.get('/api/participants/me', verifyToken, (req, res) => {
    db.all('SELECT * FROM participants WHERE user_id = ?', [req.userId], (err, rows) => {
        if (err) return res.status(500).json({ message: 'Error fetching details.' });
        res.status(200).json(rows);
    });
});

// Admin: Get All Participants
app.get('/api/admin/participants', verifyToken, verifyAdmin, (req, res) => {
    db.all('SELECT p.*, u.username FROM participants p JOIN users u ON p.user_id = u.id', [], (err, rows) => {
        if (err) return res.status(500).json({ message: 'Error fetching users.' });
        res.status(200).json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
