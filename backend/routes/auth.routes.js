const express = require('express');
const router = express.Router();
const { register, login, forgotPassword, resetPassword } = require('../controllers/auth.controller');

// Test route to verify router is working
router.get('/test', (req, res) => {
    res.json({ message: 'Auth router is working' });
});

// Auth routes
router.post('/register', (req, res) => {
    console.log('Register route hit:', req.body); // Debug log
    register(req, res);
});

router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;