// Initialize Settings Page
document.addEventListener('DOMContentLoaded', function() {
    loadSettings();
    setupEventListeners();
    populateTimezones();
});

// Load Current Settings
async function loadSettings() {
    try {
        const response = await fetch('/api/settings');
        const settings = await response.json();
        populateSettings(settings);
    } catch (error) {
        console.error('Error loading settings:', error);
        showToast('Failed to load settings', 'error');
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // General Settings Form
    document.getElementById('generalSettingsForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveGeneralSettings(new FormData(this));
    });

    // Email Settings Form
    document.getElementById('emailSettingsForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveEmailSettings(new FormData(this));
    });

    // Payment Settings Form
    document.getElementById('paymentSettingsForm').addEventListener('submit', function(e) {
        e.preventDefault();
        savePaymentSettings(new FormData(this));
    });

    // Test Email Button
    document.getElementById('testEmailBtn').addEventListener('click', function() {
        $('#testEmailModal').modal('show');
    });

    // Send Test Email Button
    document.getElementById('sendTestEmailBtn').addEventListener('click', function() {
        const email = document.querySelector('#testEmailForm input[type="email"]').value;
        if (email) {
            sendTestEmail(email);
        }
    });

    // Verify Payment Button
    document.getElementById('verifyPaymentBtn').addEventListener('click', verifyPaymentConfiguration);

    // Settings Navigation
    document.querySelectorAll('.list-group-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.list-group-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Payment Gateway Change
    document.querySelector('select[name="paymentGateway"]').addEventListener('change', function() {
        updatePaymentFields(this.value);
    });
}

// Populate Timezones
function populateTimezones() {
    const timezoneSelect = document.querySelector('select[name="timezone"]');
    const timezones = moment.tz.names();
    
    timezoneSelect.innerHTML = timezones.map(tz => 
        `<option value="${tz}">${tz}</option>`
    ).join('');
}

// Save Settings Functions
async function saveGeneralSettings(formData) {
    try {
        const response = await fetch('/api/settings/general', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            showToast('General settings saved successfully', 'success');
        } else {
            throw new Error('Failed to save settings');
        }
    } catch (error) {
        console.error('Error saving general settings:', error);
        showToast('Failed to save general settings', 'error');
    }
}

async function saveEmailSettings(formData) {
    try {
        const response = await fetch('/api/settings/email', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            showToast('Email settings saved successfully', 'success');
        } else {
            throw new Error('Failed to save settings');
        }
    } catch (error) {
        console.error('Error saving email settings:', error);
        showToast('Failed to save email settings', 'error');
    }
}

async function savePaymentSettings(formData) {
    try {
        const response = await fetch('/api/settings/payment', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            showToast('Payment settings saved successfully', 'success');
        } else {
            throw new Error('Failed to save settings');
        }
    } catch (error) {
        console.error('Error saving payment settings:', error);
        showToast('Failed to save payment settings', 'error');
    }
}

// Test and Verify Functions
async function sendTestEmail(email) {
    try {
        const response = await fetch('/api/settings/test-email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });
        
        if (response.ok) {
            $('#testEmailModal').modal('hide');
            showToast('Test email sent successfully', 'success');
        } else {
            throw new Error('Failed to send test email');
        }
    } catch (error) {
        console.error('Error sending test email:', error);
        showToast('Failed to send test email', 'error');
    }
}

async function verifyPaymentConfiguration() {
    try {
        const response = await fetch('/api/settings/verify-payment');
        const result = await response.json();
        
        if (result.success) {
            showToast('Payment configuration verified successfully', 'success');
        } else {
            showToast(result.message || 'Payment verification failed', 'error');
        }
    } catch (error) {
        console.error('Error verifying payment configuration:', error);
        showToast('Failed to verify payment configuration', 'error');
    }
}

// Helper Functions
function populateSettings(settings) {
    // General Settings
    document.querySelector('input[name="orgName"]').value = settings.general.orgName;
    document.querySelector('select[name="timezone"]').value = settings.general.timezone;
    document.querySelector('select[name="dateFormat"]').value = settings.general.dateFormat;
    document.querySelector('select[name="currency"]').value = settings.general.currency;

    // Email Settings
    document.querySelector('input[name="smtpServer"]').value = settings.email.smtpServer;
    document.querySelector('input[name="smtpPort"]').value = settings.email.smtpPort;
    document.querySelector('input[name="emailFrom"]').value = settings.email.emailFrom;
    document.querySelector('input[name="smtpUsername"]').value = settings.email.smtpUsername;
    document.querySelector('#enableSSL').checked = settings.email.enableSSL;

    // Payment Settings
    document.querySelector('select[name="paymentGateway"]').value = settings.payment.gateway;
    document.querySelector('#testMode').checked = settings.payment.testMode;
    updatePaymentFields(settings.payment.gateway);
}

function updatePaymentFields(gateway) {
    const apiKeyLabel = document.querySelector('label[for="apiKey"]');
    const secretKeyLabel = document.querySelector('label[for="secretKey"]');
    
    switch (gateway) {
        case 'stripe':
            apiKeyLabel.textContent = 'Publishable Key';
            secretKeyLabel.textContent = 'Secret Key';
            break;
        case 'paypal':
            apiKeyLabel.textContent = 'Client ID';
            secretKeyLabel.textContent = 'Client Secret';
            break;
        case 'square':
            apiKeyLabel.textContent = 'Application ID';
            secretKeyLabel.textContent = 'Access Token';
            break;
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