const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { authMiddleware } = require('../middleware/auth.middleware');
const eventController = require('../controllers/event.controller');

// Import event controller functions directly
const {
    getAllEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    registerForEvent,
    unregisterFromEvent
} = require('../controllers/event.controller');

// Validation middleware for events
const validateEvent = [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('location').trim().notEmpty().withMessage('Location is required')
];

// Public routes
router.get('/', getAllEvents);
router.get('/:id', getEventById);

// Protected routes
router.post('/', authMiddleware, validateEvent, createEvent);
router.put('/:id', authMiddleware, validateEvent, updateEvent);
router.delete('/:id', authMiddleware, deleteEvent);

// Event registration routes
router.post('/:id/register', authMiddleware, registerForEvent);
router.post('/:id/unregister', authMiddleware, unregisterFromEvent);

// Add this route
router.get('/stream', authMiddleware, eventController.streamEvents);

module.exports = router; 