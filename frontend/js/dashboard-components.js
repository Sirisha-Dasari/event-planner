// Widget Component Class
class DashboardWidget {
    constructor(id, title, type) {
        this.id = id;
        this.title = title;
        this.type = type;
        this.element = null;
    }

    // Create Widget HTML
    render() {
        const widget = document.createElement('div');
        widget.id = this.id;
        widget.className = 'widget';
        widget.innerHTML = `
            <div class="widget-header">
                <h5 class="widget-title">${this.title}</h5>
                <div class="widget-controls">
                    <button class="widget-refresh" title="Refresh">
                        <i class="fas fa-sync-alt"></i>
                    </button>
                    <button class="widget-settings" title="Settings">
                        <i class="fas fa-cog"></i>
                    </button>
                    <button class="widget-minimize" title="Minimize">
                        <i class="fas fa-minus"></i>
                    </button>
                </div>
            </div>
            <div class="widget-content">
                <div class="widget-body"></div>
            </div>
        `;
        this.element = widget;
        return widget;
    }

    // Update Widget Content
    update(data) {
        if (!this.element) return;
        const body = this.element.querySelector('.widget-body');
        body.innerHTML = this.generateContent(data);
    }

    // Show Loading State
    showLoading() {
        if (!this.element) return;
        this.element.classList.add('loading');
    }

    // Hide Loading State
    hideLoading() {
        if (!this.element) return;
        this.element.classList.remove('loading');
    }
}

// Task List Widget
class TaskListWidget extends DashboardWidget {
    constructor() {
        super('taskWidget', 'Event Tasks', 'tasks');
    }

    generateContent(tasks) {
        return `
            <div class="task-list">
                ${tasks.map(task => `
                    <div class="task-item ${task.completed ? 'completed' : ''}">
                        <div class="task-checkbox">
                            <input type="checkbox" ${task.completed ? 'checked' : ''} 
                                   onchange="toggleTask('${task.id}')">
                        </div>
                        <div class="task-content">
                            <div class="task-title">${task.title}</div>
                            <div class="task-meta">
                                <span class="task-due">Due: ${formatDate(task.dueDate)}</span>
                                <span class="task-priority ${task.priority}">${task.priority}</span>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <button class="btn btn-primary btn-sm mt-3" onclick="addNewTask()">
                <i class="fas fa-plus"></i> Add Task
            </button>
        `;
    }
}

// Weather Widget
class WeatherWidget extends DashboardWidget {
    constructor() {
        super('weatherWidget', 'Event Weather', 'weather');
    }

    generateContent(data) {
        return `
            <div class="weather-container">
                <div class="current-weather">
                    <div class="weather-icon">
                        <i class="fas ${this.getWeatherIcon(data.condition)}"></i>
                    </div>
                    <div class="weather-info">
                        <div class="temperature">${data.temperature}°C</div>
                        <div class="condition">${data.condition}</div>
                        <div class="location">${data.location}</div>
                    </div>
                </div>
                <div class="weather-forecast">
                    ${data.forecast.map(day => `
                        <div class="forecast-day">
                            <div class="day">${day.date}</div>
                            <i class="fas ${this.getWeatherIcon(day.condition)}"></i>
                            <div class="temp">${day.temp}°C</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    getWeatherIcon(condition) {
        const icons = {
            'sunny': 'fa-sun',
            'cloudy': 'fa-cloud',
            'rainy': 'fa-cloud-rain',
            'stormy': 'fa-bolt',
            'snowy': 'fa-snowflake'
        };
        return icons[condition.toLowerCase()] || 'fa-cloud';
    }
}

// Ticket Sales Widget
class TicketSalesWidget extends DashboardWidget {
    constructor() {
        super('ticketWidget', 'Ticket Sales', 'tickets');
    }

    generateContent(data) {
        return `
            <div class="ticket-sales-container">
                <div class="ticket-summary">
                    <div class="ticket-stat">
                        <div class="stat-label">Total Sales</div>
                        <div class="stat-value">${formatCurrency(data.totalSales)}</div>
                        <div class="stat-trend ${data.salesTrend >= 0 ? 'up' : 'down'}">
                            <i class="fas fa-arrow-${data.salesTrend >= 0 ? 'up' : 'down'}"></i>
                            ${Math.abs(data.salesTrend)}%
                        </div>
                    </div>
                    <div class="ticket-stat">
                        <div class="stat-label">Tickets Sold</div>
                        <div class="stat-value">${data.ticketsSold}</div>
                        <div class="stat-trend ${data.ticketTrend >= 0 ? 'up' : 'down'}">
                            <i class="fas fa-arrow-${data.ticketTrend >= 0 ? 'up' : 'down'}"></i>
                            ${Math.abs(data.ticketTrend)}%
                        </div>
                    </div>
                </div>
                <div class="ticket-chart">
                    <canvas id="ticketSalesChart"></canvas>
                </div>
                <div class="ticket-types">
                    ${data.ticketTypes.map(type => `
                        <div class="ticket-type">
                            <div class="type-info">
                                <div class="type-name">${type.name}</div>
                                <div class="type-progress">
                                    <div class="progress">
                                        <div class="progress-bar" style="width: ${type.soldPercentage}%"></div>
                                    </div>
                                    <div class="progress-text">
                                        ${type.sold}/${type.total} sold
                                    </div>
                                </div>
                            </div>
                            <div class="type-price">${formatCurrency(type.price)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
}

// Attendee Analytics Widget
class AttendeeAnalyticsWidget extends DashboardWidget {
    constructor() {
        super('attendeeWidget', 'Attendee Analytics', 'analytics');
    }

    generateContent(data) {
        return `
            <div class="attendee-analytics">
                <div class="demographic-chart">
                    <canvas id="demographicChart"></canvas>
                </div>
                <div class="analytics-metrics">
                    <div class="metric">
                        <div class="metric-title">Gender Distribution</div>
                        <div class="metric-chart">
                            <canvas id="genderChart"></canvas>
                        </div>
                    </div>
                    <div class="metric">
                        <div class="metric-title">Age Groups</div>
                        <div class="metric-chart">
                            <canvas id="ageChart"></canvas>
                        </div>
                    </div>
                </div>
                <div class="attendance-trends">
                    <h6>Registration Trends</h6>
                    <div class="trend-chart">
                        <canvas id="trendChart"></canvas>
                    </div>
                </div>
            </div>
        `;
    }

    afterRender(data) {
        this.initializeCharts(data);
    }

    initializeCharts(data) {
        // Initialize all charts with their respective data
        this.initializeDemographicChart(data.demographics);
        this.initializeGenderChart(data.genderDistribution);
        this.initializeAgeChart(data.ageGroups);
        this.initializeTrendChart(data.trends);
    }
}

// Utility Functions
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Export Widgets
export {
    DashboardWidget,
    TaskListWidget,
    WeatherWidget,
    TicketSalesWidget,
    AttendeeAnalyticsWidget
}; 