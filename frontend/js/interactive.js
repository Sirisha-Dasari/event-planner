document.addEventListener('DOMContentLoaded', () => {
    // Initialize dynamic counters
    initializeCounters();
    
    // Initialize interactive forms
    initializeForms();
    
    // Initialize service card interactions
    initializeServiceCards();
    
    // Initialize pricing toggles
    initializePricingToggles();
    
    // Initialize testimonial carousel
    initializeTestimonials();
});

// Dynamic Counters
function initializeCounters() {
    const counters = document.querySelectorAll('.counter');
    
    const options = {
        threshold: 0.7
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.getAttribute('data-target'));
                animateCounter(entry.target, target);
                observer.unobserve(entry.target);
            }
        });
    }, options);
    
    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 100;
    const timer = setInterval(() => {
        current += increment;
        element.textContent = Math.floor(current);
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        }
    }, 20);
}

// Interactive Forms
function initializeForms() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Show loading overlay
            const loadingOverlay = createLoadingOverlay();
            document.body.appendChild(loadingOverlay);
            
            // Simulate form submission
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Remove loading overlay
            loadingOverlay.remove();
            
            // Show success message
            showNotification('Success! We will contact you soon.', 'success');
            form.reset();
        });
    });
}

// Service Cards Interaction
function initializeServiceCards() {
    const cards = document.querySelectorAll('.service-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-10px)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
        });
    });
}

// Pricing Toggle
function initializePricingToggles() {
    const toggle = document.querySelector('.pricing-toggle');
    if (toggle) {
        toggle.addEventListener('change', () => {
            const monthly = document.querySelectorAll('.price-monthly');
            const yearly = document.querySelectorAll('.price-yearly');
            
            monthly.forEach(el => el.classList.toggle('d-none'));
            yearly.forEach(el => el.classList.toggle('d-none'));
        });
    }
}

// Testimonial Carousel
function initializeTestimonials() {
    const testimonials = document.querySelector('#testimonialCarousel');
    if (testimonials) {
        new bootstrap.Carousel(testimonials, {
            interval: 5000,
            touch: true
        });
    }
}

// Helper Functions
function createLoadingOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.innerHTML = '<div class="loading-spinner"></div>';
    return overlay;
}

function showNotification(message, type = 'success') {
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