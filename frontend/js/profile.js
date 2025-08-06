// Initialize AOS
AOS.init({
    duration: 1000,
    once: true
});

// Profile Image Upload
const profileImageContainer = document.querySelector('.profile-image-container');
const changePhotoBtn = document.querySelector('.change-photo-btn');
const profileImage = profileImageContainer.querySelector('img');

changePhotoBtn?.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = handleProfileImageUpload;
    input.click();
});

function handleProfileImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
        // Show loading state
        profileImage.style.opacity = '0.5';
        
        const reader = new FileReader();
        reader.onload = function(event) {
            // Update preview
            profileImage.src = event.target.result;
            profileImage.style.opacity = '1';
            
            // TODO: Upload to server
            uploadProfileImage(file);
        };
        reader.readAsDataURL(file);
    }
}

async function uploadProfileImage(file) {
    try {
        const formData = new FormData();
        formData.append('profile_image', file);

        // TODO: Replace with your API endpoint
        const response = await fetch('/api/profile/image', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error('Failed to upload image');

        showToast('Profile image updated successfully!', 'success');
    } catch (error) {
        console.error('Error uploading profile image:', error);
        showToast('Failed to update profile image', 'error');
    }
}

// Profile Form Handling
const profileForm = document.getElementById('profileForm');
profileForm?.addEventListener('submit', handleProfileUpdate);

async function handleProfileUpdate(e) {
    e.preventDefault();
    
    try {
        const formData = new FormData(profileForm);
        const profileData = Object.fromEntries(formData.entries());

        // Show loading state
        const submitBtn = profileForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Saving...';

        // TODO: Replace with your API endpoint
        const response = await fetch('/api/profile', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(profileData)
        });

        if (!response.ok) throw new Error('Failed to update profile');

        showToast('Profile updated successfully!', 'success');
    } catch (error) {
        console.error('Error updating profile:', error);
        showToast('Failed to update profile', 'error');
    } finally {
        // Reset button state
        const submitBtn = profileForm.querySelector('button[type="submit"]');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Save Changes';
    }
}

// Settings Form Handling
const settingsForm = document.getElementById('settingsForm');
settingsForm?.addEventListener('submit', handleSettingsUpdate);

async function handleSettingsUpdate(e) {
    e.preventDefault();
    
    try {
        const formData = new FormData(settingsForm);
        const settings = Object.fromEntries(formData.entries());

        // TODO: Replace with your API endpoint
        const response = await fetch('/api/settings', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(settings)
        });

        if (!response.ok) throw new Error('Failed to update settings');

        showToast('Settings updated successfully!', 'success');
    } catch (error) {
        console.error('Error updating settings:', error);
        showToast('Failed to update settings', 'error');
    }
}

// Password Change Handling
const passwordForm = document.getElementById('passwordForm');
passwordForm?.addEventListener('submit', handlePasswordChange);

async function handlePasswordChange(e) {
    e.preventDefault();
    
    const currentPassword = passwordForm.querySelector('input[type="password"]:nth-child(1)').value;
    const newPassword = passwordForm.querySelector('input[type="password"]:nth-child(2)').value;
    const confirmPassword = passwordForm.querySelector('input[type="password"]:nth-child(3)').value;

    if (newPassword !== confirmPassword) {
        showToast('New passwords do not match', 'error');
        return;
    }

    try {
        // TODO: Replace with your API endpoint
        const response = await fetch('/api/password', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        });

        if (!response.ok) throw new Error('Failed to change password');

        showToast('Password changed successfully!', 'success');
        passwordForm.reset();
    } catch (error) {
        console.error('Error changing password:', error);
        showToast('Failed to change password', 'error');
    }
}

// Event Deletion Handling
document.querySelectorAll('.btn-outline-danger').forEach(btn => {
    btn.addEventListener('click', handleEventDeletion);
});

async function handleEventDeletion(e) {
    if (!confirm('Are you sure you want to delete this event?')) return;

    const eventCard = e.target.closest('.card');
    const eventId = eventCard.dataset.eventId;

    try {
        // TODO: Replace with your API endpoint
        const response = await fetch(`/api/events/${eventId}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete event');

        eventCard.remove();
        showToast('Event deleted successfully!', 'success');
    } catch (error) {
        console.error('Error deleting event:', error);
        showToast('Failed to delete event', 'error');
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

// Logout Handling
document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);

async function handleLogout(e) {
    e.preventDefault();
    
    try {
        // TODO: Replace with your API endpoint
        const response = await fetch('/api/logout', {
            method: 'POST'
        });

        if (!response.ok) throw new Error('Logout failed');

        // Redirect to login page
        window.location.href = '/login';
    } catch (error) {
        console.error('Error during logout:', error);
        showToast('Failed to logout', 'error');
    }
} 