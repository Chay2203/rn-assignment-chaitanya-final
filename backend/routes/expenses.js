const express = require('express');
const mongoose = require('mongoose');
const { body, query, param, validationResult } = require('express-validator');
const Expense = require('../models/Expense');
const auth = require('../middleware/auth');
const router = express.Router();

// Validation middleware
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }
    next();
};

// Valid categories and payment methods
const VALID_CATEGORIES = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Health', 'Education', 'Other'];
const VALID_PAYMENT_METHODS = ['Cash', 'Credit Card', 'Debit Card', 'UPI', 'Net Banking', 'Wallet'];

// Add expense
router.post('/',
    auth,
    [
        body('amount').isFloat({ min: 0.01, max: 1000000 }).withMessage('Amount must be between 0.01 and 1,000,000'),
        body('category').isIn(VALID_CATEGORIES).withMessage('Invalid category'),
        body('paymentMethod').isIn(VALID_PAYMENT_METHODS).withMessage('Invalid payment method'),
        body('description').optional().trim().isLength({ max: 200 }).withMessage('Description too long')
    ],
    validate,
    async (req, res) => {
        try {
            const { amount, category, paymentMethod, description, date, localId } = req.body;

            const expense = new Expense({
                user: req.userId,
                amount: parseFloat(amount),
                category,
                paymentMethod,
                description: description?.trim() || '',
                date: date ? new Date(date) : new Date(),
                localId
            });

            await expense.save();
            res.status(201).json({ message: 'Expense added', expense });
        } catch (error) {
            console.error('Add expense error:', error);
            res.status(500).json({ message: 'Failed to add expense' });
        }
    }
);

// Get expenses with filters
router.get('/',
    auth,
    [
        query('page').optional().isInt({ min: 1 }).withMessage('Invalid page'),
        query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
        query('category').optional().isIn(VALID_CATEGORIES).withMessage('Invalid category')
    ],
    validate,
    async (req, res) => {
        try {
            const { category, startDate, endDate, page = 1, limit = 20 } = req.query;
            const skip = (parseInt(page) - 1) * parseInt(limit);

            const matchStage = { user: new mongoose.Types.ObjectId(req.userId) };

            if (category) matchStage.category = category;
            if (startDate || endDate) {
                matchStage.date = {};
                if (startDate) matchStage.date.$gte = new Date(startDate);
                if (endDate) matchStage.date.$lte = new Date(endDate);
            }

            // Use aggregation for better performance
            const [result] = await Expense.aggregate([
                { $match: matchStage },
                {
                    $facet: {
                        expenses: [
                            { $sort: { date: -1 } },
                            { $skip: skip },
                            { $limit: parseInt(limit) }
                        ],
                        total: [{ $count: 'count' }]
                    }
                }
            ]);

            const total = result.total[0]?.count || 0;

            res.json({
                expenses: result.expenses,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit)),
                    total
                }
            });
        } catch (error) {
            console.error('Get expenses error:', error);
            res.status(500).json({ message: 'Failed to fetch expenses' });
        }
    }
);

// Get expense by ID
router.get('/:id',
    auth,
    param('id').isMongoId().withMessage('Invalid expense ID'),
    validate,
    async (req, res) => {
        try {
            const expense = await Expense.findOne({
                _id: req.params.id,
                user: req.userId
            }).lean();

            if (!expense) {
                return res.status(404).json({ message: 'Expense not found' });
            }

            res.json({ expense });
        } catch (error) {
            console.error('Get expense error:', error);
            res.status(500).json({ message: 'Failed to fetch expense' });
        }
    }
);

// Update expense
router.put('/:id',
    auth,
    [
        param('id').isMongoId().withMessage('Invalid expense ID'),
        body('amount').optional().isFloat({ min: 0.01, max: 1000000 }).withMessage('Invalid amount'),
        body('category').optional().isIn(VALID_CATEGORIES).withMessage('Invalid category'),
        body('paymentMethod').optional().isIn(VALID_PAYMENT_METHODS).withMessage('Invalid payment method')
    ],
    validate,
    async (req, res) => {
        try {
            const { amount, category, paymentMethod, description, date } = req.body;

            const updateData = {};
            if (amount !== undefined) updateData.amount = parseFloat(amount);
            if (category) updateData.category = category;
            if (paymentMethod) updateData.paymentMethod = paymentMethod;
            if (description !== undefined) updateData.description = description.trim();
            if (date) updateData.date = new Date(date);

            const expense = await Expense.findOneAndUpdate(
                { _id: req.params.id, user: req.userId },
                updateData,
                { new: true, runValidators: true }
            );

            if (!expense) {
                return res.status(404).json({ message: 'Expense not found' });
            }

            res.json({ message: 'Expense updated', expense });
        } catch (error) {
            console.error('Update expense error:', error);
            res.status(500).json({ message: 'Failed to update expense' });
        }
    }
);

