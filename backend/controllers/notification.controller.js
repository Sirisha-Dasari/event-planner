const Notification = require('../models/notification.model');
const User = require('../models/user.model');

exports.getNotifications = async (req, res) => {
    try {
        const { page = 1, limit = 10, read } = req.query;
        const query = { user: req.user._id };

        if (read !== undefined) {
            query.read = read === 'true';
        }

        const notifications = await Notification.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .populate('metadata.event', 'title date')
            .populate('metadata.registration', 'ticketQuantity')
            .populate('metadata.payment', 'amount status');

        const total = await Notification.countDocuments(query);

        res.json({
            notifications,
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / limit),
            totalNotifications: total
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        const { notificationIds } = req.body;
        
        await Notification.updateMany(
            {
                _id: { $in: notificationIds },
                user: req.user._id
            },
            {
                read: true,
                readAt: new Date()
            }
        );

        res.json({ message: 'Notifications marked as read' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteNotifications = async (req, res) => {
    try {
        const { notificationIds } = req.body;
        
        await Notification.deleteMany({
            _id: { $in: notificationIds },
            user: req.user._id
        });

        res.json({ message: 'Notifications deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getUnreadCount = async (req, res) => {
    try {
        const count = await Notification.countDocuments({
            user: req.user._id,
            read: false
        });

        res.json({ unreadCount: count });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Utility function to create notifications (used internally)
exports.createNotification = async (userId, data) => {
    try {
        const notification = new Notification({
            user: userId,
            ...data
        });

        await notification.save();
        return notification;
    } catch (error) {
        console.error('Error creating notification:', error);
        throw error;
    }
}; 