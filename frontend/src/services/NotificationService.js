import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

class NotificationService {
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

    // Send payment confirmation email
    async sendPaymentConfirmation(paymentId) {
        try {
            const response = await this.api.post(`/notifications/payment-confirmation/${paymentId}`);
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Send ticket information email
    async sendTicketInformation(registrationId) {
        try {
            const response = await this.api.post(`/notifications/ticket-info/${registrationId}`);
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Send event reminder email
    async sendEventReminder(eventId, userId) {
        try {
            const response = await this.api.post(`/notifications/event-reminder`, {
                eventId,
                userId
            });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Send refund confirmation email
    async sendRefundConfirmation(refundId) {
        try {
            const response = await this.api.post(`/notifications/refund-confirmation/${refundId}`);
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Send event update notification
    async sendEventUpdate(eventId, updateType, message) {
        try {
            const response = await this.api.post(`/notifications/event-update`, {
                eventId,
                updateType,
                message
            });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Send custom email notification
    async sendCustomEmail(recipients, subject, content, templateId = null) {
        try {
            const response = await this.api.post('/notifications/custom-email', {
                recipients,
                subject,
                content,
                templateId
            });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Verify email address
    async sendVerificationEmail(email) {
        try {
            const response = await this.api.post('/notifications/verify-email', {
                email
            });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Handle email preferences
    async updateEmailPreferences(userId, preferences) {
        try {
            const response = await this.api.put(`/notifications/preferences/${userId}`, preferences);
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Get email templates
    async getEmailTemplates() {
        try {
            const response = await this.api.get('/notifications/templates');
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // Error handler
    handleError(error) {
        const errorMessage = error.response?.data?.message || 'An error occurred with the notification service';
        
        // Log error for debugging
        if (process.env.NODE_ENV === 'development') {
            console.error('Notification Service Error:', error);
        }

        throw new Error(errorMessage);
    }

    // Format email content with template
    formatEmailContent(template, data) {
        let content = template;
        Object.entries(data).forEach(([key, value]) => {
            content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
        });
        return content;
    }
}

export default new NotificationService(); 