document.addEventListener('DOMContentLoaded', function() {
    // Initialize branch cards animation
    initializeBranchCards();
    
    // Initialize map
    initializeMap();
    
    // Initialize contact form
    initializeContactForm();
    
    // Initialize quick contact
    initializeQuickContact();

    // Initialize AOS
    AOS.init({
        duration: 1000,
        once: true
    });

    // Initialize Form
    initializeForm();

    const contactForm = document.getElementById('contactForm');

    if (contactForm) {
        console.log('Contact form found');
        alert('Contact form script loaded'); // Temporary test
        
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('Form submitted');
            
            // Get form elements
            const submitButton = contactForm.querySelector('button[type="submit"]');
            const buttonText = submitButton.querySelector('.button-text');
            const spinner = submitButton.querySelector('.spinner-border');
            
            try {
                // Show loading state
                submitButton.disabled = true;
                buttonText.textContent = 'Sending...';
                spinner.classList.remove('d-none');
                
                // Get form data
                const formData = {
                    name: document.getElementById('name').value,
                    email: document.getElementById('email').value,
                    subject: document.getElementById('subject').value,
                    message: document.getElementById('message').value
                };

                console.log('Form data:', formData);

                const response = await fetch('http://localhost:5000/api/contact/send', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                console.log('Response status:', response.status);
                const data = await response.json();
                console.log('Response data:', data);

                if (data.success) {
                    showAlert('success', 'Thank you! Your message has been sent successfully.');
                    contactForm.reset();
                } else {
                    showAlert('danger', `Failed to send message: ${data.message}`);
                }
            } catch (error) {
                console.error('Error sending message:', error);
                showAlert('danger', 'Failed to send message. Please try again later.');
            } finally {
                // Reset button state
                submitButton.disabled = false;
                buttonText.textContent = 'Send Message';
                spinner.classList.add('d-none');
            }
        });
    } else {
        console.error('Contact form not found! Check your form ID.');
    }

    // Live Chat Functionality
    const chatWidget = document.getElementById('liveChatWidget');
    const chatToggleBtn = document.getElementById('chatToggleBtn');
    const closeChatBtn = document.getElementById('closeChatBtn');
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');
    
    let isChatOpen = false;

    // Toggle chat widget
    chatToggleBtn.addEventListener('click', function() {
        isChatOpen = !isChatOpen;
        chatWidget.style.display = isChatOpen ? 'block' : 'none';
        chatToggleBtn.style.display = isChatOpen ? 'none' : 'block';
        if (isChatOpen) {
            chatInput.focus();
        }
    });

    // Close chat
    closeChatBtn.addEventListener('click', function() {
        isChatOpen = false;
        chatWidget.style.display = 'none';
        chatToggleBtn.style.display = 'block';
    });

    // Handle chat form submission
    chatForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const message = chatInput.value.trim();
        
        if (message) {
            // Add user message
            addMessage(message, 'user');
            chatInput.value = '';

            // Simulate support response
            setTimeout(() => {
                const responses = [
                    "Thank you for your message! Our support team will be with you shortly.",
                    "I understand your concern. Let me help you with that.",
                    "Could you please provide more details about your issue?",
                    "I'm checking that for you now. One moment please."
                ];
                const randomResponse = responses[Math.floor(Math.random() * responses.length)];
                addMessage(randomResponse, 'support');
            }, 1000);
        }
    });

    // Add message to chat
    function addMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = type === 'user' ? 'user-message' : 'support-message';
        messageDiv.textContent = message;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Handle FAQ accordion
    const accordionItems = document.querySelectorAll('.accordion-item');
    accordionItems.forEach(item => {
        item.addEventListener('click', function() {
            const button = this.querySelector('.accordion-button');
            const isCollapsed = button.classList.contains('collapsed');
            
            // Track FAQ interaction
            if (!isCollapsed) {
                const question = button.textContent.trim();
                trackFAQInteraction(question);
            }
        });
    });

    // Track FAQ interactions
    function trackFAQInteraction(question) {
        // You can implement analytics tracking here
        console.log('FAQ clicked:', question);
    }

    // Initialize contact map
    const contactMap = L.map('contactMap').setView([20.5937, 78.9629], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(contactMap);

    // Initialize branch map
    const branchMap = L.map('branchMap').setView([20.5937, 78.9629], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(branchMap);

    // Branch locations
    const branches = {
        mumbai: {
            coords: [19.0760, 72.8777],
            name: 'Mumbai Branch',
            address: '123 Event Street, Andheri West, Mumbai',
            phone: '+91 934 706 9366',
            email: 'mumbai@eventpro.com'
        },
        delhi: {
            coords: [28.6139, 77.2090],
            name: 'Delhi Branch',
            address: '456 Party Plaza, Connaught Place, Delhi',
            phone: '+91 934 706 9367',
            email: 'delhi@eventpro.com'
        },
        bangalore: {
            coords: [12.9716, 77.5946],
            name: 'Bangalore Branch',
            address: '789 Event Hub, Koramangala, Bangalore',
            phone: '+91 934 706 9368',
            email: 'bangalore@eventpro.com'
        }
    };

    // Add markers to branch map
    const markers = {};
    Object.entries(branches).forEach(([city, data]) => {
        const marker = L.marker(data.coords)
            .bindPopup(`
                <div class="popup-content">
                    <h5>${data.name}</h5>
                    <p>${data.address}</p>
                    <p>${data.phone}</p>
                </div>
            `)
            .addTo(branchMap);
        markers[city] = marker;
    });

    // Branch selection functionality
    document.querySelectorAll('.branch-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const branchId = this.dataset.branch;
            
            // Update buttons
            document.querySelectorAll('.branch-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Update map
            const branch = branches[branchId];
            branchMap.setView(branch.coords, 13);
            markers[branchId].openPopup();

            // Update branch details
            document.querySelectorAll('.branch-detail-card').forEach(card => card.classList.remove('active'));
            document.querySelector(`.branch-detail-card[data-branch="${branchId}"]`).classList.add('active');
        });
    });
});

