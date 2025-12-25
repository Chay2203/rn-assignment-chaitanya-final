const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { invalidateUserCache } = require('../middleware/auth');
const router = express.Router();

// Validation middleware
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }
    next();
};

// Register
router.post('/register',
    [
        body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
        body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
        body('password').isLength({ min: 6, max: 100 }).withMessage('Password must be 6-100 characters')
    ],
    validate,
    async (req, res) => {
        try {
            const { name, email, password } = req.body;

            const existingUser = await User.findOne({ email }).lean();
            if (existingUser) {
                return res.status(400).json({ message: 'Email already registered' });
            }

            const user = new User({
                name: name.trim(),
                email,
                password
            });
            await user.save();

            const token = jwt.sign(
                { userId: user._id },
                process.env.JWT_SECRET,
                { expiresIn: '30d' }
            );

            res.status(201).json({
                message: 'Registration successful',
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    currency: user.currency
                }
            });
        } catch (error) {
            console.error('Register error:', error);
            res.status(500).json({ message: 'Registration failed' });
        }
    }
);

// Login
router.post('/login',
    [
        body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
        body('password').notEmpty().withMessage('Password is required')
    ],
    validate,
    async (req, res) => {
        try {
            const { email, password } = req.body;

            const user = await User.findOne({ email });
            if (!user) {
                return res.status(400).json({ message: 'Invalid credentials' });
            }

            const isMatch = await user.comparePassword(password);
            if (!isMatch) {
                return res.status(400).json({ message: 'Invalid credentials' });
            }

            const token = jwt.sign(
                { userId: user._id },
                process.env.JWT_SECRET,
                { expiresIn: '30d' }
            );

            res.json({
                message: 'Login successful',
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    currency: user.currency
                }
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ message: 'Login failed' });
        }
    }
);

// Get current user
router.get('/me', auth, (req, res) => {
    res.json({ user: req.user });
});

// Update profile
router.put('/profile',
    auth,
    [
        body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
        body('currency').optional().isLength({ min: 3, max: 3 }).withMessage('Currency must be 3 characters')
    ],
    validate,
    async (req, res) => {
        try {
            const { name, currency } = req.body;

            const updateData = {};
            if (name) updateData.name = name.trim();
            if (currency) updateData.currency = currency.toUpperCase();

            const user = await User.findByIdAndUpdate(
                req.userId,
                updateData,
                { new: true, runValidators: true }
            ).select('-password').lean();

            // Invalidate cache after update
            invalidateUserCache(req.userId);

            res.json({ message: 'Profile updated', user });
        } catch (error) {
            console.error('Update profile error:', error);
            res.status(500).json({ message: 'Failed to update profile' });
        }
    }
);

// Change password
router.put('/change-password',
    auth,
    [
        body('currentPassword').notEmpty().withMessage('Current password is required'),
        body('newPassword').isLength({ min: 6, max: 100 }).withMessage('New password must be 6-100 characters')
    ],
    validate,
    async (req, res) => {
        try {
            const { currentPassword, newPassword } = req.body;

            const user = await User.findById(req.userId);
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            const isMatch = await user.comparePassword(currentPassword);
            if (!isMatch) {
                return res.status(400).json({ message: 'Current password is incorrect' });
            }

            user.password = newPassword;
            await user.save();

            res.json({ message: 'Password changed successfully' });
        } catch (error) {
            console.error('Change password error:', error);
            res.status(500).json({ message: 'Failed to change password' });
        }
    }
);

module.exports = router;
