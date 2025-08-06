document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded');
    
    // Create alert container if it doesn't exist
    if (!document.querySelector('.alert-container')) {
        const alertContainer = document.createElement('div');
        alertContainer.className = 'alert-container position-fixed top-0 start-50 translate-middle-x';
        alertContainer.style.zIndex = '1050';
        alertContainer.style.marginTop = '20px';
        document.body.appendChild(alertContainer);
    }
    
    // Get all forms and buttons
    const loginForm = document.getElementById('loginForm');
    const resetPasswordForm = document.getElementById('resetPasswordForm');
    const showPasswordBtn = document.getElementById('showPasswordBtn');
    const resetPasswordLink = document.getElementById('resetPasswordLink');
    const backToLoginLink = document.getElementById('backToLoginLink');
    const loginContainer = document.getElementById('loginContainer');
    const resetPasswordContainer = document.getElementById('resetPasswordContainer');
    
    // Password visibility toggle
    if (showPasswordBtn) {
        showPasswordBtn.addEventListener('click', togglePasswordVisibility);
    }

    // Form submissions
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (resetPasswordForm) {
        resetPasswordForm.addEventListener('submit', handleResetPassword);
    }

    // Form toggles
    if (resetPasswordLink) {
        resetPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            loginContainer.style.display = 'none';
            resetPasswordContainer.style.display = 'block';
        });
    }

    if (backToLoginLink) {
        backToLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            resetPasswordContainer.style.display = 'none';
            loginContainer.style.display = 'block';
        });
    }
});

function togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const icon = document.getElementById('showPasswordBtn').querySelector('i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

const API_URL = 'http://localhost:8080';

async function handleLogin(event) {
    event.preventDefault();

    try {
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        const submitButton = event.target.querySelector('button[type="submit"]');

        if (!emailInput || !passwordInput) {
            throw new Error('Form inputs not found');
        }

        // Disable submit button and show loading state
        submitButton.disabled = true;
        submitButton.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Logging in...';

        const email = emailInput.value;
        const password = passwordInput.value;

        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }

        // Store token
        localStorage.setItem('token', data.token);

        // Show animated success message
        await Swal.fire({
            title: 'Login Successful!',
            text: 'You will be redirected to the dashboard shortly.',
            icon: 'success',
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        // Redirect to dashboard page
        window.location.href = '../pages/dashboard.html';

    } catch (error) {
        console.error('Login failed:', error);
        Swal.fire({
            title: 'Error!',
            text: error.message || 'Login failed',
            icon: 'error',
            confirmButtonText: 'Try Again'
        });
    } finally {
        const submitButton = event.target.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.innerHTML = 'Login';
        }
    }
}

async function handleResetPassword(event) {
    event.preventDefault();
    
    try {
        const emailInput = document.getElementById('resetEmail');
        const submitButton = event.target.querySelector('button[type="submit"]');
        
        if (!emailInput) {
            throw new Error('Email input not found');
        }
        
        // Disable submit button and show loading state
        submitButton.disabled = true;
        submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Sending...';
        
        const email = emailInput.value;

        const response = await fetch('http://localhost:3000/api/auth/reset-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Password reset failed');
        }

        showNotification('Password reset instructions sent to your email', 'success');
        
        // Switch back to login form after 2 seconds
        setTimeout(() => {
            document.getElementById('resetPasswordContainer').style.display = 'none';
            document.getElementById('loginContainer').style.display = 'block';
        }, 2000);

    } catch (error) {
        console.error('Password reset error:', error);
        showNotification(error.message || 'Password reset failed', 'error');
    } finally {
        // Re-enable submit button and restore text
        const submitButton = event.target.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.innerHTML = 'Reset Password';
        }
    }
}

function showNotification(message, type = 'error') {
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