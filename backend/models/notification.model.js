const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: [
            'event_reminder',
            'registration_confirmation',
            'payment_success',
            'payment_failed',
            'event_update',
            'system_notification',
            'custom_notification'
        ],
        required: true
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    read: {
        type: Boolean,
        default: false
    },
    readAt: Date,
    actionUrl: String,
    metadata: {
        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Event'
        },
        registration: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Registration'
        },
        payment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Payment'
        }
    },
    expiresAt: Date,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for faster queries
notificationSchema.index({ user: 1, read: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
module.exports = Notification; 