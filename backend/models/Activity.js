const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['event_created', 'event_updated', 'event_deleted', 'registration', 'payment', 'other']
    },
    entity: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'entityType'
    },
    entityType: {
        type: String,
        required: true,
        enum: ['Event', 'Registration', 'Payment']
    },
    description: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

const Activity = mongoose.model('Activity', activitySchema);
module.exports = Activity; 