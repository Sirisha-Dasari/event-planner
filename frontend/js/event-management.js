// Initialize DataTable
let eventsTable;
document.addEventListener('DOMContentLoaded', function() {
    initializeDataTable();
    initializeDatePickers();
    setupEventListeners();
});

function initializeDataTable() {
    eventsTable = $('#eventsTable').DataTable({
        responsive: true,
        pageLength: 10,
        order: [[1, 'asc']],
        columns: [
            { data: 'select', orderable: false },
            { data: 'name' },
            { data: 'date' },
            { data: 'category' },
            { data: 'status' },
            { data: 'ticketsSold' },
            { data: 'revenue' },
            { data: 'actions', orderable: false }
        ],
        ajax: {
            url: '/api/events',
            dataSrc: function(json) {
                return json.data.map(event => ({
                    select: `<input type="checkbox" class="event-select" value="${event.id}">`,
                    name: event.name,
                    date: formatDate(event.date),
                    category: formatCategory(event.category),
                    status: createStatusBadge(event.status),
                    ticketsSold: event.ticketsSold,
                    revenue: formatCurrency(event.revenue),
                    actions: createActionButtons(event.id)
                }));
            }
        }
    });
}

// Initialize Date Pickers
function initializeDatePickers() {
    flatpickr(".datepicker", {
        dateFormat: "Y-m-d",
        minDate: "today"
    });

    flatpickr(".timepicker", {
        enableTime: true,
        noCalendar: true,
        dateFormat: "H:i",
        time_24hr: false
    });

    flatpickr("#dateRangeFilter", {
        mode: "range",
        dateFormat: "Y-m-d",
        onChange: function(selectedDates) {
            if (selectedDates.length === 2) {
                filterEvents();
            }
        }
    });
}

// Setup Event Listeners
function setupEventListeners() {
    // Select All Checkbox
    document.getElementById('selectAll').addEventListener('change', function() {
        const checkboxes = document.getElementsByClassName('event-select');
        Array.from(checkboxes).forEach(checkbox => {
            checkbox.checked = this.checked;
        });
    });

    // Bulk Actions Button
    document.getElementById('bulkActionsBtn').addEventListener('click', function() {
        const selectedEvents = getSelectedEvents();
        if (selectedEvents.length === 0) {
            showToast('Please select at least one event', 'warning');
            return;
        }
        $('#bulkActionsModal').modal('show');
    });

    // Filter Change Events
    ['statusFilter', 'categoryFilter'].forEach(filterId => {
        document.getElementById(filterId).addEventListener('change', filterEvents);
    });

    // Reset Filters
    document.getElementById('resetFilters').addEventListener('click', resetFilters);

    // Create Event Form
    document.getElementById('saveEventBtn').addEventListener('click', handleEventCreation);

    // Bulk Action Buttons
    document.querySelectorAll('.list-group-item').forEach(button => {
        button.addEventListener('click', handleBulkAction);
    });
}

// Event Creation Handler
async function handleEventCreation() {
    const form = document.getElementById('createEventForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const formData = new FormData(form);
    const eventData = Object.fromEntries(formData.entries());

    try {
        const response = await createEvent(eventData);
        if (response.success) {
            $('#createEventModal').modal('hide');
            eventsTable.ajax.reload();
            showToast('Event created successfully', 'success');
            form.reset();
        }
    } catch (error) {
        showToast('Failed to create event', 'error');
        console.error('Error creating event:', error);
    }
}

// Bulk Action Handler
async function handleBulkAction(e) {
    const action = e.currentTarget.dataset.action;
    const selectedEvents = getSelectedEvents();

    try {
        switch (action) {
            case 'publish':
                await updateEventsStatus(selectedEvents, 'published');
                break;
            case 'cancel':
                await updateEventsStatus(selectedEvents, 'cancelled');
                break;
            case 'delete':
                if (confirm('Are you sure you want to delete the selected events?')) {
                    await deleteEvents(selectedEvents);
                }
                break;
            case 'export':
                exportEvents(selectedEvents);
                break;
        }
        $('#bulkActionsModal').modal('hide');
        eventsTable.ajax.reload();
        showToast('Bulk action completed successfully', 'success');
    } catch (error) {
        showToast('Failed to complete bulk action', 'error');
        console.error('Error performing bulk action:', error);
    }
}

// API Calls
async function createEvent(eventData) {
    // TODO: Replace with actual API call
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({ success: true });
        }, 1000);
    });
}

async function updateEventsStatus(eventIds, status) {
    // TODO: Replace with actual API call
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({ success: true });
        }, 1000);
    });
}

async function deleteEvents(eventIds) {
    // TODO: Replace with actual API call
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({ success: true });
        }, 1000);
    });
}

// Helper Functions
function getSelectedEvents() {
    const checkboxes = document.getElementsByClassName('event-select');
    return Array.from(checkboxes)
        .filter(checkbox => checkbox.checked)
        .map(checkbox => checkbox.value);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatCategory(category) {
    return category.charAt(0).toUpperCase() + category.slice(1);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function createStatusBadge(status) {
    const colors = {
        draft: 'secondary',
        published: 'success',
        ongoing: 'primary',
        completed: 'info',
        cancelled: 'danger'
    };
    return `<span class="badge bg-${colors[status]}">${formatCategory(status)}</span>`;
}

function createActionButtons(eventId) {
    return `
        <div class="btn-group">
            <button class="btn btn-sm btn-outline-primary" onclick="editEvent(${eventId})">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteEvent(${eventId})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
}

function filterEvents() {
    const status = document.getElementById('statusFilter').value;
    const category = document.getElementById('categoryFilter').value;
    const dateRange = document.getElementById('dateRangeFilter').value;

    eventsTable.ajax.reload();
}

function resetFilters() {
    document.getElementById('statusFilter').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('dateRangeFilter').value = '';
    filterEvents();
}

function exportEvents(eventIds) {
    // TODO: Implement export functionality
    console.log('Exporting events:', eventIds);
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