// Toast notification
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

// Office Locations Data
const officeLocations = {
    mumbai: {
        lat: 18.9220,
        lng: 72.8347,
        title: 'Mumbai Head Office',
        address: 'World Trade Centre, Cuffe Parade'
    },
    delhi: {
        lat: 28.4595,
        lng: 77.0266,
        title: 'Delhi NCR Office',
        address: 'DLF Cyber City, Gurugram'
    },
    bangalore: {
        lat: 12.9716,
        lng: 77.5946,
        title: 'Bangalore Office',
        address: 'Prestige Trade Tower, Palace Road'
    }
};

let map, marker;

function initializeMap() {
    const map = L.map('map').setView([19.0760, 72.8777], 13); // Example coordinates for Mumbai, India

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    L.marker([19.0760, 72.8777]).addTo(map)
        .bindPopup('EventPro Office')
        .openPopup();
}

function initializeForm() {
    const form = document.getElementById('contactForm');
    
    // Phone number validation
    const phoneInput = document.getElementById('phone');
    phoneInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Show success message
            showNotification('Message sent successfully! We will get back to you soon.', 'success');
            form.reset();
        } catch (error) {
            showNotification('Failed to send message. Please try again.', 'danger');
        } finally {
            // Reset button state
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    });
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed notification-toast`;
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Add smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

function showAlert(type, message) {
    // Remove any existing alerts
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }

    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show mt-3`;
    alert.role = 'alert';
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;

    // Insert alert before the form
    const form = document.getElementById('contactForm');
    form.parentNode.insertBefore(alert, form);

    // Auto dismiss after 5 seconds
    setTimeout(() => {
        alert.classList.remove('show');
        setTimeout(() => alert.remove(), 150);
    }, 5000);
}

function initializeBranchCards() {
    const branchCards = document.querySelectorAll('.branch-card');
    
    branchCards.forEach((card, index) => {
        // Add hover effect
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
            this.style.boxShadow = '0 10px 20px rgba(0,0,0,0.2)';
            
            // Animate branch info
            const branchInfo = this.querySelector('.branch-info');
            branchInfo.style.transform = 'translateY(-5px)';
            
            // Animate branch image
            const branchImage = this.querySelector('.branch-image img');
            branchImage.style.transform = 'scale(1.1)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
            this.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
            
            // Reset animations
            const branchInfo = this.querySelector('.branch-info');
            branchInfo.style.transform = 'translateY(0)';
            
            const branchImage = this.querySelector('.branch-image img');
            branchImage.style.transform = 'scale(1)';
        });
        
        // View details button interaction
        const viewDetailsBtn = card.querySelector('.view-details');
        const branchDetails = card.querySelector('.branch-details');
        
        if (viewDetailsBtn && branchDetails) {
            viewDetailsBtn.addEventListener('click', function() {
                const isExpanded = branchDetails.classList.contains('expanded');
                
                // Collapse all other details
                document.querySelectorAll('.branch-details.expanded').forEach(detail => {
                    if (detail !== branchDetails) {
                        detail.classList.remove('expanded');
                        detail.style.maxHeight = '0';
                        detail.previousElementSibling.querySelector('.view-details').textContent = 'View Details';
                    }
                });
                
                // Toggle current details
                if (!isExpanded) {
                    branchDetails.classList.add('expanded');
                    branchDetails.style.maxHeight = branchDetails.scrollHeight + 'px';
                    this.textContent = 'Hide Details';
                } else {
                    branchDetails.classList.remove('expanded');
                    branchDetails.style.maxHeight = '0';
                    this.textContent = 'View Details';
                }
            });
        }
        
        // Add entrance animation delay
        card.style.animationDelay = `${index * 0.2}s`;
    });
}

function initializeContactForm() {
    const form = document.getElementById('contactForm');
    const inputs = form.querySelectorAll('input, textarea');
    
    inputs.forEach(input => {
        // Add focus effects
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
            }
        });
        
        // Add typing animation
        input.addEventListener('input', function() {
            if (this.value) {
                this.classList.add('has-content');
            } else {
                this.classList.remove('has-content');
            }
        });
    });
}

function initializeQuickContact() {
    const quickContactBtn = document.querySelector('.quick-contact-btn');
    const quickContactOptions = document.querySelector('.quick-contact-options');
    
    quickContactBtn.addEventListener('click', function() {
        this.classList.toggle('active');
        quickContactOptions.classList.toggle('show');
        
        if (quickContactOptions.classList.contains('show')) {
            // Animate options entrance
            const options = quickContactOptions.querySelectorAll('.quick-contact-option');
            options.forEach((option, index) => {
                option.style.animationDelay = `${index * 0.1}s`;
                option.classList.add('animate-in');
            });
        }
    });
};