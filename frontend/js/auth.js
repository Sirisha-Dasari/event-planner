// Global variables
const API_URL = "http://localhost:5000/api/auth";
let currentUser = null;

// Initialize authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    try {
        initializeAuthUI();
        checkAuthState();
    } catch (error) {
        console.error('Authentication initialization error:', error);
    }
});

// Check if user is logged in
async function checkAuthState() {
    const token = localStorage.getItem('token');
    
    if (token) {
        try {
            await getUserProfile();
        } catch (error) {
            console.error('Auth state check failed:', error);
            updateUIForUnauthenticatedUser();
        }
    } else {
        updateUIForUnauthenticatedUser();
    }
}

// Initialize UI elements
function initializeAuthUI() {
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const userProfileBtn = document.getElementById('userProfileBtn');
    
    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            window.location.href = '/pages/login.html';
        });
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    if (userProfileBtn) {
        userProfileBtn.addEventListener('click', () => {
            window.location.href = '/pages/profile.html';
        });
    }
}

// Handle logout
function handleLogout() {
    try {
        localStorage.removeItem('token');
        localStorage.removeItem('rememberMe');
        currentUser = null;
        
        showNotification('Logged out successfully', 'success');
        
        setTimeout(() => {
            window.location.href = '/index.html';
        }, 1500);
    } catch (error) {
        console.error('Logout error:', error);
        showNotification('Logout failed', 'error');
    }
}

// Update UI for logged-in user
function updateUIForAuthenticatedUser() {
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const userProfileBtn = document.getElementById('userProfileBtn');
    const userNameDisplay = document.getElementById('userNameDisplay');
    
    if (loginBtn) loginBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'block';
    if (userProfileBtn) userProfileBtn.style.display = 'block';
    if (userNameDisplay && currentUser) {
        userNameDisplay.textContent = currentUser.name;
        userNameDisplay.style.display = 'block';
    }
}

// Update UI for logged-out user
function updateUIForUnauthenticatedUser() {
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const userProfileBtn = document.getElementById('userProfileBtn');
    const userNameDisplay = document.getElementById('userNameDisplay');
    
    if (loginBtn) loginBtn.style.display = 'block';
    if (logoutBtn) logoutBtn.style.display = 'none';
    if (userProfileBtn) userProfileBtn.style.display = 'none';
    if (userNameDisplay) userNameDisplay.style.display = 'none';
}

// Get user profile
async function getUserProfile() {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            throw new Error('No token found');
        }

        const response = await fetch(`${API_URL}/user/profile`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 403) {
            handleLogout();
            throw new Error('Session expired');
        }

        const data = await response.json();
        currentUser = data;
        updateUIForAuthenticatedUser();
        return data;

    } catch (error) {
        console.error('Profile error:', error);
        if (error.message === 'Session expired') {
            showNotification('Session expired. Please login again.', 'error');
        }
        throw error;
    }
}

// Show notification
function showNotification(message, type = 'error') {
    // Clear any existing notifications first
    const existingAlerts = document.querySelectorAll('.alert-container .alert');
    existingAlerts.forEach(alert => alert.remove());
    
    let alertContainer = document.querySelector('.alert-container');
    
    if (!alertContainer) {
        alertContainer = document.createElement('div');
        alertContainer.className = 'alert-container position-fixed top-0 start-50 translate-middle-x';
        alertContainer.style.zIndex = '1050';
        alertContainer.style.marginTop = '20px';
        document.body.appendChild(alertContainer);
    }

    const alert = document.createElement('div');
    alert.className = `alert alert-${type === 'error' ? 'danger' : 'success'} alert-dismissible fade show`;
    alert.role = 'alert';
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;

    alertContainer.appendChild(alert);

    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Make functions available globally
window.handleLogout = handleLogout;
window.showNotification = showNotification;