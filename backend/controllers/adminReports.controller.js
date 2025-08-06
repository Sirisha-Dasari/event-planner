const Event = require('../models/event.model');
const Payment = require('../models/payment.model');
const Registration = require('../models/registration.model');

exports.getFinancialReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        const query = {};
        if (startDate || endDate) {
            query.paymentDate = {};
            if (startDate) query.paymentDate.$gte = new Date(startDate);
            if (endDate) query.paymentDate.$lte = new Date(endDate);
        }

        const report = await Payment.aggregate([
            { $match: query },
            {
                $group: {
                    _id: {
                        year: { $year: "$paymentDate" },
                        month: { $month: "$paymentDate" }
                    },
                    totalRevenue: { $sum: "$amount" },
                    transactionCount: { $sum: 1 },
                    averageTransaction: { $avg: "$amount" },
                    refundCount: {
                        $sum: { $cond: [{ $eq: ["$status", "refunded"] }, 1, 0] }
                    }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getUserActivityReport = async (req, res) => {
    try {
        const report = await Registration.aggregate([
            {
                $group: {
                    _id: "$user",
                    eventCount: { $sum: 1 },
                    totalTickets: { $sum: "$ticketQuantity" },
                    lastRegistration: { $max: "$registrationDate" }
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "userDetails"
                }
            },
            { $unwind: "$userDetails" },
            {
                $project: {
                    "userDetails.password": 0
                }
            }
        ]);

        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}; 