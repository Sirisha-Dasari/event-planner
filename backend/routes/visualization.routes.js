const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth.middleware');
const visualizationController = require('../controllers/visualization.controller');

// Analytics routes
router.get('/event-stats', 
    authMiddleware, 
    visualizationController.getEventStats
);

router.get('/registration-trends', 
    authMiddleware, 
    visualizationController.getRegistrationTrends
);

router.get('/category-distribution', 
    authMiddleware, 
    visualizationController.getCategoryDistribution
);

router.get('/revenue-analysis', 
    authMiddleware, 
    visualizationController.getRevenueAnalysis
);

module.exports = router; 