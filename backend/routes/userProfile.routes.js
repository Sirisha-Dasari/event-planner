const express = require('express');
const router = express.Router();
const userProfileController = require('../controllers/userProfile.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/profile', protect, userProfileController.getUserProfile);
router.put('/profile', protect, userProfileController.updateProfile);
router.put('/password', protect, userProfileController.changePassword);
router.put('/notifications', protect, userProfileController.updateNotificationPreferences);
router.delete('/account', protect, userProfileController.deleteAccount);

module.exports = router; 