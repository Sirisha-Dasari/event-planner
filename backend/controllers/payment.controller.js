const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/payment.model');
const Registration = require('../models/registration.model');
const { generateReceipt, sendPaymentNotification } = require('../utils/payment');
const mongoose = require('mongoose');
const Event = require('../models/event.model');
const { sendEmail } = require('../utils/email.util');

// Create payment intent
const createPaymentIntent = async (req, res) => {
    try {
        const { eventId } = req.body;
        const userId = req.user._id;

        // Find the event
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if user is already registered
        if (event.attendees.includes(userId)) {
            return res.status(400).json({ message: 'Already registered for this event' });
        }

        // Create payment intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount: event.price * 100, // Convert to cents
            currency: 'usd',
            metadata: {
                eventId: eventId,
                userId: userId.toString()
            }
        });

        res.json({
            clientSecret: paymentIntent.client_secret
        });
    } catch (error) {
        console.error('Payment intent creation error:', error);
        res.status(500).json({ message: 'Error creating payment intent' });
    }
};

// Confirm payment
const confirmPayment = async (req, res) => {
    try {
        const { paymentIntentId, eventId } = req.body;
        const userId = req.user._id;

        // Verify payment intent
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        
        if (paymentIntent.status !== 'succeeded') {
            return res.status(400).json({ message: 'Payment not successful' });
        }

        // Create payment record
        const payment = new Payment({
            user: userId,
            event: eventId,
            amount: paymentIntent.amount / 100, // Convert from cents
            paymentIntentId: paymentIntentId,
            status: 'completed'
        });
        await payment.save();

        // Register user for event
        await Event.findByIdAndUpdate(eventId, {
            $addToSet: { attendees: userId }
        });

        res.json({ message: 'Payment confirmed and registration completed' });
    } catch (error) {
        console.error('Payment confirmation error:', error);
        res.status(500).json({ message: 'Error confirming payment' });
    }
};

// Get payment history
const getPaymentHistory = async (req, res) => {
    try {
        const payments = await Payment.find({ user: req.user._id })
            .populate('event', 'title date')
            .sort({ createdAt: -1 });

        res.json(payments);
    } catch (error) {
        console.error('Payment history error:', error);
        res.status(500).json({ message: 'Error fetching payment history' });
    }
};

// Get payment details
const getPaymentDetails = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.paymentId)
            .populate('event', 'title date price')
            .populate('user', 'name email');

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        // Check if user is authorized
        if (payment.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to view this payment' });
        }

        res.json(payment);
    } catch (error) {
        console.error('Payment details error:', error);
        res.status(500).json({ message: 'Error fetching payment details' });
    }
};

// Process refund
exports.processRefund = async (req, res) => {
    try {
        const { paymentId, reason } = req.body;

        const payment = await Payment.findById(paymentId)
            .populate({
                path: 'registration',
                populate: ['event', 'user']
            });

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        // Check if payment is eligible for refund
        if (payment.status !== 'completed') {
            return res.status(400).json({ message: 'Payment not eligible for refund' });
        }

        // Process refund through Stripe
        const refund = await stripe.refunds.create({
            payment_intent: payment.stripePaymentId,
            reason: 'requested_by_customer'
        });

        // Update payment record
        payment.status = 'refunded';
        payment.refundId = refund.id;
        payment.refundReason = reason;
        payment.refundDate = new Date();
        await payment.save();

        // Update registration status
        const registration = payment.registration;
        registration.status = 'cancelled';
        await registration.save();

        // Send refund confirmation email
        await sendEmail({
            to: registration.user.email,
            subject: 'Refund Confirmation',
            template: 'refund',
            context: {
                title: registration.event.title,
                amount: payment.amount,
                refundDate: new Date(payment.refundDate).toLocaleDateString(),
                refundId: payment.refundId
            }
        });

        res.json({
            message: 'Refund processed successfully',
            payment,
            refund
        });
    } catch (error) {
        res.status(400).json({
            message: 'Error processing refund',
            error: error.message
        });
    }
};

