const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/events/:eventId/reviews', protect, reviewController.createReview);
router.get('/events/:eventId/reviews', reviewController.getEventReviews);
router.put('/reviews/:reviewId', protect, reviewController.updateReview);
router.delete('/reviews/:reviewId', protect, reviewController.deleteReview);
router.post('/reviews/:reviewId/report', protect, reviewController.reportReview);

module.exports = router; 