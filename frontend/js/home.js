// Initialize Home Page
document.addEventListener('DOMContentLoaded', function() {
    loadOverviewStats();
    loadRecentActivity();
    loadUpcomingEvents();
    setupEventListeners();
    initializeNotifications();
});

// Setup Event Listeners
function setupEventListeners() {
    // Logout Button
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    // Quick Action Buttons Hover Effects
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.classList.add('btn-hover-effect');
        });
        btn.addEventListener('mouseleave', function() {
            this.classList.remove('btn-hover-effect');
        });
    });
}

// Load Overview Statistics
async function loadOverviewStats() {
    try {
        const response = await fetch('/api/overview/stats');
        const stats = await response.json();

        // Update overview cards
        document.getElementById('totalEvents').textContent = stats.totalEvents;
        document.getElementById('totalRevenue').textContent = formatCurrency(stats.totalRevenue);
        document.getElementById('totalAttendees').textContent = formatNumber(stats.totalAttendees);
        document.getElementById('ticketsSold').textContent = formatNumber(stats.ticketsSold);

        // Animate numbers
        animateNumbers();
    } catch (error) {
        console.error('Error loading overview stats:', error);
        showToast('Failed to load overview statistics', 'error');
    }
}

// Load Recent Activity
async function loadRecentActivity() {
    try {
        const response = await fetch('/api/activity/recent');
        const activities = await response.json();
        
        const activityList = document.getElementById('recentActivity');
        activityList.innerHTML = activities.map(activity => `
            <div class="list-group-item">
                <div class="d-flex w-100 justify-content-between">
                    <div>
                        <i class="fas ${getActivityIcon(activity.type)} text-${getActivityColor(activity.type)}"></i>
                        <span class="ms-2">${activity.description}</span>
                    </div>
                    <small class="text-muted">${formatTimestamp(activity.timestamp)}</small>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading recent activity:', error);
        showToast('Failed to load recent activity', 'error');
    }
}

// Load Upcoming Events
async function loadUpcomingEvents() {
    try {
        const response = await fetch('/api/events/upcoming');
        const events = await response.json();
        
        const eventsList = document.getElementById('upcomingEvents');
        eventsList.innerHTML = events.map(event => `
            <div class="list-group-item">
                <div class="d-flex w-100 justify-content-between align-items-center">
                    <div>
                        <h6 class="mb-1">${event.name}</h6>
                        <small class="text-muted">
                            <i class="fas fa-calendar-alt"></i> ${formatDate(event.date)}
                            <i class="fas fa-map-marker-alt ms-2"></i> ${event.location}
                        </small>
                    </div>
                    <div>
                        <span class="badge bg-${getEventStatusColor(event.status)}">
                            ${event.status}
                        </span>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading upcoming events:', error);
        showToast('Failed to load upcoming events', 'error');
    }
}

// Initialize Notifications
function initializeNotifications() {
    updateNotificationBadge();
    // Set up WebSocket connection for real-time notifications
    setupNotificationWebSocket();
}

// Helper Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatNumber(number) {
    return new Intl.NumberFormat('en-US').format(number);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) { // Less than 1 minute
        return 'Just now';
    } else if (diff < 3600000) { // Less than 1 hour
        const minutes = Math.floor(diff / 60000);
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diff < 86400000) { // Less than 1 day
        const hours = Math.floor(diff / 3600000);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
        return formatDate(timestamp);
    }
}

function getActivityIcon(type) {
    const icons = {
        'ticket': 'fa-ticket-alt',
        'attendee': 'fa-user',
        'payment': 'fa-dollar-sign',
        'event': 'fa-calendar-alt',
        'system': 'fa-cog'
    };
    return icons[type] || 'fa-info-circle';
}

function getActivityColor(type) {
    const colors = {
        'ticket': 'primary',
        'attendee': 'success',
        'payment': 'info',
        'event': 'warning',
        'system': 'secondary'
    };
    return colors[type] || 'primary';
}

function getEventStatusColor(status) {
    const colors = {
        'upcoming': 'primary',
        'in-progress': 'success',
        'completed': 'secondary',
        'cancelled': 'danger'
    };
    return colors[status.toLowerCase()] || 'primary';
}

// Animate Numbers
function animateNumbers() {
    const elements = document.querySelectorAll('[id^="total"], #ticketsSold');
    elements.forEach(element => {
        const target = parseInt(element.textContent.replace(/[^0-9]/g, ''));
        let current = 0;
        const increment = target / 30; // Animate over 30 steps
        const interval = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(interval);
            }
            element.textContent = element.id === 'totalRevenue' 
                ? formatCurrency(current) 
                : formatNumber(Math.floor(current));
        }, 50);
    });
}

// WebSocket Setup for Real-time Notifications
function setupNotificationWebSocket() {
    const ws = new WebSocket('ws://your-websocket-server-url');
    
    ws.onmessage = function(event) {
        const notification = JSON.parse(event.data);
        updateNotificationBadge();
        showToast(notification.message, notification.type);
    };

    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
    };

    ws.onclose = function() {
        // Attempt to reconnect after 5 seconds
        setTimeout(setupNotificationWebSocket, 5000);
    };
}

// Update Notification Badge
async function updateNotificationBadge() {
    try {
        const response = await fetch('/api/notifications/unread-count');
        const { count } = await response.json();
        
        const badge = document.querySelector('.notification-badge');
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline' : 'none';
    } catch (error) {
        console.error('Error updating notification badge:', error);
    }
}

// Logout Handler
async function handleLogout() {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST'
        });
        
        if (response.ok) {
            window.location.href = '/login.html';
        } else {
            throw new Error('Logout failed');
        }
    } catch (error) {
        console.error('Error during logout:', error);
        showToast('Failed to logout', 'error');
    }
}

// Toast Notification
function showToast(message, type = 'info') {
    const toastContainer = document.createElement('div');
    toastContainer.style.position = 'fixed';
    toastContainer.style.top = '20px';
    toastContainer.style.right = '20px';
    toastContainer.style.zIndex = '1050';

    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type}`;
    toast.role = 'alert';
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;

    toastContainer.appendChild(toast);
    document.body.appendChild(toastContainer);

    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();

    toast.addEventListener('hidden.bs.toast', () => {
        toastContainer.remove();
    });
} 