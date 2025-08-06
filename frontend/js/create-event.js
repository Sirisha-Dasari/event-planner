// Initialize AOS
AOS.init();

// Initialize date and time pickers
flatpickr(".datepicker", {
    minDate: "today",
    dateFormat: "Y-m-d",
});

flatpickr(".timepicker", {
    enableTime: true,
    noCalendar: true,
    dateFormat: "H:i",
    time_24hr: false,
});

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication status
    if (!Auth.isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    const createEventForm = document.getElementById('createEventForm');
    const ticketTypeSelect = document.querySelector('select[name="ticketType"]');
    const ticketPriceSection = document.getElementById('ticketPriceSection');

    // Show/hide ticket price based on ticket type
    ticketTypeSelect.addEventListener('change', function() {
        ticketPriceSection.style.display = this.value === 'paid' ? 'block' : 'none';
    });

    // Handle form submission
    createEventForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const formData = new FormData(this);
        const eventData = {
            name: formData.get('eventTitle'),
            description: formData.get('eventDescription'),
            date: formData.get('eventDate'),
            time: formData.get('eventTime'),
            category: formData.get('eventCategory'),
            venue: formData.get('eventVenue'),
            address: formData.get('eventAddress'),
            city: formData.get('eventCity'),
            zip: formData.get('eventZip'),
            maxAttendees: formData.get('maxAttendees'),
            ticketPrice: formData.get('ticketPrice') || 0
        };

        try {
            const response = await fetch('/api/events', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${Auth.getToken()}`
                },
                body: JSON.stringify(eventData)
            });

            if (response.ok) {
                // Show success message
                Swal.fire({
                    icon: 'success',
                    title: 'Event created successfully!',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000
                });
                setTimeout(() => {
                    window.location.href = 'events.html';
                }, 2000);
            } else {
                const data = await response.json();
                throw new Error(data.message || 'Failed to create event');
            }
        } catch (error) {
            console.error('Error creating event:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message || 'Failed to create event. Please try again.',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000
            });
        }
    });
});

// Function to show success message
function showSuccessMessage(message) {
    Swal.fire({
        icon: 'success',
        title: message,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000
    });
}

// Function to show error message
function showErrorMessage(message) {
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

// Ensure Swal is loaded
if (typeof Swal === 'undefined') {
    console.error('SweetAlert2 (Swal) is not loaded. Ensure it is included in your HTML.');
}

// Toast notification function (same as before)
function showToast(message, type = 'info') {
    // ... (same toast implementation as before) ...
}

// Form validation and submission
const createEventForm = document.getElementById('createEventForm');
createEventForm.addEventListener('submit', handleFormSubmit);

function handleFormSubmit(e) {
    e.preventDefault();
    
    if (validateForm()) {
        const formData = new FormData(createEventForm);
        submitEvent(formData);
    }
}

function validateForm() {
    let isValid = true;
    const requiredFields = createEventForm.querySelectorAll('[required]');
    
    // Reset previous error states
    clearErrors();
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            showError(field, 'This field is required');
            isValid = false;
        }
    });
    
    // Validate date
    const eventDate = document.getElementById('eventDate');
    if (eventDate.value && !isValidDate(eventDate.value)) {
        showError(eventDate, 'Please enter a valid date');
        isValid = false;
    }
    
    // Validate email if exists
    const emailField = document.getElementById('organizerEmail');
    if (emailField && !isValidEmail(emailField.value)) {
        showError(emailField, 'Please enter a valid email address');
        isValid = false;
    }
    
    return isValid;
}

function showError(field, message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'invalid-feedback';
    errorDiv.textContent = message;
    field.classList.add('is-invalid');
    field.parentNode.appendChild(errorDiv);
}

function clearErrors() {
    const errorMessages = createEventForm.querySelectorAll('.invalid-feedback');
    const invalidFields = createEventForm.querySelectorAll('.is-invalid');
    
    errorMessages.forEach(error => error.remove());
    invalidFields.forEach(field => field.classList.remove('is-invalid'));
}

function isValidDate(dateString) {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

async function submitEvent(formData) {
    try {
        showLoadingState();
        
        // Convert FormData to JSON
        const eventData = Object.fromEntries(formData.entries());
        
        // Handle file upload separately if needed
        const imageFile = document.getElementById('eventImage').files[0];
        if (imageFile) {
            eventData.imageUrl = await uploadImage(imageFile);
        }
        
        // TODO: Replace with your actual API endpoint
        const response = await fetch('/api/events', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(eventData)
        });
        
        if (!response.ok) {
            throw new Error('Failed to create event');
        }
        
        showSuccess();
        resetForm();
        
    } catch (error) {
        showError(null, error.message);
    } finally {
        hideLoadingState();
    }
}

async function uploadImage(file) {
    // TODO: Implement image upload logic
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve('https://example.com/placeholder-image.jpg');
        }, 1000);
    });
}

function showLoadingState() {
    const submitButton = createEventForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Creating Event...';
}

function hideLoadingState() {
    const submitButton = createEventForm.querySelector('button[type="submit"]');
    submitButton.disabled = false;
    submitButton.innerHTML = 'Create Event';
}

function showSuccess() {
    // Create success alert
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-success alert-dismissible fade show';
    alertDiv.innerHTML = `
        Event created successfully!
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    // Insert alert before form
    createEventForm.parentNode.insertBefore(alertDiv, createEventForm);
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetForm() {
    createEventForm.reset();
    
    // Reset any custom select or file input UI
    const fileInput = document.getElementById('eventImage');
    if (fileInput) {
        fileInput.value = '';
    }
}

// Image preview functionality
const imageInput = document.getElementById('eventImage');
imageInput?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            // Create or update image preview
            let previewDiv = document.getElementById('imagePreview');
            if (!previewDiv) {
                previewDiv = document.createElement('div');
                previewDiv.id = 'imagePreview';
                imageInput.parentNode.appendChild(previewDiv);
            }
            previewDiv.innerHTML = `
                <img src="${e.target.result}" class="img-thumbnail mt-2" style="max-width: 200px">
            `;
        };
        reader.readAsDataURL(file);
    }
});

// Dynamic form fields based on event type
document.getElementById('eventCategory')?.addEventListener('change', function(e) {
    const category = e.target.value;
    updateFormFields(category);
});

function updateFormFields(category) {
    // Add or remove fields based on event category
    const additionalFieldsContainer = document.getElementById('additionalFields');
    if (!additionalFieldsContainer) return;
    
    let additionalFields = '';
    
    switch(category) {
        case 'conference':
            additionalFields = `
                <div class="mb-3">
                    <label class="form-label">Number of Sessions</label>
                    <input type="number" class="form-control" name="sessions">
                </div>
            `;
            break;
        case 'wedding':
            additionalFields = `
                <div class="mb-3">
                    <label class="form-label">Number of Guests</label>
                    <input type="number" class="form-control" name="guests">
                </div>
            `;
            break;
        // Add more categories as needed
    }
    
    additionalFieldsContainer.innerHTML = additionalFields;
}