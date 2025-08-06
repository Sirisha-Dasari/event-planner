// Initialize Notifications Page
let currentPage = 1;
let isLoading = false;
let hasMoreNotifications = true;

document.addEventListener('DOMContentLoaded', function() {
    loadNotifications();
    setupEventListeners();
    loadNotificationSettings();
});

// Setup Event Listeners
function setupEventListeners() {
    // Mark All as Read Button
    document.getElementById('markAllReadBtn').addEventListener('click', markAllAsRead);

    // Notification Settings Button
    document.getElementById('notificationSettingsBtn').addEventListener('click', function() {
        $('#notificationSettingsModal').modal('show');
    });

    // Save Settings Button
    document.getElementById('saveSettingsBtn').addEventListener('click', saveNotificationSettings);

    // Filter Buttons
    document.querySelectorAll('input[name="notifFilter"]').forEach(radio => {
        radio.addEventListener('change', function() {
            currentPage = 1;
            hasMoreNotifications = true;
            loadNotifications(true);
        });
    });

    // Search Input
    let searchTimeout;
    document.getElementById('searchNotifications').addEventListener('input', function(e) {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            currentPage = 1;
            hasMoreNotifications = true;
            loadNotifications(true);
        }, 500);
    });

    // Load More Button
    document.getElementById('loadMoreBtn').addEventListener('click', function() {
        if (!isLoading && hasMoreNotifications) {
            currentPage++;
            loadNotifications(false);
        }
    });

    // Notification Actions
    document.getElementById('notificationsList').addEventListener('click', function(e) {
        const button = e.target.closest('button');
        if (!button) return;

        const notificationId = button.closest('.notification').dataset.id;
        const action = button.dataset.action;

        if (action === 'mark-read') {
            markAsRead(notificationId);
        } else if (action === 'delete') {
            deleteNotification(notificationId);
        }
    });

    // Infinite Scroll
    window.addEventListener('scroll', function() {
        if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
            if (!isLoading && hasMoreNotifications) {
                currentPage++;
                loadNotifications(false);
            }
        }
    });
}

// Load Notifications
async function loadNotifications(reset = false) {
    if (isLoading) return;
    isLoading = true;

    const filter = document.querySelector('input[name="notifFilter"]:checked').id;
    const search = document.getElementById('searchNotifications').value;
    const notificationsList = document.getElementById('notificationsList');

    if (reset) {
        notificationsList.innerHTML = '';
    }

    try {
        const response = await fetch(`/api/notifications?page=${currentPage}&filter=${filter}&search=${search}`);
        const data = await response.json();

        hasMoreNotifications = data.hasMore;
        document.getElementById('loadMoreBtn').style.display = hasMoreNotifications ? 'block' : 'none';

        renderNotifications(data.notifications, reset);
    } catch (error) {
        console.error('Error loading notifications:', error);
        showToast('Failed to load notifications', 'error');
    } finally {
        isLoading = false;
    }
}

// Render Notifications
function renderNotifications(notifications, reset = false) {
    const notificationsList = document.getElementById('notificationsList');
    
    const notificationsHTML = notifications.map(notification => `
        <div class="list-group-item notification ${notification.unread ? 'unread' : ''}" data-id="${notification.id}">
            <div class="d-flex w-100 justify-content-between align-items-center">
                <div class="notification-content">
                    <div class="notification-icon bg-${getNotificationColor(notification.type)}">
                        <i class="fas ${getNotificationIcon(notification.type)}"></i>
                    </div>
                    <div class="notification-text">
                        <h6 class="mb-1">${notification.title}</h6>
                        <p class="mb-1">${notification.message}</p>
                        <small class="text-muted">${formatTimestamp(notification.timestamp)}</small>
                    </div>
                </div>
                <div class="notification-actions">
                    ${notification.unread ? `
                        <button class="btn btn-sm btn-link" data-action="mark-read">
                            <i class="fas fa-check"></i>
                        </button>
                    ` : ''}
                    <button class="btn btn-sm btn-link" data-action="delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    if (reset) {
        notificationsList.innerHTML = notificationsHTML;
    } else {
        notificationsList.insertAdjacentHTML('beforeend', notificationsHTML);
    }
}

// Notification Actions
async function markAsRead(notificationId) {
    try {
        const response = await fetch(`/api/notifications/${notificationId}/read`, {
            method: 'POST'
        });

        if (response.ok) {
            const notification = document.querySelector(`.notification[data-id="${notificationId}"]`);
            notification.classList.remove('unread');
            notification.querySelector('[data-action="mark-read"]').remove();
            updateUnreadCount();
        } else {
            throw new Error('Failed to mark notification as read');
        }
    } catch (error) {
        console.error('Error marking notification as read:', error);
        showToast('Failed to mark notification as read', 'error');
    }
}

async function markAllAsRead() {
    try {
        const response = await fetch('/api/notifications/mark-all-read', {
            method: 'POST'
        });

        if (response.ok) {
            document.querySelectorAll('.notification.unread').forEach(notification => {
                notification.classList.remove('unread');
                notification.querySelector('[data-action="mark-read"]')?.remove();
            });
            updateUnreadCount();
            showToast('All notifications marked as read', 'success');
        } else {
            throw new Error('Failed to mark all notifications as read');
        }
    } catch (error) {
        console.error('Error marking all notifications as read:', error);
        showToast('Failed to mark all notifications as read', 'error');
    }
}

async function deleteNotification(notificationId) {
    try {
        const response = await fetch(`/api/notifications/${notificationId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            const notification = document.querySelector(`.notification[data-id="${notificationId}"]`);
            notification.remove();
            showToast('Notification deleted', 'success');
        } else {
            throw new Error('Failed to delete notification');
        }
    } catch (error) {
        console.error('Error deleting notification:', error);
        showToast('Failed to delete notification', 'error');
    }
}

