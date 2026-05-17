const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'myproject_secret';

// Authentication middleware
const authMiddleware = (req, res, next) => {
    const rawToken = req.cookies?.token || req.headers.authorization;
    let token = rawToken;

    if (typeof rawToken === 'string' && rawToken.startsWith('Bearer ')) {
        token = rawToken.slice(7);
    }

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

module.exports = authMiddleware;