// Delete expense
router.delete('/:id',
    auth,
    param('id').isMongoId().withMessage('Invalid expense ID'),
    validate,
    async (req, res) => {
        try {
            const expense = await Expense.findOneAndDelete({
                _id: req.params.id,
                user: req.userId
            });

            if (!expense) {
                return res.status(404).json({ message: 'Expense not found' });
            }

            res.json({ message: 'Expense deleted' });
        } catch (error) {
            console.error('Delete expense error:', error);
            res.status(500).json({ message: 'Failed to delete expense' });
        }
    }
);

// Get daily stats - optimized with aggregation
router.get('/stats/daily', auth, async (req, res) => {
    try {
        const { date } = req.query;
        const targetDate = date ? new Date(date) : new Date();
        const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

        const [result] = await Expense.aggregate([
            {
                $match: {
                    user: new mongoose.Types.ObjectId(req.userId),
                    date: { $gte: startOfDay, $lte: endOfDay }
                }
            },
            {
                $facet: {
                    expenses: [{ $sort: { date: -1 } }],
                    stats: [
                        {
                            $group: {
                                _id: null,
                                total: { $sum: '$amount' },
                                count: { $sum: 1 }
                            }
                        }
                    ]
                }
            }
        ]);

        res.json({
            expenses: result.expenses,
            total: result.stats[0]?.total || 0,
            count: result.stats[0]?.count || 0,
            date: startOfDay
        });
    } catch (error) {
        console.error('Daily stats error:', error);
        res.status(500).json({ message: 'Failed to fetch daily stats' });
    }
});

// Get monthly stats - optimized with aggregation
router.get('/stats/monthly', auth, async (req, res) => {
    try {
        const { month, year } = req.query;
        const targetMonth = month ? parseInt(month) - 1 : new Date().getMonth();
        const targetYear = year ? parseInt(year) : new Date().getFullYear();

        const startOfMonth = new Date(targetYear, targetMonth, 1);
        const endOfMonth = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);

        const [result] = await Expense.aggregate([
            {
                $match: {
                    user: new mongoose.Types.ObjectId(req.userId),
                    date: { $gte: startOfMonth, $lte: endOfMonth }
                }
            },
            {
                $facet: {
                    byCategory: [
                        { $group: { _id: '$category', total: { $sum: '$amount' } } }
                    ],
                    overall: [
                        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
                    ],
                    expenses: [{ $sort: { date: -1 } }]
                }
            }
        ]);

        const byCategory = {};
        result.byCategory.forEach(item => { byCategory[item._id] = item.total; });

        res.json({
            expenses: result.expenses,
            total: result.overall[0]?.total || 0,
            count: result.overall[0]?.count || 0,
            byCategory,
            month: targetMonth + 1,
            year: targetYear
        });
    } catch (error) {
        console.error('Monthly stats error:', error);
        res.status(500).json({ message: 'Failed to fetch monthly stats' });
    }
});

// Get category breakdown - optimized
router.get('/stats/categories', auth, async (req, res) => {
    try {
        const { month, year } = req.query;
        const targetMonth = month ? parseInt(month) - 1 : new Date().getMonth();
        const targetYear = year ? parseInt(year) : new Date().getFullYear();

        const startOfMonth = new Date(targetYear, targetMonth, 1);
        const endOfMonth = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);

        const breakdown = await Expense.aggregate([
            {
                $match: {
                    user: new mongoose.Types.ObjectId(req.userId),
                    date: { $gte: startOfMonth, $lte: endOfMonth }
                }
            },
            {
                $group: {
                    _id: '$category',
                    total: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { total: -1 } }
        ]);

        const total = breakdown.reduce((sum, cat) => sum + cat.total, 0);

        res.json({ breakdown, total, month: targetMonth + 1, year: targetYear });
    } catch (error) {
        console.error('Category breakdown error:', error);
        res.status(500).json({ message: 'Failed to fetch category breakdown' });
    }
});

