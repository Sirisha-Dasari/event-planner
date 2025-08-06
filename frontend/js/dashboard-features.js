class DashboardFeatures {
    constructor() {
        this.charts = {};
        this.dataRefreshInterval = 30000; // 30 seconds
        this.initializeFeatures();
    }

    async initializeFeatures() {
        this.setupCharts();
        this.setupEventListeners();
        this.initializeDataRefresh();
        await this.loadDashboardData();
        this.setupSearchAndFilters();
        this.setupNotifications();
    }

    setupCharts() {
        // Revenue Chart
        this.charts.revenue = new ApexCharts(document.getElementById('revenueChart'), {
            chart: {
                type: 'area',
                height: 350,
                toolbar: {
                    show: true
                },
                animations: {
                    enabled: true,
                    easing: 'easeinout',
                    speed: 800
                }
            },
            series: [{
                name: 'Revenue',
                data: []
            }],
            xaxis: {
                type: 'datetime'
            },
            yaxis: {
                labels: {
                    formatter: (value) => `$${value.toFixed(2)}`
                }
            },
            tooltip: {
                x: {
                    format: 'dd MMM yyyy'
                }
            },
            fill: {
                type: 'gradient',
                gradient: {
                    shadeIntensity: 1,
                    opacityFrom: 0.7,
                    opacityTo: 0.9,
                    stops: [0, 90, 100]
                }
            }
        });
        this.charts.revenue.render();

        // Events Chart
        this.charts.events = new ApexCharts(document.getElementById('eventsChart'), {
            chart: {
                type: 'bar',
                height: 100,
                sparkline: {
                    enabled: true
                }
            },
            series: [{
                name: 'Events',
                data: []
            }],
            colors: ['#4361ee']
        });
        this.charts.events.render();

        // Attendees Chart
        this.setupAttendeeAnalytics();
    }

    setupAttendeeAnalytics() {
        this.charts.attendees = new ApexCharts(document.getElementById('attendeeChart'), {
            chart: {
                type: 'donut',
                height: 350
            },
            series: [],
            labels: ['New', 'Returning', 'VIP'],
            colors: ['#4361ee', '#3f37c9', '#f72585'],
            responsive: [{
                breakpoint: 480,
                options: {
                    chart: {
                        width: 200
                    },
                    legend: {
                        position: 'bottom'
                    }
                }
            }]
        });
        this.charts.attendees.render();
    }

    setupEventListeners() {
        // Quick Event Creation
        document.querySelector('#quickEventForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleQuickEventCreation(e.target);
        });

        // Date Range Filter
        document.querySelector('#dateRangeFilter')?.addEventListener('change', (e) => {
            this.filterDashboardData(e.target.value);
        });

        // Search
        document.querySelector('#dashboardSearch')?.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Notification Settings
        document.querySelector('#notificationSettings')?.addEventListener('click', () => {
            this.showNotificationSettings();
        });
    }

    async loadDashboardData() {
        try {
            const response = await fetch('/api/dashboard/data');
            const data = await response.json();
            
            this.updateDashboardMetrics(data);
            this.updateCharts(data);
            this.updateRecentActivity(data.recentActivity);
            this.updateUpcomingEvents(data.upcomingEvents);
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showErrorMessage('Failed to load dashboard data');
        }
    }

    updateDashboardMetrics(data) {
        // Update total events
        document.getElementById('totalEvents').textContent = data.totalEvents;
        document.getElementById('eventsTrend').textContent = `${data.eventsTrend}%`;

        // Update other metrics
        this.updateMetricCard('revenue', data.revenue);
        this.updateMetricCard('attendees', data.attendees);
        this.updateMetricCard('satisfaction', data.satisfaction);
    }

    updateMetricCard(metric, data) {
        const card = document.querySelector(`#${metric}Card`);
        if (!card) return;

        const value = card.querySelector('.metric-value');
        const trend = card.querySelector('.metric-trend');
        const icon = trend.querySelector('i');

        value.textContent = this.formatMetricValue(data.value, metric);
        trend.textContent = `${Math.abs(data.trend)}%`;
        
        if (data.trend > 0) {
            trend.classList.add('positive');
            icon.classList.add('fa-arrow-up');
        } else {
            trend.classList.add('negative');
            icon.classList.add('fa-arrow-down');
        }
    }

    updateCharts(data) {
        // Update Revenue Chart
        this.charts.revenue.updateSeries([{
            data: data.revenueData
        }]);

        // Update Events Chart
        this.charts.events.updateSeries([{
            data: data.eventsData
        }]);

        // Update Attendees Chart
        this.charts.attendees.updateSeries(data.attendeesData);
    }

    updateRecentActivity(activities) {
        const container = document.getElementById('recentActivities');
        if (!container) return;

        container.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon ${activity.type}">
                    <i class="fas ${this.getActivityIcon(activity.type)}"></i>
                </div>
                <div class="activity-details">
                    <p>${activity.description}</p>
                    <small>${this.formatTimeAgo(activity.timestamp)}</small>
                </div>
            </div>
        `).join('');
    }

    updateUpcomingEvents(events) {
        const container = document.getElementById('upcomingEventsList');
        if (!container) return;

        container.innerHTML = events.map(event => `
            <div class="upcoming-event">
                <div class="event-date">
                    <span class="day">${new Date(event.date).getDate()}</span>
                    <span class="month">${new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                </div>
                <div class="event-details">
                    <h6>${event.title}</h6>
                    <p><i class="fas fa-map-marker-alt"></i> ${event.location}</p>
                    <div class="event-stats">
                        <span><i class="fas fa-users"></i> ${event.attendees}</span>
                        <span><i class="fas fa-ticket-alt"></i> ${event.ticketsSold}/${event.totalTickets}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Utility Methods
    formatMetricValue(value, type) {
        switch (type) {
            case 'revenue':
                return new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD'
                }).format(value);
            case 'satisfaction':
                return `${value}%`;
            default:
                return new Intl.NumberFormat().format(value);
        }
    }

    getActivityIcon(type) {
        const icons = {
            event: 'fa-calendar-plus',
            registration: 'fa-user-plus',
            payment: 'fa-dollar-sign',
            update: 'fa-sync'
        };
        return icons[type] || 'fa-info-circle';
    }

    formatTimeAgo(timestamp) {
        const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);
        const intervals = {
            year: 31536000,
            month: 2592000,
            week: 604800,
            day: 86400,
            hour: 3600,
            minute: 60
        };

        for (const [unit, secondsInUnit] of Object.entries(intervals)) {
            const interval = Math.floor(seconds / secondsInUnit);
            if (interval >= 1) {
                return `${interval} ${unit}${interval === 1 ? '' : 's'} ago`;
            }
        }
        return 'Just now';
    }

    // Error Handling
    showErrorMessage(message) {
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
}

// Initialize dashboard features
const dashboardFeatures = new DashboardFeatures(); 