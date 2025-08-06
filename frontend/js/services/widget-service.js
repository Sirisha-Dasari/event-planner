class WidgetService {
    constructor() {
        this.baseUrl = 'http://localhost:5000/api';
        this.token = localStorage.getItem('token') || sessionStorage.getItem('token');
    }

    // Generic fetch method with error handling
    async fetchData(endpoint, options = {}) {
        try {
            const defaultOptions = {
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            };

            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                ...defaultOptions,
                ...options
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Task Widget Data
    async getTaskData() {
        return this.fetchData('/dashboard/tasks');
    }

    async updateTask(taskId, data) {
        return this.fetchData(`/dashboard/tasks/${taskId}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async createTask(taskData) {
        return this.fetchData('/dashboard/tasks', {
            method: 'POST',
            body: JSON.stringify(taskData)
        });
    }

    async deleteTask(taskId) {
        return this.fetchData(`/dashboard/tasks/${taskId}`, {
            method: 'DELETE'
        });
    }

    // Weather Widget Data
    async getWeatherData(location) {
        return this.fetchData(`/dashboard/weather?location=${encodeURIComponent(location)}`);
    }

    // Ticket Sales Widget Data
    async getTicketSalesData(eventId, timeframe = 'weekly') {
        return this.fetchData(`/dashboard/tickets/sales?eventId=${eventId}&timeframe=${timeframe}`);
    }

    async getTicketTypes(eventId) {
        return this.fetchData(`/dashboard/tickets/types?eventId=${eventId}`);
    }

    // Attendee Analytics Widget Data
    async getAttendeeAnalytics(eventId, filters = {}) {
        const queryParams = new URLSearchParams(filters).toString();
        return this.fetchData(`/dashboard/analytics/attendees/${eventId}?${queryParams}`);
    }

    async getDemographicData(eventId) {
        return this.fetchData(`/dashboard/analytics/demographics/${eventId}`);
    }

    // Real-time Updates
    setupRealtimeUpdates(widgetId, callback) {
        const ws = new WebSocket(`ws://localhost:5000/ws/widgets/${widgetId}`);
        
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            callback(data);
        };

        ws.onerror = (error) => {
            console.error('WebSocket Error:', error);
        };

        return () => ws.close(); // Return cleanup function
    }

    // Cache Management
    getCachedData(key) {
        const cached = localStorage.getItem(`widget_cache_${key}`);
        if (cached) {
            const { data, timestamp } = JSON.parse(cached);
            // Check if cache is still valid (30 minutes)
            if (Date.now() - timestamp < 30 * 60 * 1000) {
                return data;
            }
        }
        return null;
    }

    setCachedData(key, data) {
        localStorage.setItem(`widget_cache_${key}`, JSON.stringify({
            data,
            timestamp: Date.now()
        }));
    }

    // Widget Settings
    async getWidgetSettings(widgetId) {
        return this.fetchData(`/dashboard/widgets/${widgetId}/settings`);
    }

    async updateWidgetSettings(widgetId, settings) {
        return this.fetchData(`/dashboard/widgets/${widgetId}/settings`, {
            method: 'PUT',
            body: JSON.stringify(settings)
        });
    }

    // Error Handling
    handleError(error) {
        // Log error to monitoring service
        console.error('Widget Service Error:', error);

        // Show user-friendly error message
        const message = this.getErrorMessage(error);
        this.showErrorNotification(message);

        throw error;
    }

    getErrorMessage(error) {
        if (error.response) {
            return error.response.data.message || 'An error occurred while fetching data';
        }
        return error.message || 'Network error occurred';
    }

    showErrorNotification(message) {
        // Using SweetAlert2 for notifications
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
    }

    // Data Transformation Utilities
    transformTicketData(data) {
        return {
            labels: data.map(item => item.date),
            datasets: [{
                label: 'Ticket Sales',
                data: data.map(item => item.sales),
                borderColor: '#4361ee',
                tension: 0.4
            }]
        };
    }

    transformAttendeeData(data) {
        return {
            demographics: this.transformDemographicData(data.demographics),
            trends: this.transformTrendData(data.trends)
        };
    }

    transformDemographicData(data) {
        return {
            labels: Object.keys(data),
            datasets: [{
                data: Object.values(data),
                backgroundColor: [
                    '#4361ee',
                    '#3f37c9',
                    '#f72585',
                    '#4cc9f0',
                    '#560bad'
                ]
            }]
        };
    }

    transformTrendData(data) {
        return {
            labels: data.map(item => item.date),
            datasets: [{
                label: 'Registrations',
                data: data.map(item => item.count),
                borderColor: '#4361ee',
                tension: 0.4
            }]
        };
    }
}

// Export singleton instance
export const widgetService = new WidgetService(); 