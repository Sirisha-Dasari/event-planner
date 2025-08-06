const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Event title is required'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Event description is required'],
        trim: true
    },
    date: {
        type: Date,
        required: [true, 'Event date is required']
    },
    location: {
        type: String,
        required: [true, 'Event location is required'],
        trim: true
    },
    organizer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        enum: ['conference', 'seminar', 'workshop', 'party', 'concert', 'other'],
        default: 'other'
    },
    maxAttendees: {
        type: Number,
        min: [1, 'Maximum attendees must be at least 1']
    },
    price: {
        type: Number,
        min: [0, 'Price cannot be negative'],
        default: 0
    },
    attendees: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    status: {
        type: String,
        enum: ['draft', 'published', 'cancelled'],
        default: 'published'
    },
    image: {
        type: String,
        default: null
    },
    tags: [{
        type: String,
        trim: true
    }],
    isPublished: {
        type: Boolean,
        default: false
    },
    deletedAt: Date,
    metadata: {
        type: Map,
        of: String
    }
}, {
    timestamps: true
});

// Add indexes for better query performance
eventSchema.index({ date: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ status: 1 });
eventSchema.index({ title: 'text', description: 'text' });

// Add compound index for common queries
eventSchema.index({ status: 1, date: 1 });

// Virtual for checking if event is full
eventSchema.virtual('isFull').get(function() {
    if (!this.maxAttendees) return false;
    return this.attendees.length >= this.maxAttendees;
});

// Virtual for available spots
eventSchema.virtual('availableSpots').get(function() {
    if (!this.maxAttendees) return null;
    return this.maxAttendees - this.attendees.length;
});

// Method to check if user is registered
eventSchema.methods.isUserRegistered = function(userId) {
    return this.attendees.includes(userId);
};

// Pre-save middleware to ensure organizer is not in attendees
eventSchema.pre('save', function(next) {
    if (this.attendees.includes(this.organizer)) {
        this.attendees = this.attendees.filter(
            attendee => attendee.toString() !== this.organizer.toString()
        );
    }
    next();
});

const Event = mongoose.model('Event', eventSchema);

module.exports = Event; 