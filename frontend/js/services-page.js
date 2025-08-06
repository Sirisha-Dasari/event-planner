// Detailed service information
const serviceDetailedInfo = {
    classic: {
        title: 'Classic Package Details',
        description: `Our Classic package is perfect for intimate gatherings and traditional celebrations. 
            We ensure every detail is handled with care while maintaining budget-friendliness.`,
        fullFeatures: [
            'Dedicated Event Planner',
            'Venue Selection Assistance',
            'Basic Decor Package',
            'Standard Photography (6 hours)',
            'Catering Management',
            'Guest List Management',
            'Basic Invitation Design',
            'Standard Sound System',
            'Coordination on Event Day',
            'Basic Flower Arrangements',
            'Standard Lighting Setup',
            'Welcome Area Setup'
        ],
        sampleEvents: [
            'Small Wedding Functions',
            'Birthday Celebrations',
            'Corporate Meetings',
            'Engagement Ceremonies',
            'House Warming Functions'
        ],
        pricing: {
            base: '₹99,999',
            additionalGuests: '₹499 per guest beyond 200',
            extraHours: '₹9,999 per hour',
            advanceRequired: '50%'
        }
    },
    premium: {
        title: 'Premium Package Details',
        description: `The Premium package offers a perfect blend of luxury and value. 
            Ideal for those seeking a grand celebration with professional management.`,
        fullFeatures: [
            'Senior Event Planner',
            'Premium Venue Selection',
            'Themed Decor Package',
            'Professional Photo & Video (12 hours)',
            'Multi-Cuisine Catering',
            'Digital Guest Management',
            'Custom Invitation Design',
            'Premium Sound & DJ',
            'Full Event Day Coordination',
            'Premium Floral Arrangements',
            'Advanced Lighting Setup',
            'Valet Parking Service',
            'Social Media Coverage',
            'Custom Stage Design',
            'Welcome Drinks & Snacks'
        ],
        sampleEvents: [
            'Grand Weddings',
            'Corporate Annual Events',
            'Large Scale Celebrations',
            'Product Launches',
            'Award Ceremonies'
        ],
        pricing: {
            base: '₹1,99,999',
            additionalGuests: '₹799 per guest beyond 400',
            extraHours: '₹14,999 per hour',
            advanceRequired: '40%'
        }
    },
    royal: {
        title: 'Royal Package Details',
        description: `Experience luxury at its finest with our Royal package. 
            Perfect for those who want nothing but the very best for their special occasion.`,
        fullFeatures: [
            'Celebrity Event Planner',
            'Luxury Venue Selection',
            'Custom Design & Decor',
            'Premium Photo & Cinematography',
            'International Cuisine Options',
            'VIP Guest Management',
            'Premium Invitation Suite',
            'Live Entertainment Options',
            'Complete Event Management',
            'Exotic Flower Arrangements',
            'Programmable LED Setup',
            'Premium Valet Service',
            'Social Media & PR Coverage',
            'Custom Stage & Setup Design',
            'Welcome Gifts for Guests',
            'Celebrity Performance Options',
            'Helicopter Entry Available*'
        ],
        sampleEvents: [
            'Destination Weddings',
            'Celebrity Events',
            'International Conferences',
            'High-Profile Launches',
            'Luxury Brand Events'
        ],
        pricing: {
            base: '₹3,99,999',
            additionalGuests: '₹1,499 per guest beyond 800',
            extraHours: '₹24,999 per hour',
            advanceRequired: '30%'
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all buttons
    initializeButtons();
    
    // Initialize modals
    const detailsModal = new bootstrap.Modal(document.getElementById('serviceDetailsModal'));
    
    // Handle plan selection
    document.querySelectorAll('.select-plan-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const plan = e.target.closest('button').getAttribute('data-plan');
            showPlanDetails(plan);
        });
    });
});

function initializeButtons() {
    // Add hover effects
    document.querySelectorAll('.select-plan-btn').forEach(button => {
        button.addEventListener('mouseenter', (e) => {
            e.target.innerHTML = `<i class="fas fa-info-circle"></i> View Details`;
        });
        
        button.addEventListener('mouseleave', (e) => {
            const plan = e.target.getAttribute('data-plan');
            e.target.innerHTML = `<i class="fas fa-check-circle"></i> Select Plan`;
        });
    });
}

function showPlanDetails(plan) {
    const details = serviceDetailedInfo[plan];
    const modalContent = `
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header bg-primary text-white">
                    <h5 class="modal-title">${details.title}</h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="description mb-4">
                        <h6 class="text-primary">About This Package</h6>
                        <p>${details.description}</p>
                    </div>
                    
                    <div class="features mb-4">
                        <h6 class="text-primary">Full Feature List</h6>
                        <div class="row">
                            ${details.fullFeatures.map(feature => `
                                <div class="col-md-6 mb-2">
                                    <i class="fas fa-check-circle text-success"></i> ${feature}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="sample-events mb-4">
                        <h6 class="text-primary">Perfect For</h6>
                        <div class="row">
                            ${details.sampleEvents.map(event => `
                                <div class="col-md-6 mb-2">
                                    <i class="fas fa-star text-warning"></i> ${event}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="pricing-details">
                        <h6 class="text-primary">Pricing Details</h6>
                        <ul class="list-unstyled">
                            <li><i class="fas fa-rupee-sign"></i> Base Price: ${details.pricing.base}</li>
                            <li><i class="fas fa-users"></i> Additional Guests: ${details.pricing.additionalGuests}</li>
                            <li><i class="fas fa-clock"></i> Extra Hours: ${details.pricing.extraHours}</li>
                            <li><i class="fas fa-percentage"></i> Advance Required: ${details.pricing.advanceRequired}</li>
                        </ul>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-primary book-now-btn">
                        <i class="fas fa-calendar-check"></i> Book Now
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Get or create modal
    let modal = document.getElementById('serviceDetailsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'serviceDetailsModal';
        modal.className = 'modal fade';
        document.body.appendChild(modal);
    }
    
    // Update modal content
    modal.innerHTML = modalContent;
    
    // Initialize new modal
    const bsModal = new bootstrap.Modal(modal);
    
    // Add event listener to Book Now button
    modal.querySelector('.book-now-btn').addEventListener('click', () => {
        handleBooking(plan);
    });
    
    // Show modal
    bsModal.show();
}

function handleBooking(plan) {
    const token = localStorage.getItem('token');
    if (token) {
        window.location.href = `/pages/booking.html?plan=${plan}`;
    } else {
        showNotification('Please log in to book this package', 'info');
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