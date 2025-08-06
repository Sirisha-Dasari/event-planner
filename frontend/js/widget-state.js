class WidgetStateManager {
    constructor() {
        this.states = new Map();
        this.listeners = new Map();
        this.websockets = new Map();
        this.widgetService = window.widgetService;
        this.initializeState();
    }

    // Initialize default state for all widgets
    async initializeState() {
        const defaultWidgets = [
            'taskWidget',
            'weatherWidget',
            'ticketWidget',
            'attendeeWidget'
        ];

        defaultWidgets.forEach(widgetId => {
            this.states.set(widgetId, {
                data: null,
                loading: false,
                error: null,
                settings: this.loadWidgetSettings(widgetId),
                lastUpdated: null
            });
        });

        // Load initial data for all widgets
        await this.loadAllWidgetData();
    }

    // State Management
    getState(widgetId) {
        return this.states.get(widgetId);
    }

    setState(widgetId, newState) {
        const currentState = this.states.get(widgetId);
        const updatedState = { ...currentState, ...newState };
        this.states.set(widgetId, updatedState);
        this.notifyListeners(widgetId, updatedState);
    }

    // Widget Data Loading
    async loadAllWidgetData() {
        const promises = Array.from(this.states.keys()).map(widgetId => 
            this.loadWidgetData(widgetId)
        );
        await Promise.allSettled(promises);
    }

    async loadWidgetData(widgetId) {
        try {
            this.setState(widgetId, { loading: true, error: null });

            // Check cache first
            const cachedData = this.widgetService.getCachedData(widgetId);
            if (cachedData) {
                this.setState(widgetId, { 
                    data: cachedData,
                    loading: false,
                    lastUpdated: new Date()
                });
                return;
            }

            // Fetch fresh data
            const data = await this.fetchWidgetData(widgetId);
            this.widgetService.setCachedData(widgetId, data);
            
            this.setState(widgetId, {
                data,
                loading: false,
                lastUpdated: new Date()
            });
        } catch (error) {
            this.setState(widgetId, {
                loading: false,
                error: error.message
            });
        }
    }

    async fetchWidgetData(widgetId) {
        const settings = this.getState(widgetId).settings;
        
        switch(widgetId) {
            case 'taskWidget':
                return await this.widgetService.getTaskData();
            case 'weatherWidget':
                return await this.widgetService.getWeatherData(settings.location);
            case 'ticketWidget':
                return await this.widgetService.getTicketSalesData(
                    settings.eventId,
                    settings.timeframe
                );
            case 'attendeeWidget':
                return await this.widgetService.getAttendeeAnalytics(
                    settings.eventId,
                    settings.filters
                );
            default:
                throw new Error(`Unknown widget type: ${widgetId}`);
        }
    }

    // Real-time Updates
    setupRealtimeUpdates(widgetId) {
        if (this.websockets.has(widgetId)) {
            return;
        }

        const cleanup = this.widgetService.setupRealtimeUpdates(
            widgetId,
            (data) => this.handleRealtimeUpdate(widgetId, data)
        );

        this.websockets.set(widgetId, cleanup);
    }

    handleRealtimeUpdate(widgetId, data) {
        const currentState = this.getState(widgetId);
        
        // Merge new data with existing data based on widget type
        const updatedData = this.mergeWidgetData(
            widgetId,
            currentState.data,
            data
        );

        this.setState(widgetId, {
            data: updatedData,
            lastUpdated: new Date()
        });
    }

    mergeWidgetData(widgetId, currentData, newData) {
        switch(widgetId) {
            case 'taskWidget':
                return this.mergeTaskData(currentData, newData);
            case 'ticketWidget':
                return this.mergeTicketData(currentData, newData);
            default:
                return newData;
        }
    }

    // Widget Settings
    loadWidgetSettings(widgetId) {
        const savedSettings = localStorage.getItem(`widget_settings_${widgetId}`);
        return savedSettings ? JSON.parse(savedSettings) : this.getDefaultSettings(widgetId);
    }

    async updateWidgetSettings(widgetId, newSettings) {
        try {
            await this.widgetService.updateWidgetSettings(widgetId, newSettings);
            
            const currentState = this.getState(widgetId);
            const updatedSettings = { ...currentState.settings, ...newSettings };
            
            localStorage.setItem(
                `widget_settings_${widgetId}`,
                JSON.stringify(updatedSettings)
            );

            this.setState(widgetId, { settings: updatedSettings });
            await this.loadWidgetData(widgetId);
        } catch (error) {
            console.error('Error updating widget settings:', error);
            throw error;
        }
    }

    getDefaultSettings(widgetId) {
        const defaults = {
            taskWidget: {
                sortBy: 'dueDate',
                showCompleted: true
            },
            weatherWidget: {
                location: 'New York',
                unit: 'celsius'
            },
            ticketWidget: {
                eventId: null,
                timeframe: 'weekly',
                chartType: 'line'
            },
            attendeeWidget: {
                eventId: null,
                filters: {
                    dateRange: 'all',
                    demographic: 'all'
                }
            }
        };
        return defaults[widgetId] || {};
    }

    // Observer Pattern Implementation
    subscribe(widgetId, callback) {
        if (!this.listeners.has(widgetId)) {
            this.listeners.set(widgetId, new Set());
        }
        this.listeners.get(widgetId).add(callback);

        // Return unsubscribe function
        return () => {
            this.listeners.get(widgetId).delete(callback);
        };
    }

    notifyListeners(widgetId, state) {
        if (this.listeners.has(widgetId)) {
            this.listeners.get(widgetId).forEach(callback => callback(state));
        }
    }

    // Cleanup
    cleanup() {
        // Close all WebSocket connections
        this.websockets.forEach(cleanup => cleanup());
        this.websockets.clear();

        // Clear all listeners
        this.listeners.clear();
    }

    // Data Merging Utilities
    mergeTaskData(currentData, newData) {
        if (!currentData) return newData;
        
        const taskMap = new Map(currentData.map(task => [task.id, task]));
        newData.forEach(task => taskMap.set(task.id, task));
        
        return Array.from(taskMap.values());
    }

    mergeTicketData(currentData, newData) {
        if (!currentData) return newData;
        
        return {
            ...currentData,
            sales: [...currentData.sales, ...newData.sales],
            totalSales: currentData.totalSales + newData.totalSales
        };
    }
}

// Export singleton instance
export const widgetStateManager = new WidgetStateManager(); 