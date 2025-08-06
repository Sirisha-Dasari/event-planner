const Event = require('../models/event.model');
const Registration = require('../models/registration.model');
const Payment = require('../models/payment.model');
const User = require('../models/user.model');

exports.getAdvancedAnalytics = async (req, res) => {
    try {
        // User Growth Analysis
        const userGrowth = await User.aggregate([
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" }
                    },
                    newUsers: { $sum: 1 },
                    activeUsers: {
                        $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] }
                    }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        // Event Performance Metrics
        const eventMetrics = await Event.aggregate([
            {
                $lookup: {
                    from: "registrations",
                    localField: "_id",
                    foreignField: "event",
                    as: "registrations"
                }
            },
            {
                $lookup: {
                    from: "payments",
                    localField: "registrations._id",
                    foreignField: "registration",
                    as: "payments"
                }
            },
            {
                $project: {
                    title: 1,
                    date: 1,
                    registrationCount: { $size: "$registrations" },
                    revenue: { $sum: "$payments.amount" },
                    fillRate: {
                        $multiply: [
                            {
                                $divide: [
                                    { $size: "$registrations" },
                                    "$capacity"
                                ]
                            },
                            100
                        ]
                    }
                }
            }
        ]);

        // Revenue Analysis
        const revenueAnalysis = await Payment.aggregate([
            {
                $group: {
                    _id: {
                        year: { $year: "$paymentDate" },
                        month: { $month: "$paymentDate" }
                    },
                    totalRevenue: { $sum: "$amount" },
                    averageTicketValue: { $avg: "$amount" },
                    successfulPayments: {
                        $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] }
                    },
                    refundedPayments: {
                        $sum: { $cond: [{ $eq: ["$status", "refunded"] }, 1, 0] }
                    }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        // Category Performance
        const categoryPerformance = await Event.aggregate([
            {
                $group: {
                    _id: "$category",
                    eventCount: { $sum: 1 },
                    averagePrice: { $avg: "$ticketPrice" },
                    totalCapacity: { $sum: "$capacity" }
                }
            }
        ]);

        res.json({
            userGrowth,
            eventMetrics,
            revenueAnalysis,
            categoryPerformance
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getCustomReport = async (req, res) => {
    try {
        const { 
            startDate, 
            endDate, 
            metrics, 
            groupBy 
        } = req.body;

        let query = {};
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        // Dynamic metrics aggregation
        const aggregation = [];
        
        if (metrics.includes('users')) {
            aggregation.push({
                $lookup: {
                    from: "users",
                    pipeline: [{ $match: query }],
                    as: "userMetrics"
                }
            });
        }

        if (metrics.includes('revenue')) {
            aggregation.push({
                $lookup: {
                    from: "payments",
                    pipeline: [{ $match: query }],
                    as: "revenueMetrics"
                }
            });
        }

        // Group by dynamic field
        const groupStage = {
            $group: {
                _id: `$${groupBy}`,
                count: { $sum: 1 }
            }
        };

        aggregation.push(groupStage);

        const report = await Event.aggregate(aggregation);
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}; 