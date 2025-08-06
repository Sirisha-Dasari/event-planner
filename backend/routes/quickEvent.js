const express = require('express');
const router = express.Router();
const quickEventController = require('../controllers/quickEventController');
const { authMiddleware } = require('../middleware/auth.middleware');

// Quick Event routes
router.post('/create', authMiddleware, quickEventController.createQuickEvent);
router.get('/stats', authMiddleware, quickEventController.getQuickEventStats);

module.exports = router; 