// Service details data
const serviceDetails = {
    wedding: {
        title: 'Wedding Event Planning',
        description: `Experience the magic of Indian weddings with our comprehensive planning services. 
            From traditional ceremonies to modern celebrations, we handle everything with utmost care and attention to detail.`,
        features: [
            'Complete Wedding Planning',
            'Venue Selection across India',
            'Vendor & Decorator Coordination',
            'Traditional & Modern Catering',
            'Themed Decoration & Mandap Design',
            'Photography & Cinematography',
            'Entertainment & Cultural Programs',
            'Mehendi & Sangeet Organization'
        ],
        packages: [
            {
                name: 'Classic',
                price: '₹2,99,999',
                features: [
                    'Up to 300 Guests',
                    'Traditional Decoration',
                    'Photography Package',
                    '2-Day Coordination'
                ]
            },
            {
                name: 'Royal',
                price: '₹5,99,999',
                features: [
                    'Up to 500 Guests',
                    'Premium Decoration',
                    'Photo & Video Package',
                    'Full 3-Day Coordination'
                ]
            }
        ],
        image: '../images/indian-wedding.jpg'
    },
    corporate: {
        title: 'Corporate Event Planning',
        description: `Professional corporate event planning services tailored for Indian businesses. 
            From tech conferences to product launches, we ensure world-class business events.`,
        features: [
            'Conference & Summit Planning',
            'Team Building Events',
            'Product Launch Events',
            'Award Ceremonies',
            'Business Conferences',
            'Corporate Retreats',
            'Trade Shows in Major Cities',
            'Training & Development Workshops'
        ],
        packages: [
            {
                name: 'Business',
                price: '₹1,49,999',
                features: [
                    'Up to 100 Attendees',
                    'Basic AV Equipment',
                    'Indian & Continental Catering',
                    'Full-Day Support'
                ]
            },
            {
                name: 'Enterprise',
                price: '₹3,49,999',
                features: [
                    'Up to 250 Attendees',
                    'Premium AV Setup',
                    'Multi-Cuisine Catering',
                    '2-Day Full Support'
                ]
            }
        ],
        image: '../images/corporate-india.jpg'
    },
    social: {
        title: 'Social Event Planning',
        description: `Create unforgettable memories with our social event planning services. 
            Perfect for birthday parties, engagement ceremonies, and special Indian celebrations.`,
        features: [
            'Birthday Celebrations',
            'Engagement Ceremonies',
            'Anniversary Parties',
            'Festival Celebrations',
            'Theme-based Decorations',
            'Cultural Performances',
            'Multi-Cuisine Catering',
            'Event Photography'
        ],
        packages: [
            {
                name: 'Standard',
                price: '₹99,999',
                features: [
                    'Up to 150 Guests',
                    'Themed Decoration',
                    'Entertainment Options',
                    '6-Hour Event'
                ]
            },
            {
                name: 'Premium',
                price: '₹1,99,999',
                features: [
                    'Up to 300 Guests',
                    'Custom Theme & Design',
                    'Full Entertainment Package',
                    '8-Hour Event'
                ]
            }
        ],
        image: '../images/social-india.jpg'
    }
};

// Add popular Indian cities for venue selection
const indianCities = [
    'Mumbai, Maharashtra',
    'Delhi NCR',
    'Bangalore, Karnataka',
    'Hyderabad, Telangana',
    'Chennai, Tamil Nadu',
    'Kolkata, West Bengal',
    'Pune, Maharashtra',
    'Jaipur, Rajasthan',
    'Udaipur, Rajasthan',
    'Goa'
];

// Initialize service buttons
document.addEventListener('DOMContentLoaded', () => {
    const modal = new bootstrap.Modal(document.getElementById('serviceModal'));
    
    // Add click handlers to all "Learn More" buttons
    document.querySelectorAll('.learn-more-btn').forEach(button => {
        button.addEventListener('click', () => {
            const serviceType = button.getAttribute('data-service');
            const details = serviceDetails[serviceType];
            
            // Update modal content
            const modalBody = document.querySelector('.modal-body');
            modalBody.innerHTML = generateServiceModalContent(details);
            
            // Update modal title
            document.querySelector('.modal-title').textContent = details.title;
            
            // Show modal
            modal.show();
        });
    });

    // Handle "Book Now" button
    document.querySelector('.book-service-btn').addEventListener('click', () => {
        const token = localStorage.getItem('token');
        if (token) {
            window.location.href = '/pages/booking.html';
        } else {
            modal.hide();
            showNotification('Please log in to book a service', 'info');
            setTimeout(() => {
                window.location.href = '/pages/login.html';
            }, 2000);
        }
    });
});

// Generate modal content with Indian context
function generateServiceModalContent(details) {
    return `
        <div class="service-details">
            <div class="service-image mb-4">
                <img src="${details.image}" alt="${details.title}" class="img-fluid rounded" 
                    onerror="this.src='../images/placeholder.jpg'">
            </div>
            
            <div class="service-description mb-4">
                <h4>About This Service</h4>
                <p>${details.description}</p>
            </div>
            
            <div class="service-features mb-4">
                <h4>What We Offer</h4>
                <div class="row">
                    ${details.features.map(feature => `
                        <div class="col-md-6 mb-2">
                            <i class="fas fa-check-circle text-success"></i> ${feature}
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="service-locations mb-4">
                <h4>Available Locations</h4>
                <div class="row">
                    ${indianCities.map(city => `
                        <div class="col-md-4 mb-2">
                            <i class="fas fa-map-marker-alt text-danger"></i> ${city}
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="service-packages">
                <h4>Available Packages</h4>
                <div class="row">
                    ${details.packages.map(package => `
                        <div class="col-md-6 mb-3">
                            <div class="card">
                                <div class="card-body">
                                    <h5 class="card-title">${package.name}</h5>
                                    <h6 class="card-subtitle mb-2 text-primary">${package.price}</h6>
                                    <ul class="list-unstyled">
                                        ${package.features.map(feature => `
                                            <li><i class="fas fa-check text-success"></i> ${feature}</li>
                                        `).join('')}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="service-note mt-4">
                <p class="text-muted">
                    <i class="fas fa-info-circle"></i> Prices may vary based on location, season, and specific requirements.
                    GST applicable as per government regulations.
                </p>
            </div>
        </div>
    `;
} 