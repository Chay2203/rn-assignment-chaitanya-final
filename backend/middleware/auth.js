const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Simple in-memory cache for user data (clears every 5 minutes)
const userCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const clearExpiredCache = () => {
    const now = Date.now();
    for (const [key, value] of userCache.entries()) {
        if (now - value.timestamp > CACHE_TTL) {
            userCache.delete(key);
        }
    }
};

// Clear expired cache entries every minute
setInterval(clearExpiredCache, 60 * 1000);

const auth = async (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const token = authHeader.slice(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check cache first
        const cachedUser = userCache.get(decoded.userId);
        if (cachedUser && Date.now() - cachedUser.timestamp < CACHE_TTL) {
            req.user = cachedUser.data;
            req.userId = decoded.userId;
            return next();
        }

        // Fetch from database if not cached
        const user = await User.findById(decoded.userId).select('-password').lean();
        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }

        // Cache the user data
        userCache.set(decoded.userId, {
            data: user,
            timestamp: Date.now()
        });

        req.user = user;
        req.userId = decoded.userId;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expired' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Invalid token' });
        }
        res.status(500).json({ message: 'Authentication error' });
    }
};

// Function to invalidate cache for a user (call after profile updates)
const invalidateUserCache = (userId) => {
    userCache.delete(userId);
};

module.exports = auth;
module.exports.invalidateUserCache = invalidateUserCache;
