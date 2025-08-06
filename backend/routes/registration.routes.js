const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth.middleware');
const registrationController = require('../controllers/registration.controller');

// Registration routes
router.post('/:eventId', 
    authMiddleware, 
    registrationController.registerForEvent
);

router.delete('/:eventId', 
    authMiddleware, 
    registrationController.unregisterFromEvent
);

router.get('/user', 
    authMiddleware, 
    registrationController.getUserRegistrations
);

router.get('/event/:eventId', 
    authMiddleware, 
    registrationController.getEventRegistrations
);

module.exports = router; 