// Generate and download receipt
exports.downloadReceipt = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate({
                path: 'registration',
                populate: {
                    path: 'event'
                }
            });

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        const receiptUrl = await generateReceipt(
            payment,
            payment.registration,
            payment.registration.event
        );

        payment.receiptUrl = receiptUrl;
        await payment.save();

        res.json({
            message: 'Receipt generated successfully',
            receiptUrl
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error generating receipt',
            error: error.message
        });
    }
};

// Get payment analytics
exports.getPaymentAnalytics = async (req, res) => {
    try {
        const analytics = await Payment.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$amount' }
                }
            }
        ]);

        res.json(analytics);
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching payment analytics',
            error: error.message
        });
    }
};

// Send payment reminder
exports.sendPaymentReminder = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate('registration');

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        await sendPaymentNotification('reminder', payment, req.user);

        res.json({
            message: 'Payment reminder sent successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error sending payment reminder',
            error: error.message
        });
    }
};

// Get detailed payment analytics
exports.getDetailedAnalytics = async (req, res) => {
    try {
        // Overall payment statistics
        const overallStats = await Payment.aggregate([
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$amount' },
                    averagePayment: { $avg: '$amount' },
                    totalTransactions: { $sum: 1 },
                    successfulPayments: {
                        $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                    },
                    refundedPayments: {
                        $sum: { $cond: [{ $eq: ['$status', 'refunded'] }, 1, 0] }
                    }
                }
            }
        ]);

        // Monthly revenue trend
        const monthlyTrend = await Payment.aggregate([
            {
                $match: {
                    status: 'completed'
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$paymentDate' },
                        month: { $month: '$paymentDate' }
                    },
                    revenue: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: {
                    '_id.year': -1,
                    '_id.month': -1
                }
            }
        ]);

        // Payment method distribution
        const paymentMethods = await Payment.aggregate([
            {
                $group: {
                    _id: '$paymentMethod',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$amount' }
                }
            }
        ]);

        // Refund analysis
        const refundAnalysis = await Payment.aggregate([
            {
                $match: {
                    status: 'refunded'
                }
            },
            {
                $group: {
                    _id: '$refundReason',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$amount' }
                }
            }
        ]);

        // Time-based analysis
        const hourlyDistribution = await Payment.aggregate([
            {
                $group: {
                    _id: { $hour: '$paymentDate' },
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$amount' }
                }
            },
            {
                $sort: { '_id': 1 }
            }
        ]);

        res.json({
            overallStats: overallStats[0],
            monthlyTrend,
            paymentMethods,
            refundAnalysis,
            hourlyDistribution
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching detailed analytics',
            error: error.message
        });
    }
};

// Get event-specific payment analytics
exports.getEventPaymentAnalytics = async (req, res) => {
    try {
        const eventId = req.params.eventId;

        const eventStats = await Payment.aggregate([
            {
                $lookup: {
                    from: 'registrations',
                    localField: 'registration',
                    foreignField: '_id',
                    as: 'registration'
                }
            },
            {
                $unwind: '$registration'
            },
            {
                $match: {
                    'registration.event': mongoose.Types.ObjectId(eventId)
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$amount' },
                    ticketsSold: { $sum: '$registration.ticketQuantity' },
                    averageTicketPrice: { $avg: { $divide: ['$amount', '$registration.ticketQuantity'] } },
                    refundRate: {
                        $avg: { $cond: [{ $eq: ['$status', 'refunded'] }, 1, 0] }
                    }
                }
            }
        ]);

        res.json(eventStats[0] || {});
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching event payment analytics',
            error: error.message
        });
    }
};

module.exports = {
    createPaymentIntent,
    confirmPayment,
    getPaymentHistory,
    getPaymentDetails
}; 