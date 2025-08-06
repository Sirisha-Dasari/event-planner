const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    paymentIntentId: {
        type: String,
        required: true,
        unique: true
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'refunded'],
        default: 'pending'
    },
    refundId: {
        type: String,
        default: null
    }
}, {
    timestamps: true
});

// Only define indexes that aren't automatically created
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ event: 1 });

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment; 