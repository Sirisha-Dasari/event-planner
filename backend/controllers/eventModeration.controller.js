const Event = require('../models/event.model');
const User = require('../models/user.model');
const Notification = require('../models/notification.model');

exports.getPendingEvents = async (req, res) => {
    try {
        const events = await Event.find({ status: 'pending' })
            .populate('organizer', 'fullName email')
            .sort({ createdAt: -1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.approveEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndUpdate(
            req.params.id,
            { 
                status: 'approved',
                approvedBy: req.user._id,
                approvedAt: Date.now()
            },
            { new: true }
        );

        // Notify organizer
        await Notification.create({
            user: event.organizer,
            type: 'event_approved',
            title: 'Event Approved',
            message: `Your event "${event.title}" has been approved.`,
            event: event._id
        });

        res.json(event);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.rejectEvent = async (req, res) => {
    try {
        const { reason } = req.body;
        const event = await Event.findByIdAndUpdate(
            req.params.id,
            {
                status: 'rejected',
                rejectionReason: reason,
                rejectedBy: req.user._id,
                rejectedAt: Date.now()
            },
            { new: true }
        );

        // Notify organizer
        await Notification.create({
            user: event.organizer,
            type: 'event_rejected',
            title: 'Event Rejected',
            message: `Your event "${event.title}" was rejected. Reason: ${reason}`,
            event: event._id
        });

        res.json(event);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}; 