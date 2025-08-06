const moment = require('moment');

class ValidationUtils {
    static validateQuickEvent(data) {
        const errors = [];

        // Title validation
        if (!data.title) {
            errors.push('Title is required');
        } else if (data.title.length < 3 || data.title.length > 100) {
            errors.push('Title must be between 3 and 100 characters');
        }

        // Date validation
        if (!data.startDate) {
            errors.push('Start date is required');
        } else {
            const startDate = moment(data.startDate);
            if (!startDate.isValid()) {
                errors.push('Invalid start date');
            } else if (startDate.isBefore(moment())) {
                errors.push('Start date cannot be in the past');
            }
        }

        // Location validation
        if (!data.location) {
            errors.push('Location is required');
        }

        // Capacity validation
        if (data.capacity) {
            const capacity = parseInt(data.capacity);
            if (isNaN(capacity) || capacity < 1) {
                errors.push('Capacity must be a positive number');
            }
        }

        // Ticket price validation
        if (data.ticketPrice) {
            const price = parseFloat(data.ticketPrice);
            if (isNaN(price) || price < 0) {
                errors.push('Ticket price must be a non-negative number');
            }
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }
}

module.exports = ValidationUtils; 