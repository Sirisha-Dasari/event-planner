// Handle event filtering
document.getElementById('eventCategory').addEventListener('change', function(e) {
    const category = e.target.value;
    filterEvents(category);
});

function filterEvents(category) {
    // Add your filtering logic here
    console.log('Filtering events by category:', category);
}

// Handle load more events
document.getElementById('loadMoreBtn').addEventListener('click', function() {
    loadMoreEvents();
});

function loadMoreEvents() {
    // Add your load more logic here
    console.log('Loading more events...');
}

// Search functionality
const searchInput = document.querySelector('input[type="text"]');
searchInput.addEventListener('input', debounce(function(e) {
    searchEvents(e.target.value);
}, 300));

function searchEvents(query) {
    // Add your search logic here
    console.log('Searching for:', query);
}

// Debounce function to limit search API calls
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add hover effect to event cards
const eventCards = document.querySelectorAll('.event-card');
eventCards.forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
});

// Initialize date formatting
function formatEventDate(dateString) {
    const options = { month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Add to calendar functionality
function addToCalendar(eventDetails) {
    // Add your calendar integration logic here
    console.log('Adding to calendar:', eventDetails);
}

// Share event functionality
function shareEvent(eventId) {
    // Add your sharing logic here
    console.log('Sharing event:', eventId);
} 