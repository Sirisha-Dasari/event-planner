// Initialize DataTables
let ticketTypesTable;
let transactionsTable;

document.addEventListener('DOMContentLoaded', function() {
    initializeTables();
    loadEventOptions();
    setupEventListeners();
    loadDashboardStats();
});

function initializeTables() {
    // Initialize Ticket Types Table
    ticketTypesTable = $('#ticketTypesTable').DataTable({
        responsive: true,
        pageLength: 10,
        order: [[1, 'asc']],
        ajax: {
            url: '/api/ticket-types',
            dataSrc: function(json) {
                return json.data.map(ticket => ({
                    name: ticket.name,
                    event: ticket.eventName,
                    price: formatCurrency(ticket.price),
                    available: ticket.available,
                    sold: ticket.sold,
                    status: createStatusBadge(ticket.status),
                    actions: createActionButtons(ticket.id)
                }));
            }
        }
    });

    // Initialize Transactions Table
    transactionsTable = $('#transactionsTable').DataTable({
        responsive: true,
        pageLength: 5,
        order: [[5, 'desc']],
        ajax: {
            url: '/api/ticket-transactions',
            dataSrc: function(json) {
                return json.data.map(transaction => ({
                    id: transaction.id,
                    customer: transaction.customerName,
                    ticketType: transaction.ticketType,
                    quantity: transaction.quantity,
                    total: formatCurrency(transaction.total),
                    date: formatDate(transaction.date),
                    status: createTransactionBadge(transaction.status)
                }));
            }
        }
    });
}

// Load Event Options for Create Ticket Form
async function loadEventOptions() {
    try {
        const response = await fetch('/api/events');
        const events = await response.json();
        
        const select = document.querySelector('select[name="eventId"]');
        select.innerHTML = '<option value="">Select Event</option>';
        
        events.forEach(event => {
            const option = document.createElement('option');
            option.value = event.id;
            option.textContent = event.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading events:', error);
        showToast('Failed to load events', 'error');
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Create Ticket Button
    document.getElementById('saveTicketBtn').addEventListener('click', handleTicketCreation);

    // Export Button
    document.getElementById('exportTicketsBtn').addEventListener('click', exportTicketData);

    // Form Validation
    const form = document.getElementById('createTicketForm');
    form.addEventListener('input', validateForm);
}

// Load Dashboard Statistics
async function loadDashboardStats() {
    try {
        const response = await fetch('/api/ticket-stats');
        const stats = await response.json();
        
        updateDashboardStats(stats);
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        showToast('Failed to load statistics', 'error');
    }
}

// Handle Ticket Creation
async function handleTicketCreation() {
    const form = document.getElementById('createTicketForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const formData = new FormData(form);
    const ticketData = Object.fromEntries(formData.entries());

    try {
        const response = await createTicket(ticketData);
        if (response.success) {
            $('#createTicketModal').modal('hide');
            ticketTypesTable.ajax.reload();
            showToast('Ticket type created successfully', 'success');
            form.reset();
        }
    } catch (error) {
        showToast('Failed to create ticket type', 'error');
        console.error('Error creating ticket:', error);
    }
}

// API Calls
async function createTicket(ticketData) {
    // TODO: Replace with actual API call
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({ success: true });
        }, 1000);
    });
}

// Export Ticket Data
function exportTicketData() {
    const format = prompt('Choose export format (csv/excel/pdf):', 'csv');
    if (!format) return;

    try {
        switch (format.toLowerCase()) {
            case 'csv':
                exportToCSV();
                break;
            case 'excel':
                exportToExcel();
                break;
            case 'pdf':
                exportToPDF();
                break;
            default:
                showToast('Invalid format selected', 'error');
        }
    } catch (error) {
        console.error('Error exporting data:', error);
        showToast('Failed to export data', 'error');
    }
}

// Helper Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function createStatusBadge(status) {
    const colors = {
        active: 'success',
        paused: 'warning',
        sold_out: 'danger',
        expired: 'secondary'
    };
    return `<span class="badge bg-${colors[status]}">${status.replace('_', ' ').toUpperCase()}</span>`;
}

function createTransactionBadge(status) {
    const colors = {
        completed: 'success',
        pending: 'warning',
        refunded: 'danger',
        failed: 'secondary'
    };
    return `<span class="badge bg-${colors[status]}">${status.toUpperCase()}</span>`;
}

function createActionButtons(ticketId) {
    return `
        <div class="btn-group">
            <button class="btn btn-sm btn-outline-primary" onclick="editTicket(${ticketId})">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-outline-warning" onclick="pauseTicket(${ticketId})">
                <i class="fas fa-pause"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteTicket(${ticketId})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
}

function updateDashboardStats(stats) {
    document.getElementById('totalTickets').textContent = stats.totalTickets.toLocaleString();
    document.getElementById('totalRevenue').textContent = formatCurrency(stats.totalRevenue);
    document.getElementById('availableTickets').textContent = stats.availableTickets.toLocaleString();
    document.getElementById('refundRate').textContent = stats.refundRate.toFixed(1) + '%';
}

function validateForm() {
    const form = document.getElementById('createTicketForm');
    const submitButton = document.getElementById('saveTicketBtn');
    submitButton.disabled = !form.checkValidity();
}

// Export Functions
function exportToCSV() {
    // TODO: Implement CSV export
    showToast('Exporting to CSV...', 'info');
}

function exportToExcel() {
    // TODO: Implement Excel export
    showToast('Exporting to Excel...', 'info');
}

function exportToPDF() {
    // TODO: Implement PDF export
    showToast('Exporting to PDF...', 'info');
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