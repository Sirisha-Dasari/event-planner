import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

class PaymentService {
    constructor() {
        this.api = axios.create({
            baseURL: API_URL,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        // Add token to requests if it exists
        this.api.interceptors.request.use((config) => {
            const token = localStorage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        });
    }

    // Process payment
    async processPayment(paymentData) {
        try {
            const response = await this.api.post('/payments/process', paymentData);
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Validate payment details before processing
    validatePaymentDetails(details) {
        const errors = {};

        // Card number validation
        if (!details.cardNumber || !/^[0-9]{16}$/.test(details.cardNumber.replace(/\s/g, ''))) {
            errors.cardNumber = 'Invalid card number';
        }

        // Expiry date validation
        if (!details.expiryDate || !/^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(details.expiryDate)) {
            errors.expiryDate = 'Invalid expiry date';
        } else {
            const [month, year] = details.expiryDate.split('/');
            const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
            if (expiry < new Date()) {
                errors.expiryDate = 'Card has expired';
            }
        }

        // CVV validation
        if (!details.cvv || !/^[0-9]{3,4}$/.test(details.cvv)) {
            errors.cvv = 'Invalid CVV';
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }

    // Get payment confirmation details
    async getConfirmation(paymentId) {
        try {
            const response = await this.api.get(`/payments/${paymentId}/confirmation`);
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Get payment history
    async getPaymentHistory(filters = {}) {
        try {
            const response = await this.api.get('/payments/history', { params: filters });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Get payment receipt
    async getReceipt(paymentId) {
        try {
            const response = await this.api.get(`/payments/${paymentId}/receipt`);
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Request refund
    async requestRefund(paymentId, reason) {
        try {
            const response = await this.api.post(`/payments/${paymentId}/refund`, { reason });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Handle payment webhook (for payment status updates)
    async handlePaymentWebhook(webhookData) {
        try {
            const response = await this.api.post('/payments/webhook', webhookData);
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Format card number with spaces
    formatCardNumber(number) {
        const cleaned = number.replace(/\s/g, '');
        const groups = cleaned.match(/.{1,4}/g);
        return groups ? groups.join(' ') : cleaned;
    }

    // Error handler
    handleError(error) {
        const errorMessage = error.response?.data?.message || 'An error occurred';
        
        // Log error for debugging
        if (process.env.NODE_ENV === 'development') {
            console.error('Payment Service Error:', error);
        }

        // Handle specific error cases
        if (error.response?.status === 401) {
            // Handle unauthorized
            window.location.href = '/login';
        }

        throw new Error(errorMessage);
    }

    // Generate payment summary
    generatePaymentSummary(registration) {
        const subtotal = registration.ticketTier.price * registration.attendees.length;
        const processingFee = subtotal * 0.029 + 0.30; // Example fee calculation
        const total = subtotal + processingFee;

        return {
            subtotal: subtotal.toFixed(2),
            processingFee: processingFee.toFixed(2),
            total: total.toFixed(2),
            itemCount: registration.attendees.length
        };
    }
}

export default new PaymentService(); 