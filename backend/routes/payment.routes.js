const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth.middleware');
const paymentController = require('../controllers/payment.controller');

// Payment routes
router.post('/create-payment-intent', 
    authMiddleware, 
    paymentController.createPaymentIntent
);

router.post('/confirm-payment', 
    authMiddleware, 
    paymentController.confirmPayment
);

router.get('/history', 
    authMiddleware, 
    paymentController.getPaymentHistory
);

router.get('/:paymentId', 
    authMiddleware, 
    paymentController.getPaymentDetails
);

module.exports = router; 