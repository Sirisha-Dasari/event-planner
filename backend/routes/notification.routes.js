const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/', protect, notificationController.getNotifications);
router.get('/unread-count', protect, notificationController.getUnreadCount);
router.put('/mark-read', protect, notificationController.markAsRead);
router.delete('/', protect, notificationController.deleteNotifications);

module.exports = router; 