const Event = require('../models/event.model');
const Registration = require('../models/registration.model');
const User = require('../models/user.model');

// Create new event
const createEvent = async (req, res) => {
    try {
        const event = new Event({
            ...req.body,
            organizer: req.user._id
        });
        
        await event.save();
        res.status(201).json(event);
    } catch (error) {
        res.status(500).json({ message: 'Error creating event' });
    }
};

// Get all events
const getAllEvents = async (req, res) => {
    try {
        const events = await Event.find()
            .populate('organizer', 'name email')
            .sort({ date: 1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching events' });
    }
};

// Get single event
const getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id)
            .populate('organizer', 'name email')
            .populate('attendees', 'name email');
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        res.json(event);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching event' });
    }
};

// Update event
const updateEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        if (event.organizer.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        
        Object.assign(event, req.body);
        await event.save();
        
        res.json(event);
    } catch (error) {
        res.status(500).json({ message: 'Error updating event' });
    }
};

// Delete event
const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        if (event.organizer.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        
        await event.deleteOne();
        res.json({ message: 'Event deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting event' });
    }
};

// Get user's events
exports.getUserEvents = async (req, res) => {
    try {
        const events = await Event.find({ organizer: req.user._id })
            .populate('organizer', 'fullName email')
            .sort({ date: 1 });

        res.json(events);
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching user events',
            error: error.message
        });
    }
};

// Search events
exports.searchEvents = async (req, res) => {
    try {
        const { 
            keyword,
            category,
            startDate,
            endDate,
            minPrice,
            maxPrice,
            location 
        } = req.query;

        let query = {};

        // Keyword search in title or description
        if (keyword) {
            query.$or = [
                { title: { $regex: keyword, $options: 'i' } },
                { description: { $regex: keyword, $options: 'i' } }
            ];
        }

        // Category filter
        if (category) {
            query.category = category;
        }

        // Date range filter
        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        // Price range filter
        if (minPrice || maxPrice) {
            query.ticketPrice = {};
            if (minPrice) query.ticketPrice.$gte = Number(minPrice);
            if (maxPrice) query.ticketPrice.$lte = Number(maxPrice);
        }

        // Location filter
        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }

        const events = await Event.find(query)
            .populate('organizer', 'fullName email')
            .sort({ date: 1 });

        res.json(events);
    } catch (error) {
        res.status(500).json({
            message: 'Error searching events',
            error: error.message
        });
    }
};

// Get event statistics
exports.getEventStatistics = async (req, res) => {
    try {
        const stats = await Event.aggregate([
            {
                $facet: {
                    'categoryStats': [
                        { $group: { 
                            _id: '$category',
                            count: { $sum: 1 },
                            avgPrice: { $avg: '$ticketPrice' }
                        }}
                    ],
                    'monthlyStats': [
                        { $group: {
                            _id: { 
                                year: { $year: '$date' },
                                month: { $month: '$date' }
                            },
                            eventCount: { $sum: 1 }
                        }}
                    ],
                    'totalStats': [
                        { $group: {
                            _id: null,
                            totalEvents: { $sum: 1 },
                            avgCapacity: { $avg: '$capacity' },
                            avgPrice: { $avg: '$ticketPrice' }
                        }}
                    ]
                }
            }
        ]);

        res.json(stats[0]);
    } catch (error) {
        res.status(500).json({
            message: 'Error getting event statistics',
            error: error.message
        });
    }
};

// Register for event
const registerForEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        if (event.attendees.includes(req.user._id)) {
            return res.status(400).json({ message: 'Already registered' });
        }
        
        event.attendees.push(req.user._id);
        await event.save();
        
        res.json({ message: 'Successfully registered' });
    } catch (error) {
        res.status(500).json({ message: 'Error registering for event' });
    }
};

// Unregister from event
const unregisterFromEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        event.attendees = event.attendees.filter(id => id.toString() !== req.user._id.toString());
        await event.save();
        
        res.json({ message: 'Successfully unregistered' });
    } catch (error) {
        res.status(500).json({ message: 'Error unregistering from event' });
    }
};

exports.streamEvents = async (req, res) => {
    try {
        // Validate authentication
        if (!req.user) {
            throw new Error('Authentication required');
        }

        // Set SSE headers
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*'
        });

        // Send initial message
        const initialData = {
            type: 'connected',
            message: 'SSE connection established'
        };
        res.write(`data: ${JSON.stringify(initialData)}\n\n`);

        // Keep connection alive
        const pingInterval = setInterval(() => {
            if (!res.finished) {
                res.write(`data: ${JSON.stringify({ type: 'ping' })}\n\n`);
            }
        }, 30000);

        // Handle client disconnect
        req.on('close', () => {
            clearInterval(pingInterval);
            res.end();
        });

    } catch (error) {
        console.error('Event stream error:', error);
        if (!res.headersSent) {
            res.status(500).json({ 
                error: 'Failed to establish event stream',
                details: error.message 
            });
        }
    }
};

module.exports = {
    getAllEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    registerForEvent,
    unregisterFromEvent
}; 