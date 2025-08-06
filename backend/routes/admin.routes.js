const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { protect, admin } = require('../middleware/auth.middleware');
const eventModerationController = require('../controllers/eventModeration.controller');
const adminReportsController = require('../controllers/adminReports.controller');
const analyticsController = require('../controllers/analytics.controller');
const reportExportController = require('../controllers/reportExport.controller');
const visualizationController = require('../controllers/visualization.controller');
const reportSchedulerController = require('../controllers/reportScheduler.controller');

// Dashboard
router.get('/dashboard', protect, admin, adminController.getDashboardStats);

// User Management
router.get('/users', protect, admin, adminController.getAllUsers);
router.put('/users/:id/status', protect, admin, adminController.updateUserStatus);

// Reports
router.get('/events/reports', protect, admin, adminController.getEventReports);

// System
router.get('/logs', protect, admin, adminController.getSystemLogs);

// Event Moderation
router.get('/events/pending', protect, admin, eventModerationController.getPendingEvents);
router.put('/events/:id/approve', protect, admin, eventModerationController.approveEvent);
router.put('/events/:id/reject', protect, admin, eventModerationController.rejectEvent);

// Reports
router.get('/reports/financial', protect, admin, adminReportsController.getFinancialReport);
router.get('/reports/user-activity', protect, admin, adminReportsController.getUserActivityReport);

// Export Routes
router.post('/reports/export', protect, admin, reportExportController.exportReport);

// Visualization Routes
router.post('/visualizations/chart', protect, admin, visualizationController.generateChartImage);
router.get('/visualizations/configurations/:reportType', protect, admin, visualizationController.getChartConfigurations);

// Advanced Analytics Routes
router.get('/analytics/advanced', protect, admin, analyticsController.getAdvancedAnalytics);
router.post('/analytics/custom-report', protect, admin, analyticsController.getCustomReport);

// Report Scheduling Routes
router.post('/reports/schedules', protect, admin, reportSchedulerController.createSchedule);
router.get('/reports/schedules', protect, admin, reportSchedulerController.getSchedules);
router.put('/reports/schedules/:id', protect, admin, reportSchedulerController.updateSchedule);
router.delete('/reports/schedules/:id', protect, admin, reportSchedulerController.deleteSchedule);

module.exports = router; 