const serviceDetails = {
    wedding: {
        title: 'Wedding Event Services',
        description: `Transform your dream wedding into reality with our comprehensive wedding planning services. 
            We handle everything from traditional ceremonies to modern celebrations.`,
        features: [
            {
                title: 'Pre-Wedding Events',
                items: [
                    'Engagement Ceremony',
                    'Mehendi Ceremony',
                    'Sangeet Night',
                    'Haldi Ceremony',
                    'Bachelor/Bachelorette Parties'
                ]
            },
            {
                title: 'Wedding Day Services',
                items: [
                    'Venue Decoration',
                    'Mandap Design',
                    'Bridal Entry Planning',
                    'Ceremony Coordination',
                    'Reception Management'
                ]
            },
            {
                title: 'Additional Services',
                items: [
                    'Professional Photography',
                    'Cinematic Videography',
                    'Live Streaming',
                    'Drone Coverage',
                    'Same Day Editing'
                ]
            }
        ],
        venues: [
            'Luxury Hotels',
            'Heritage Palaces',
            'Beach Resorts',
            'Banquet Halls',
            'Destination Venues'
        ],
        pricing: {
            starting: '₹1,49,999',
            packages: [
                'Classic: ₹1,49,999 onwards',
                'Premium: ₹2,99,999 onwards',
                'Royal: ₹4,99,999 onwards'
            ]
        }
    },
    corporate: {
        title: 'Corporate Event Services',
        description: `Elevate your corporate events with our professional planning and execution services. 
            From conferences to team building events, we ensure success.`,
        features: [
            {
                title: 'Event Types',
                items: [
                    'Conferences & Seminars',
                    'Product Launches',
                    'Award Ceremonies',
                    'Team Building Events',
                    'Annual Meetings'
                ]
            },
            {
                title: 'Technical Services',
                items: [
                    'AV Equipment Setup',
                    'Live Streaming',
                    'Virtual Event Integration',
                    'Professional Recording',
                    'Technical Support'
                ]
            },
            {
                title: 'Additional Services',
                items: [
                    'Corporate Branding',
                    'Registration Management',
                    'Corporate Gifts',
                    'Business Presentations',
                    'Event Analytics'
                ]
            }
        ],
        venues: [
            'Convention Centers',
            'Business Hotels',
            'Corporate Auditoriums',
            'Resort Venues',
            'Virtual Platforms'
        ],
        pricing: {
            starting: '₹99,999',
            packages: [
                'Basic: ₹99,999 onwards',
                'Standard: ₹1,99,999 onwards',
                'Premium: ₹2,99,999 onwards'
            ]
        }
    },
    social: {
        title: 'Social Event Services',
        description: `Create unforgettable memories with our social event planning services. 
            Perfect for birthdays, anniversaries, and special celebrations.`,
        features: [
            {
                title: 'Event Types',
                items: [
                    'Birthday Parties',
                    'Anniversary Celebrations',
                    'Theme Parties',
                    'Festival Celebrations',
                    'Family Reunions'
                ]
            },
            {
                title: 'Entertainment',
                items: [
                    'Live Music',
                    'DJ Services',
                    'Dance Performances',
                    'Celebrity Appearances',
                    'Kids Entertainment'
                ]
            },
            {
                title: 'Additional Services',
                items: [
                    'Theme Decoration',
                    'Photo Booth',
                    'Catering Services',
                    'Invitation Design',
                    'Guest Management'
                ]
            }
        ],
        venues: [
            'Party Halls',
            'Garden Venues',
            'Rooftop Venues',
            'Theme Parks',
            'Private Villas'
        ],
        pricing: {
            starting: '₹49,999',
            packages: [
                'Basic: ₹49,999 onwards',
                'Deluxe: ₹99,999 onwards',
                'Premium: ₹1,49,999 onwards'
            ]
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Learn More buttons
    const learnMoreButtons = document.querySelectorAll('.learn-more-btn');
    const modal = new bootstrap.Modal(document.getElementById('serviceDetailsModal'));

    learnMoreButtons.forEach(button => {
        button.addEventListener('click', () => {
            const serviceType = button.getAttribute('data-service');
            showServiceDetails(serviceType, modal);
        });
    });
});

function showServiceDetails(serviceType, modal) {
    const details = serviceDetails[serviceType];
    const modalBody = document.querySelector('#serviceDetailsModal .modal-body');
    const modalTitle = document.querySelector('#serviceDetailsModal .modal-title');

    modalTitle.textContent = details.title;
    modalBody.innerHTML = generateModalContent(details);

    // Initialize any tooltips or popovers
    const tooltipTriggerList = [].slice.call(modalBody.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));

    modal.show();
}

function generateModalContent(details) {
    return `
        <div class="service-details">
            <div class="description mb-4">
                <p class="lead">${details.description}</p>
            </div>

            <div class="features-section mb-4">
                <h5 class="text-primary mb-3">Our Services</h5>
                <div class="row">
                    ${details.features.map(category => `
                        <div class="col-md-4 mb-3">
                            <h6 class="text-dark">${category.title}</h6>
                            <ul class="list-unstyled">
                                ${category.items.map(item => `
                                    <li>
                                        <i class="fas fa-check-circle text-success me-2"></i>
                                        ${item}
                                    </li>
                                `).join('')}
                            </ul>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="venues-section mb-4">
                <h5 class="text-primary mb-3">Available Venues</h5>
                <div class="row">
                    ${details.venues.map(venue => `
                        <div class="col-md-4 mb-2">
                            <div class="venue-item">
                                <i class="fas fa-map-marker-alt text-danger me-2"></i>
                                ${venue}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="pricing-section">
                <h5 class="text-primary mb-3">Pricing</h5>
                <p class="mb-2">Starting from ${details.pricing.starting}</p>
                <div class="packages">
                    ${details.pricing.packages.map(package => `
                        <div class="package-item">
                            <i class="fas fa-tag text-success me-2"></i>
                            ${package}
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="cta-section text-center mt-4">
                <button class="btn btn-primary btn-lg book-now-btn" onclick="handleBooking('${details.title}')">
                    <i class="fas fa-calendar-check me-2"></i>Book Now
                </button>
            </div>
        </div>
    `;
}

function handleBooking(serviceTitle) {
    const token = localStorage.getItem('token');
    if (token) {
        window.location.href = '/pages/booking.html';
    } else {
        showNotification('Please log in to book this service', 'info');
        setTimeout(() => {
            window.location.href = '/pages/login.html';
        }, 2000);
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3`;
    notification.style.zIndex = '9999';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
} 