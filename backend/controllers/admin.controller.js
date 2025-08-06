const User = require('../models/user.model');
const Event = require('../models/event.model');
const Registration = require('../models/registration.model');
const Payment = require('../models/payment.model');

// Dashboard statistics
exports.getDashboardStats = async (req, res) => {
    try {
        const stats = await Promise.all([
            // User statistics
            User.aggregate([
                {
                    $group: {
                        _id: null,
                        totalUsers: { $sum: 1 },
                        activeUsers: { 
                            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                        }
                    }
                }
            ]),

            // Event statistics
            Event.aggregate([
                {
                    $group: {
                        _id: null,
                        totalEvents: { $sum: 1 },
                        avgTicketPrice: { $avg: '$ticketPrice' },
                        totalCapacity: { $sum: '$capacity' }
                    }
                }
            ]),

            // Registration statistics
            Registration.aggregate([
                {
                    $group: {
                        _id: null,
                        totalRegistrations: { $sum: 1 },
                        totalTickets: { $sum: '$ticketQuantity' }
                    }
                }
            ]),

            // Payment statistics
            Payment.aggregate([
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: '$amount' },
                        avgTransactionValue: { $avg: '$amount' }
                    }
                }
            ])
        ]);

        res.json({
            users: stats[0][0] || { totalUsers: 0, activeUsers: 0 },
            events: stats[1][0] || { totalEvents: 0, avgTicketPrice: 0, totalCapacity: 0 },
            registrations: stats[2][0] || { totalRegistrations: 0, totalTickets: 0 },
            payments: stats[3][0] || { totalRevenue: 0, avgTransactionValue: 0 }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching dashboard statistics',
            error: error.message
        });
    }
};

// User management
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching users',
            error: error.message
        });
    }
};

// Update user status
exports.updateUserStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({
            message: 'Error updating user status',
            error: error.message
        });
    }
};

// Event management
exports.getEventReports = async (req, res) => {
    try {
        const events = await Event.aggregate([
            {
                $lookup: {
                    from: 'registrations',
                    localField: '_id',
                    foreignField: 'event',
                    as: 'registrations'
                }
            },
            {
                $project: {
                    title: 1,
                    date: 1,
                    capacity: 1,
                    ticketPrice: 1,
                    registrationCount: { $size: '$registrations' },
                    revenue: {
                        $multiply: [
                            { $size: '$registrations' },
                            '$ticketPrice'
                        ]
                    }
                }
            }
        ]);

        res.json(events);
    } catch (error) {
        res.status(500).json({
            message: 'Error generating event reports',
            error: error.message
        });
    }
};

// System logs
exports.getSystemLogs = async (req, res) => {
    try {
        // Implement system logging logic here
        res.json({ message: 'System logs feature coming soon' });
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching system logs',
            error: error.message
        });
    }
}; 