// Settings Management
async function loadNotificationSettings() {
    try {
        const response = await fetch('/api/notifications/settings');
        const settings = await response.json();
        
        // Populate email notification settings
        document.getElementById('emailEventUpdates').checked = settings.email.eventUpdates;
        document.getElementById('emailRegistrations').checked = settings.email.registrations;
        document.getElementById('emailPayments').checked = settings.email.payments;

        // Populate push notification settings
        document.getElementById('pushEventUpdates').checked = settings.push.eventUpdates;
        document.getElementById('pushRegistrations').checked = settings.push.registrations;
        document.getElementById('pushPayments').checked = settings.push.payments;

        // Populate display settings
        document.getElementById('displayDuration').value = settings.display.duration;
        document.getElementById('maxNotifications').value = settings.display.maxNotifications;
    } catch (error) {
        console.error('Error loading notification settings:', error);
        showToast('Failed to load notification settings', 'error');
    }
}

async function saveNotificationSettings() {
    const settings = {
        email: {
            eventUpdates: document.getElementById('emailEventUpdates').checked,
            registrations: document.getElementById('emailRegistrations').checked,
            payments: document.getElementById('emailPayments').checked
        },
        push: {
            eventUpdates: document.getElementById('pushEventUpdates').checked,
            registrations: document.getElementById('pushRegistrations').checked,
            payments: document.getElementById('pushPayments').checked
        },
        display: {
            duration: parseInt(document.getElementById('displayDuration').value),
            maxNotifications: parseInt(document.getElementById('maxNotifications').value)
        }
    };

    try {
        const response = await fetch('/api/notifications/settings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(settings)
        });

        if (response.ok) {
            $('#notificationSettingsModal').modal('hide');
            showToast('Notification settings saved', 'success');
        } else {
            throw new Error('Failed to save settings');
        }
    } catch (error) {
        console.error('Error saving notification settings:', error);
        showToast('Failed to save notification settings', 'error');
    }
}

// Helper Functions
function getNotificationColor(type) {
    const colors = {
        event: 'primary',
        payment: 'success',
        system: 'info',
        alert: 'danger'
    };
    return colors[type] || 'secondary';
}

function getNotificationIcon(type) {
    const icons = {
        event: 'fa-calendar-alt',
        payment: 'fa-dollar-sign',
        system: 'fa-cog',
        alert: 'fa-exclamation-circle'
    };
    return icons[type] || 'fa-bell';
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
    } else if (diff < 604800000) { // Less than 1 week
        const days = Math.floor(diff / 86400000);
        return `${days} day${days > 1 ? 's' : ''} ago`;
    } else {
        return date.toLocaleDateString();
    }
}

function updateUnreadCount() {
    const unreadCount = document.querySelectorAll('.notification.unread').length;
    // Update the unread count in the navigation bar or wherever it's displayed
    const unreadBadge = document.querySelector('.notification-badge');
    if (unreadBadge) {
        unreadBadge.textContent = unreadCount;
        unreadBadge.style.display = unreadCount > 0 ? 'block' : 'none';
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