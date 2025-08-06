// Initialize User Profile Page
let cropper;
document.addEventListener('DOMContentLoaded', function() {
    loadUserProfile();
    setupEventListeners();
    populateTimezones();
});

// Load User Profile Data
async function loadUserProfile() {
    try {
        const response = await fetch('/api/user/profile');
        const profile = await response.json();
        populateProfileData(profile);
    } catch (error) {
        console.error('Error loading user profile:', error);
        showToast('Failed to load user profile', 'error');
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Edit Profile Button
    document.getElementById('editProfileBtn').addEventListener('click', enableProfileEdit);
    
    // Cancel Edit Button
    document.getElementById('cancelEditBtn').addEventListener('click', disableProfileEdit);
    
    // Profile Form
    document.getElementById('profileForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveProfileChanges(new FormData(this));
    });

    // Security Form
    document.getElementById('securityForm').addEventListener('submit', function(e) {
        e.preventDefault();
        changePassword(new FormData(this));
    });

    // Change Photo Button
    document.getElementById('changePhotoBtn').addEventListener('click', function() {
        $('#changePhotoModal').modal('show');
    });

    // Photo Input Change
    document.getElementById('photoInput').addEventListener('change', function(e) {
        if (e.target.files && e.target.files[0]) {
            initializeCropper(e.target.files[0]);
        }
    });

    // Save Cropped Image Button
    document.getElementById('saveCroppedImageBtn').addEventListener('click', saveCroppedImage);

    // View Activity Button
    document.getElementById('viewActivityBtn').addEventListener('click', function() {
        loadActivityHistory();
        $('#activityModal').modal('show');
    });

    // 2FA Toggle
    document.getElementById('enable2FA').addEventListener('change', toggle2FA);

    // Notification Preferences
    document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        if (checkbox.id.startsWith('email') || checkbox.id.startsWith('push')) {
            checkbox.addEventListener('change', saveNotificationPreferences);
        }
    });
}

// Profile Edit Functions
function enableProfileEdit() {
    const form = document.getElementById('profileForm');
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.removeAttribute('readonly');
        input.removeAttribute('disabled');
    });
    document.getElementById('formButtons').style.display = 'block';
    document.getElementById('editProfileBtn').style.display = 'none';
}

function disableProfileEdit() {
    const form = document.getElementById('profileForm');
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.setAttribute('readonly', true);
        if (input.tagName === 'SELECT') {
            input.setAttribute('disabled', true);
        }
    });
    document.getElementById('formButtons').style.display = 'none';
    document.getElementById('editProfileBtn').style.display = 'block';
    loadUserProfile(); // Reset form to original values
}

// Save Functions
async function saveProfileChanges(formData) {
    try {
        const response = await fetch('/api/user/profile', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            showToast('Profile updated successfully', 'success');
            disableProfileEdit();
            loadUserProfile();
        } else {
            throw new Error('Failed to update profile');
        }
    } catch (error) {
        console.error('Error saving profile:', error);
        showToast('Failed to save profile changes', 'error');
    }
}

async function changePassword(formData) {
    try {
        const response = await fetch('/api/user/change-password', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            showToast('Password changed successfully', 'success');
            document.getElementById('securityForm').reset();
        } else {
            throw new Error('Failed to change password');
        }
    } catch (error) {
        console.error('Error changing password:', error);
        showToast('Failed to change password', 'error');
    }
}

// Profile Photo Functions
function initializeCropper(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const cropperImage = document.getElementById('cropperImage');
        cropperImage.src = e.target.result;
        document.getElementById('cropperContainer').style.display = 'block';
        
        if (cropper) {
            cropper.destroy();
        }
        
        cropper = new Cropper(cropperImage, {
            aspectRatio: 1,
            viewMode: 1,
            dragMode: 'move',
            autoCropArea: 1,
            restore: false,
            guides: true,
            center: true,
            highlight: false,
            cropBoxMovable: true,
            cropBoxResizable: true,
            toggleDragModeOnDblclick: false
        });
    };
    reader.readAsDataURL(file);
}

async function saveCroppedImage() {
    if (!cropper) return;

    try {
        const canvas = cropper.getCroppedCanvas();
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg'));
        const formData = new FormData();
        formData.append('photo', blob, 'profile.jpg');

        const response = await fetch('/api/user/profile-photo', {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            const result = await response.json();
            document.getElementById('profileImage').src = result.photoUrl;
            $('#changePhotoModal').modal('hide');
            showToast('Profile photo updated successfully', 'success');
        } else {
            throw new Error('Failed to update profile photo');
        }
    } catch (error) {
        console.error('Error saving profile photo:', error);
        showToast('Failed to update profile photo', 'error');
    }
}

// Activity History
async function loadActivityHistory() {
    try {
        const response = await fetch('/api/user/activity');
        const activities = await response.json();
        
        const activityList = document.getElementById('activityList');
        activityList.innerHTML = activities.map(activity => `
            <div class="list-group-item">
                <div class="d-flex w-100 justify-content-between">
                    <h6 class="mb-1">${activity.action}</h6>
                    <small>${formatDate(activity.timestamp)}</small>
                </div>
                <p class="mb-1">${activity.description}</p>
                <small class="text-muted">${activity.details}</small>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading activity history:', error);
        showToast('Failed to load activity history', 'error');
    }
}

// Security Functions
async function toggle2FA(event) {
    try {
        const response = await fetch('/api/user/2fa', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ enabled: event.target.checked })
        });
        
        if (response.ok) {
            showToast(`Two-factor authentication ${event.target.checked ? 'enabled' : 'disabled'}`, 'success');
        } else {
            throw new Error('Failed to update 2FA settings');
        }
    } catch (error) {
        console.error('Error toggling 2FA:', error);
        showToast('Failed to update 2FA settings', 'error');
        event.target.checked = !event.target.checked; // Revert the toggle
    }
}

// Helper Functions
function populateProfileData(profile) {
    // Update profile information
    document.querySelector('input[name="firstName"]').value = profile.firstName;
    document.querySelector('input[name="lastName"]').value = profile.lastName;
    document.querySelector('input[name="email"]').value = profile.email;
    document.querySelector('input[name="phone"]').value = profile.phone;
    document.querySelector('textarea[name="bio"]').value = profile.bio;
    document.querySelector('input[name="location"]').value = profile.location;
    document.querySelector('select[name="timezone"]').value = profile.timezone;
    document.querySelector('select[name="language"]').value = profile.language;
    document.querySelector('select[name="dateFormat"]').value = profile.dateFormat;

    // Update profile image
    if (profile.photoUrl) {
        document.getElementById('profileImage').src = profile.photoUrl;
    }

    // Update quick stats
    document.getElementById('eventsCreated').textContent = profile.stats.eventsCreated;
    document.getElementById('totalRevenue').textContent = formatCurrency(profile.stats.totalRevenue);
    document.getElementById('avgRating').textContent = `${profile.stats.averageRating}/5`;

    // Update notification preferences
    document.getElementById('emailNewEvent').checked = profile.notifications.emailNewEvent;
    document.getElementById('emailReminders').checked = profile.notifications.emailReminders;
    document.getElementById('emailMarketing').checked = profile.notifications.emailMarketing;
    document.getElementById('pushNewEvent').checked = profile.notifications.pushNewEvent;
    document.getElementById('pushReminders').checked = profile.notifications.pushReminders;

    // Update security settings
    document.getElementById('enable2FA').checked = profile.security.twoFactorEnabled;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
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