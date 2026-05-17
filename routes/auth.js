// Authentication routes
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'myproject_secret';
const JWT_EXPIRES_SECONDS = 2 * 60 * 60;
const COOKIE_OPTIONS = {
    httpOnly: true,
    sameSite: 'strict',
    maxAge: JWT_EXPIRES_SECONDS * 1000,
    secure: process.env.NODE_ENV === 'production'
};

// Login route
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const [rows] = await pool.query('SELECT id, username, email, password FROM users WHERE email = ?', [email]);
        const user = rows[0];

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, email: user.email }, 
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_SECONDS }
        );

        res.cookie('token', token, COOKIE_OPTIONS);
        return res.json({ success: true, user: { id: user.id, username: user.username, email: user.email } });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ message: 'Login failed' });
    }
});

// Current authenticated user
router.get('/me', (req, res) => {
    const rawToken = req.cookies?.token || req.headers.authorization;
    let token = rawToken;

    if (typeof rawToken === 'string' && rawToken.startsWith('Bearer ')) {
        token = rawToken.slice(7);
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authenticated' });
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        return res.json({ success: true, user: payload });
    } catch (error) {
        return res.status(401).json({ message: 'Not authenticated' });
    }
});

// Register route
router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Username, email, and password are required' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, hashedPassword]);
        return res.json({ success: true });
    } catch (error) {
        console.error('Register error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Email or username already exists' });
        }
        return res.status(500).json({ message: 'Registration failed' });
    }
});

// Logout route
router.post('/logout', (req, res) => {
    res.clearCookie('token', COOKIE_OPTIONS);
    return res.json({ success: true });
});

module.exports = router;
