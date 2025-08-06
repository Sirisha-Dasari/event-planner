const Review = require('../models/review.model');
const Event = require('../models/event.model');
const Registration = require('../models/registration.model');

exports.createReview = async (req, res) => {
    try {
        const { eventId } = req.params;
        const userId = req.user._id;

        // Check if user attended the event
        const registration = await Registration.findOne({
            event: eventId,
            user: userId,
            status: 'completed'
        });

        if (!registration) {
            return res.status(403).json({
                message: 'You must attend the event before reviewing it'
            });
        }

        // Check if user already reviewed
        const existingReview = await Review.findOne({
            event: eventId,
            user: userId
        });

        if (existingReview) {
            return res.status(400).json({
                message: 'You have already reviewed this event'
            });
        }

        const review = new Review({
            ...req.body,
            event: eventId,
            user: userId
        });

        await review.save();

        // Populate user details
        await review.populate('user', 'fullName avatar');

        res.status(201).json({
            message: 'Review created successfully',
            review
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getEventReviews = async (req, res) => {
    try {
        const { eventId } = req.params;
        const { page = 1, limit = 10, sort = '-createdAt' } = req.query;

        const reviews = await Review.find({
            event: eventId,
            status: 'approved'
        })
            .populate('user', 'fullName avatar')
            .sort(sort)
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const total = await Review.countDocuments({
            event: eventId,
            status: 'approved'
        });

        // Calculate average rating
        const avgRating = await Review.aggregate([
            { $match: { event: mongoose.Types.ObjectId(eventId) } },
            { $group: { _id: null, average: { $avg: '$rating' } } }
        ]);

        res.json({
            reviews,
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / limit),
            totalReviews: total,
            averageRating: avgRating[0]?.average || 0
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateReview = async (req, res) => {
    try {
        const review = await Review.findOne({
            _id: req.params.reviewId,
            user: req.user._id
        });

        if (!review) {
            return res.status(404).json({
                message: 'Review not found or not authorized'
            });
        }

        Object.assign(review, req.body, { updatedAt: Date.now() });
        await review.save();

        res.json({
            message: 'Review updated successfully',
            review
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteReview = async (req, res) => {
    try {
        const review = await Review.findOneAndDelete({
            _id: req.params.reviewId,
            user: req.user._id
        });

        if (!review) {
            return res.status(404).json({
                message: 'Review not found or not authorized'
            });
        }

        res.json({ message: 'Review deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.reportReview = async (req, res) => {
    try {
        const { reason } = req.body;
        const review = await Review.findByIdAndUpdate(
            req.params.reviewId,
            {
                reported: true,
                reportReason: reason
            },
            { new: true }
        );

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        res.json({
            message: 'Review reported successfully',
            review
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}; 