const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

// Dashboard routes
router.get('/stats', authMiddleware, dashboardController.getDashboardStats);
router.get('/events', authMiddleware, dashboardController.getCalendarEvents);
router.get('/revenue', authMiddleware, dashboardController.getRevenueData);

module.exports = router; 