// Initialize AOS
AOS.init({
    duration: 1000,
    once: true
});

// Global state declaration
window.state = {
    charts: {},
    calendar: null,
    eventSource: null,
    initialized: false
};

// Initialize dashboard
document.addEventListener('DOMContentLoaded', async () => {
    try {
        if (window.state.initialized) return;
        
        const token = localStorage.getItem('token');
        if (!token) {
            console.error('No authentication token found');
            window.location.href = '/login.html';
            return;
        }

        await initializeDashboard();
        window.state.initialized = true;
    } catch (error) {
        console.error('Dashboard initialization error:', error);
    }

    setupDarkModeToggle();
    updateWelcomeMessage();
    initializeTooltips();
});

// Add loading spinner during initialization
async function initializeDashboard() {
    try {
        showLoader();
        await initializeCalendar();
        await initializeCharts();
        await fetchDashboardData();
        setupConnections();
    } catch (error) {
        console.error('Initialization error:', error);
    } finally {
        hideLoader();
    }
}

function initializeCalendar() {
    try {
        const calendarEl = document.getElementById('calendar');
        if (!calendarEl) {
            console.error('Calendar element not found');
            return;
        }

        window.state.calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            },
            editable: true,
            selectable: true,
            selectMirror: true,
            dayMaxEvents: true,
            events: fetchEvents,
            select: handleDateSelect,
            eventClick: handleEventClick,
            eventDrop: handleEventDrop,
            eventResize: handleEventResize
        });

        window.state.calendar.render();
        console.log('Calendar initialized successfully');
    } catch (error) {
        console.error('Calendar initialization error:', error);
    }
}

// Define handleEventClick to fix the ReferenceError
function handleEventClick(info) {
    alert(`Event: ${info.event.title}\nStart: ${info.event.start}\nEnd: ${info.event.end}`);
}

// Define handleEventDrop to fix the ReferenceError
function handleEventDrop(info) {
    const event = info.event;
    const token = localStorage.getItem('token');

    fetch(`http://localhost:5000/api/events/${event.id}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            start: event.start.toISOString(),
            end: event.end ? event.end.toISOString() : null
        })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to update event');
        }
        alert(`Event "${event.title}" updated successfully.`);
    })
    .catch(error => {
        console.error('Error updating event:', error);
        alert(`Failed to update event "${event.title}".`);
        info.revert(); // Revert the event to its original position
    });
}

// Destroy existing charts before reinitializing to fix "Canvas is already in use" error
async function initializeCharts() {
    try {
        const revenueCtx = document.getElementById('revenueChart');
        const eventsCtx = document.getElementById('eventsChart');

        if (!revenueCtx || !eventsCtx) {
            throw new Error('Chart elements not found');
        }

        // Destroy existing charts if they exist
        if (window.state.charts.revenue) {
            window.state.charts.revenue.destroy();
        }
        if (window.state.charts.events) {
            window.state.charts.events.destroy();
        }

        // Initialize revenue chart
        window.state.charts.revenue = new Chart(revenueCtx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Revenue',
                    data: [],
                    backgroundColor: '#2196F3'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });

        // Initialize events chart
        window.state.charts.events = new Chart(eventsCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Events',
                    data: [],
                    borderColor: '#4CAF50',
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    } catch (error) {
        console.error('Error initializing charts:', error);
    }
}

async function fetchEvents(info, successCallback, failureCallback) {
    try {
        const token = localStorage.getItem('token');
        const baseUrl = 'http://localhost:5000';
        const response = await fetch(`${baseUrl}/api/events?start=${info.startStr}&end=${info.endStr}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            mode: 'cors'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const events = await response.json();
        successCallback(events);
    } catch (error) {
        console.error('Error fetching events:', error);
        failureCallback(error);
        successCallback([]);
    }
}

// Handle date selection in the calendar
function handleDateSelect(info) {
    const quickEventModal = new bootstrap.Modal(document.getElementById('quickEventModal'));
    document.getElementById('eventStart').value = info.startStr;
    document.getElementById('eventEnd').value = info.endStr;
    quickEventModal.show();
}

// Fetch dashboard data
async function fetchDashboardData() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/dashboard', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch dashboard data');
        }

        const data = await response.json();
        updateDashboard(data);
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
    }
}

function setupConnections() {
    setupEventSource();
}

function setupEventSource() {
    try {
        const token = localStorage.getItem('token');
        const baseUrl = 'http://localhost:5000';
        
        if (window.state.eventSource) {
            window.state.eventSource.close();
        }

        const url = new URL(`${baseUrl}/api/events/stream`);
        url.searchParams.append('token', token);
        
        window.state.eventSource = new EventSource(url, { 
            withCredentials: true 
        });
        
        window.state.eventSource.onmessage = handleEventSourceMessage;
        window.state.eventSource.onerror = handleEventSourceError;
    } catch (error) {
        console.error('EventSource setup error:', error);
    }
}

// Clean up function
function cleanup() {
    if (window.state.eventSource) {
        window.state.eventSource.close();
    }
}

// Add cleanup on page unload
window.addEventListener('beforeunload', cleanup);

// Event handlers
function handleEventSourceMessage(event) {
    try {
        const data = JSON.parse(event.data);
        updateDashboard(data);
    } catch (error) {
        console.error('EventSource message error:', error);
    }
}

function handleEventSourceError(error) {
    console.error('EventSource error:', error);
    setTimeout(setupEventSource, 5000);
}

// Add animations to chart updates
function updateDashboard(data) {
    if (!data) return;

    try {
        if (window.state.charts.revenue && data.revenue) {
            window.state.charts.revenue.data.labels = data.revenue.labels;
            window.state.charts.revenue.data.datasets[0].data = data.revenue.data;
            window.state.charts.revenue.update('active');
        }

        if (window.state.charts.events && data.events) {
            window.state.charts.events.data.labels = data.events.labels;
            window.state.charts.events.data.datasets[0].data = data.events.data;
            window.state.charts.events.update('active');
        }
    } catch (error) {
        console.error('Error updating dashboard:', error);
    }
}

// Add dark mode toggle
function setupDarkModeToggle() {
    const toggle = document.getElementById('darkModeToggle');
    toggle.addEventListener('change', () => {
        document.body.classList.toggle('dark-mode', toggle.checked);
        localStorage.setItem('darkMode', toggle.checked);
    });

    // Load saved preference
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    document.body.classList.toggle('dark-mode', isDarkMode);
    toggle.checked = isDarkMode;
}

// Update welcome message dynamically based on time of day
function updateWelcomeMessage() {
    const welcomeName = document.getElementById('welcomeName');
    const hour = new Date().getHours();
    let greeting = 'Welcome back';

    if (hour < 12) {
        greeting = 'Good Morning';
    } else if (hour < 18) {
        greeting = 'Good Afternoon';
    } else {
        greeting = 'Good Evening';
    }

    welcomeName.textContent = `${greeting}, ${localStorage.getItem('userName') || 'User'}!`;
}

// Add tooltips to interactive elements
function initializeTooltips() {
    const tooltipElements = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipElements.forEach(el => new bootstrap.Tooltip(el));
}

// Enhance loader with animations
function showLoader() {
    const loader = document.querySelector('.dashboard-loader');
    if (loader) {
        loader.style.display = 'block';
        loader.classList.add('fade-in');
    }
}

function hideLoader() {
    const loader = document.querySelector('.dashboard-loader');
    if (loader) {
        loader.classList.add('fade-out');
        setTimeout(() => {
            loader.style.display = 'none';
            loader.classList.remove('fade-in', 'fade-out');
        }, 500);
    }
}