const Registration = require('../models/registration.model');
const Event = require('../models/event.model');
const User = require('../models/user.model');
const { sendEmail } = require('../utils/email.util');

// Register for an event
const registerForEvent = async (req, res) => {
    try {
        const { eventId } = req.params;
        const userId = req.user._id;

        // Find the event
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if event is full
        if (event.maxAttendees && event.attendees.length >= event.maxAttendees) {
            return res.status(400).json({ message: 'Event is full' });
        }

        // Check if user is already registered
        if (event.attendees.includes(userId)) {
            return res.status(400).json({ message: 'Already registered for this event' });
        }

        // Add user to event attendees
        event.attendees.push(userId);
        await event.save();

        // Add event to user's registered events
        await User.findByIdAndUpdate(userId, {
            $addToSet: { registeredEvents: eventId }
        });

        // When sending registration confirmation
        await sendEmail({
            to: req.user.email,
            subject: 'Event Registration Confirmation',
            template: 'registration',
            context: {
                title: event.title,
                date: new Date(event.date).toLocaleDateString(),
                time: event.time,
                location: event.location,
                ticketQuantity: 1,
                totalAmount: event.price,
                registrationId: event._id
            }
        });

        res.json({ message: 'Successfully registered for event' });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Error registering for event' });
    }
};

// Unregister from an event
const unregisterFromEvent = async (req, res) => {
    try {
        const { eventId } = req.params;
        const userId = req.user._id;

        // Find the event
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Remove user from event attendees
        event.attendees = event.attendees.filter(
            attendeeId => attendeeId.toString() !== userId.toString()
        );
        await event.save();

        // Remove event from user's registered events
        await User.findByIdAndUpdate(userId, {
            $pull: { registeredEvents: eventId }
        });

        // When sending cancellation
        await sendEmail({
            to: req.user.email,
            subject: 'Event Registration Cancellation Confirmation',
            template: 'cancellation',
            context: {
                title: event.title,
                date: new Date(event.date).toLocaleDateString(),
                time: event.time,
                location: event.location
            }
        });

        res.json({ message: 'Successfully unregistered from event' });
    } catch (error) {
        console.error('Unregistration error:', error);
        res.status(500).json({ message: 'Error unregistering from event' });
    }
};

// Get user's registrations
const getUserRegistrations = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate('registeredEvents', 'title date location');
        
        res.json(user.registeredEvents);
    } catch (error) {
        console.error('Get user registrations error:', error);
        res.status(500).json({ message: 'Error fetching registrations' });
    }
};

// Get event's registrations
const getEventRegistrations = async (req, res) => {
    try {
        const event = await Event.findById(req.params.eventId)
            .populate('attendees', 'name email');

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if user is authorized (event organizer or admin)
        if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to view registrations' });
        }

        res.json(event.attendees);
    } catch (error) {
        console.error('Get event registrations error:', error);
        res.status(500).json({ message: 'Error fetching registrations' });
    }
};

module.exports = {
    registerForEvent,
    unregisterFromEvent,
    getUserRegistrations,
    getEventRegistrations
}; 