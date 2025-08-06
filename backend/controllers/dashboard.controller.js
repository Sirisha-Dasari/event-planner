const Event = require('../models/event.model');
const Registration = require('../models/registration.model');
const Analytics = require('../models/analytics.model');
const User = require('../models/user.model');
const Payment = require('../models/payment.model');

exports.getDashboardStats = async (req, res) => {
    try {
        const userId = req.user._id;
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

        // Get basic stats
        const totalEvents = await Event.countDocuments({ organizer: userId });
        const upcomingEvents = await Event.countDocuments({
            organizer: userId,
            date: { $gt: today }
        });

        // Get revenue stats
        const revenueStats = await Payment.aggregate([
            {
                $match: {
                    organizer: userId,
                    status: 'completed',
                    createdAt: { $gte: startOfMonth }
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$amount' },
                    averageRevenue: { $avg: '$amount' }
                }
            }
        ]);

        // Get monthly trends
        const monthlyTrends = await Event.aggregate([
            {
                $match: {
                    organizer: userId,
                    createdAt: { 
                        $gte: new Date(today.getFullYear(), today.getMonth() - 5, 1)
                    }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1 }
            }
        ]);

        // Get recent registrations
        const recentRegistrations = await Registration.find({
            event: { $in: await Event.find({ organizer: userId }).select('_id') }
        })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('user', 'name email')
        .populate('event', 'title');

        res.json({
            success: true,
            data: {
                overview: {
                    totalEvents,
                    upcomingEvents,
                    totalRevenue: revenueStats[0]?.totalRevenue || 0,
                    averageRevenue: revenueStats[0]?.averageRevenue || 0
                },
                trends: {
                    monthly: monthlyTrends
                },
                recent: {
                    registrations: recentRegistrations
                }
            }
        });

    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard statistics'
        });
    }
};

exports.getEventPerformance = async (req, res) => {
    try {
        const { eventId } = req.params;
        const userId = req.user.id;

        // Verify event belongs to user
        const event = await Event.findOne({
            _id: eventId,
            organizer: userId
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        // Get registration stats
        const registrationStats = await Registration.aggregate([
            {
                $match: { event: event._id }
            },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    revenue: { $sum: '$totalAmount' }
                }
            }
        ]);

        // Get daily registration trends
        const dailyTrends = await Registration.aggregate([
            {
                $match: { event: event._id }
            },
            {
                $group: {
                    _id: {
                        date: { $dateToString: { format: '%Y-%m-%d', date: '$registrationDate' } }
                    },
                    registrations: { $sum: 1 },
                    revenue: { $sum: '$totalAmount' }
                }
            },
            {
                $sort: { '_id.date': 1 }
            }
        ]);

        res.json({
            success: true,
            data: {
                event: {
                    title: event.title,
                    date: event.date,
                    status: event.status
                },
                stats: {
                    registrationStats,
                    dailyTrends
                }
            }
        });

    } catch (error) {
        console.error('Event performance error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching event performance'
        });
    }
};

// Get calendar events
exports.getCalendarEvents = async (req, res) => {
    try {
        const userId = req.user._id;
        const events = await Event.find({
            organizer: userId,
            date: { $gte: new Date() }
        })
        .select('title date status');

        res.json({
            success: true,
            data: events
        });

    } catch (error) {
        console.error('Calendar events error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching calendar events'
        });
    }
};

// Get revenue data
exports.getRevenueData = async (req, res) => {
    try {
        const userId = req.user._id;
        const { timeframe } = req.query;
        const today = new Date();

        let startDate;
        switch(timeframe) {
            case 'weekly':
                startDate = new Date(today.setDate(today.getDate() - 7));
                break;
            case 'monthly':
                startDate = new Date(today.setMonth(today.getMonth() - 1));
                break;
            case 'yearly':
                startDate = new Date(today.setFullYear(today.getFullYear() - 1));
                break;
            default:
                startDate = new Date(today.setDate(today.getDate() - 7));
        }

        const revenueData = await Payment.aggregate([
            {
                $match: {
                    organizer: userId,
                    status: 'completed',
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: {
                        date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
                    },
                    revenue: { $sum: '$amount' }
                }
            },
            {
                $sort: { '_id.date': 1 }
            }
        ]);

        res.json({
            success: true,
            data: revenueData
        });

    } catch (error) {
        console.error('Revenue data error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching revenue data'
        });
    }
}; 