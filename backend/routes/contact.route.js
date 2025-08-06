const express = require('express');
const router = express.Router();
const { sendContactEmail } = require('../utils/email.util');

// POST /api/contact/send
router.post('/send', async (req, res) => {
    try {
        console.log('Received contact request:', {
            name: req.body.name,
            email: req.body.email,
            subject: req.body.subject
        });

        const { name, email, subject, message } = req.body;

        // Validate required fields
        if (!name || !email || !subject || !message) {
            console.log('Missing required fields');
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            console.log('Invalid email format:', email);
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        const result = await sendContactEmail({
            name,
            email,
            subject,
            message
        });

        console.log('Email sending result:', result);

        return res.status(200).json({
            success: true,
            message: 'Emails sent successfully',
            details: result
        });

    } catch (error) {
        console.error('Failed to send emails:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to send emails',
            error: error.message
        });
    }
});

// Test route
router.get('/test-email', async (req, res) => {
    try {
        const result = await sendContactEmail({
            name: 'Test User',
            email: 'test@example.com',
            subject: 'Test Email',
            message: 'This is a test email'
        });

        if (result) {
            res.send('Test email sent successfully');
        } else {
            res.status(500).send('Failed to send test email');
        }
    } catch (error) {
        console.error('Test email error:', error);
        res.status(500).send('Error sending test email');
    }
});

module.exports = router; 