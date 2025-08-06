const Event = require('../models/event.model');
const Activity = require('../models/Activity');
const { validateQuickEvent } = require('../utils/validation');
const User = require('../models/user.model');

class QuickEventController {
    async createQuickEvent(req, res) {
        try {
            const { title, startDate, location, capacity, ticketPrice } = req.body;

            // Create new event
            const event = new Event({
                title,
                startDate,
                endDate: new Date(new Date(startDate).getTime() + 2 * 60 * 60 * 1000), // 2 hours after start
                location,
                capacity: capacity || 100,
                ticketPrice: ticketPrice || 0,
                organizer: req.user._id, // From authMiddleware
                status: 'upcoming',
                description: `Quick event: ${title}`,
                type: 'quick'
            });

            await event.save();

            // Log activity
            await Activity.create({
                user: req.user._id,
                type: 'event_created',
                entity: event._id,
                entityType: 'Event',
                description: `Quick event created: ${event.title}`
            });

            // Add event to user's createdEvents array
            await User.findByIdAndUpdate(
                req.user._id,
                { $push: { createdEvents: event._id } }
            );

            res.status(201).json({
                success: true,
                message: 'Event created successfully',
                event
            });

        } catch (error) {
            console.error('Quick event creation error:', error);
            res.status(500).json({
                success: false,
                error: error.message || 'Failed to create event'
            });
        }
    }

    async sendEventNotification(event) {
        try {
            // Implementation for sending notifications
            // This could be email, push notification, etc.
        } catch (error) {
            console.error('Notification error:', error);
        }
    }

    async getQuickEventStats(req, res) {
        try {
            const stats = await Event.aggregate([
                {
                    $match: {
                        organizerId: req.user.id,
                        createdVia: 'quick_create'
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalEvents: { $sum: 1 },
                        averageCapacity: { $avg: '$capacity' },
                        upcomingEvents: {
                            $sum: {
                                $cond: [
                                    { $gt: ['$startDate', new Date()] },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                }
            ]);

            res.json({
                success: true,
                stats: stats[0] || {
                    totalEvents: 0,
                    averageCapacity: 0,
                    upcomingEvents: 0
                }
            });

        } catch (error) {
            console.error('Quick event stats error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to fetch quick event stats'
            });
        }
    }
}

module.exports = new QuickEventController(); 