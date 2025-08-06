const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    totalEvents: {
        type: Number,
        default: 0
    },
    totalRegistrations: {
        type: Number,
        default: 0
    },
    totalRevenue: {
        type: Number,
        default: 0
    },
    eventsByCategory: {
        type: Map,
        of: Number,
        default: new Map()
    },
    monthlyStats: [{
        month: Number,
        year: Number,
        events: Number,
        registrations: Number,
        revenue: Number
    }],
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Analytics', analyticsSchema); 