// Get insights - optimized with single aggregation
router.get('/stats/insights', auth, async (req, res) => {
    try {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

        const currentStart = new Date(currentYear, currentMonth, 1);
        const currentEnd = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999);
        const lastStart = new Date(lastMonthYear, lastMonth, 1);
        const lastEnd = new Date(lastMonthYear, lastMonth + 1, 0, 23, 59, 59, 999);

        const userObjectId = new mongoose.Types.ObjectId(req.userId);

        // Single aggregation for both months
        const [result] = await Expense.aggregate([
            {
                $match: {
                    user: userObjectId,
                    date: { $gte: lastStart, $lte: currentEnd }
                }
            },
            {
                $facet: {
                    currentMonth: [
                        { $match: { date: { $gte: currentStart, $lte: currentEnd } } },
                        { $group: { _id: '$category', total: { $sum: '$amount' } } }
                    ],
                    lastMonth: [
                        { $match: { date: { $gte: lastStart, $lte: lastEnd } } },
                        { $group: { _id: '$category', total: { $sum: '$amount' } } }
                    ]
                }
            }
        ]);

        const lastMonthMap = {};
        result.lastMonth.forEach(item => { lastMonthMap[item._id] = item.total; });

        const insights = [];
        let currentTotal = 0;
        let lastTotal = 0;

        result.currentMonth.forEach(item => {
            currentTotal += item.total;
            const lastAmount = lastMonthMap[item._id] || 0;
            lastTotal += lastAmount;

            if (lastAmount > 0) {
                const change = ((item.total - lastAmount) / lastAmount) * 100;
                if (Math.abs(change) >= 10) {
                    insights.push({
                        category: item._id,
                        currentAmount: item.total,
                        lastAmount,
                        changePercent: Math.round(change),
                        message: change > 0
                            ? `You spent ${Math.round(change)}% more on ${item._id} this month`
                            : `You spent ${Math.abs(Math.round(change))}% less on ${item._id} this month`
                    });
                }
            }
        });

        // Sort insights by absolute change
        insights.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));

        const overallChange = lastTotal > 0 ? ((currentTotal - lastTotal) / lastTotal) * 100 : 0;

        res.json({
            insights: insights.slice(0, 5), // Return top 5 insights
            currentMonthTotal: currentTotal,
            lastMonthTotal: lastTotal,
            overallChange: Math.round(overallChange)
        });
    } catch (error) {
        console.error('Insights error:', error);
        res.status(500).json({ message: 'Failed to fetch insights' });
    }
});

// Sync offline expenses - optimized with bulk operations
router.post('/sync', auth, async (req, res) => {
    try {
        const { expenses } = req.body;

        if (!Array.isArray(expenses) || expenses.length === 0) {
            return res.status(400).json({ message: 'Expenses array is required' });
        }

        if (expenses.length > 100) {
            return res.status(400).json({ message: 'Maximum 100 expenses per sync' });
        }

        const localIds = expenses.map(e => e.localId).filter(Boolean);

        // Find existing expenses in one query
        const existingExpenses = await Expense.find({
            user: req.userId,
            localId: { $in: localIds }
        }).lean();

        const existingMap = {};
        existingExpenses.forEach(e => { existingMap[e.localId] = e._id; });

        const bulkOps = [];
        const synced = [];

        for (const exp of expenses) {
            const expenseData = {
                user: req.userId,
                amount: parseFloat(exp.amount),
                category: exp.category,
                paymentMethod: exp.paymentMethod,
                description: exp.description?.trim() || '',
                date: exp.date ? new Date(exp.date) : new Date(),
                localId: exp.localId,
                syncStatus: 'synced'
            };

            if (existingMap[exp.localId]) {
                bulkOps.push({
                    updateOne: {
                        filter: { _id: existingMap[exp.localId] },
                        update: { $set: expenseData }
                    }
                });
            } else {
                bulkOps.push({
                    insertOne: { document: expenseData }
                });
            }
        }

        if (bulkOps.length > 0) {
            await Expense.bulkWrite(bulkOps);
        }

        res.json({ message: 'Sync complete', syncedCount: bulkOps.length });
    } catch (error) {
        console.error('Sync error:', error);
        res.status(500).json({ message: 'Sync failed' });
    }
});

module.exports = router;
