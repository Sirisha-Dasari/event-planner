const mongoose = require('mongoose');

const reportScheduleSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    reportType: {
        type: String,
        required: true,
        enum: ['revenue', 'users', 'events', 'registrations']
    },
    frequency: {
        type: String,
        required: true,
        enum: ['daily', 'weekly', 'monthly']
    },
    format: {
        type: String,
        required: true,
        enum: ['csv', 'excel', 'pdf']
    },
    recipients: [{
        type: String,
        required: true
    }],
    filters: {
        type: Object,
        default: {}
    },
    status: {
        type: String,
        enum: ['active', 'paused', 'completed', 'failed'],
        default: 'active'
    },
    lastRun: Date,
    lastError: String,
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const ReportSchedule = mongoose.model('ReportSchedule', reportScheduleSchema);
module.exports = ReportSchedule; 