// Initialize DataTable and Charts
let attendeesTable;
let ageChart;
let registrationChart;

document.addEventListener('DOMContentLoaded', function() {
    initializeDataTable();
    initializeCharts();
    setupEventListeners();
    loadDashboardStats();
    loadEventOptions();
});

function initializeDataTable() {
    attendeesTable = $('#attendeesTable').DataTable({
        responsive: true,
        pageLength: 10,
        order: [[4, 'desc']],
        columns: [
            { data: 'select', orderable: false },
            { data: 'name' },
            { data: 'email' },
            { data: 'ticketType' },
            { data: 'registrationDate' },
            { data: 'checkInStatus' },
            { data: 'actions', orderable: false }
        ],
        ajax: {
            url: '/api/attendees',
            dataSrc: function(json) {
                return json.data.map(attendee => ({
                    select: `<input type="checkbox" class="attendee-select" value="${attendee.id}">`,
                    name: attendee.name,
                    email: attendee.email,
                    ticketType: attendee.ticketType,
                    registrationDate: formatDate(attendee.registrationDate),
                    checkInStatus: createStatusBadge(attendee.checkInStatus),
                    actions: createActionButtons(attendee.id)
                }));
            }
        },
        dom: 'Bfrtip',
        buttons: [
            'copy', 'csv', 'excel', 'pdf', 'print'
        ]
    });
}

function initializeCharts() {
    // Age Distribution Chart
    const ageCtx = document.getElementById('ageChart').getContext('2d');
    ageChart = new Chart(ageCtx, {
        type: 'bar',
        data: {
            labels: ['18-24', '25-34', '35-44', '45-54', '55+'],
            datasets: [{
                label: 'Number of Attendees',
                data: [150, 300, 200, 100, 50],
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
                borderColor: 'rgb(54, 162, 235)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'Age Distribution'
                }
            }
        }
    });

    // Registration Timeline Chart
    const regCtx = document.getElementById('registrationChart').getContext('2d');
    registrationChart = new Chart(regCtx, {
        type: 'line',
        data: {
            labels: ['6 weeks', '5 weeks', '4 weeks', '3 weeks', '2 weeks', '1 week', 'Current'],
            datasets: [{
                label: 'Registrations',
                data: [50, 150, 250, 400, 600, 800, 1250],
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1,
                fill: true,
                backgroundColor: 'rgba(75, 192, 192, 0.2)'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'Registration Timeline'
                }
            }
        }
    });
}

function setupEventListeners() {
    // Select All Checkbox
    document.getElementById('selectAll').addEventListener('change', function() {
        const checkboxes = document.getElementsByClassName('attendee-select');
        Array.from(checkboxes).forEach(checkbox => {
            checkbox.checked = this.checked;
        });
    });

    // Import Button
    document.getElementById('importBtn').addEventListener('click', handleImport);

    // Send Email Button
    document.getElementById('sendEmailBtn').addEventListener('click', () => {
        const selectedAttendees = getSelectedAttendees();
        if (selectedAttendees.length > 0) {
            $('#sendEmailModal').modal('show');
        } else {
            showToast('Please select at least one attendee', 'warning');
        }
    });

    // Export Button
    document.getElementById('exportAttendeesBtn').addEventListener('click', exportAttendeeData);

    // Send Email Confirm Button
    document.getElementById('sendEmailConfirmBtn').addEventListener('click', handleEmailSend);
}

async function loadDashboardStats() {
    try {
        const response = await fetch('/api/attendee-stats');
        const stats = await response.json();
        updateDashboardStats(stats);
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        showToast('Failed to load statistics', 'error');
    }
}

async function loadEventOptions() {
    try {
        const response = await fetch('/api/events');
        const events = await response.json();
        
        const select = document.querySelector('#importAttendeesModal select');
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

async function handleImport() {
    const form = document.getElementById('importForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const formData = new FormData(form);
    try {
        const response = await importAttendees(formData);
        if (response.success) {
            $('#importAttendeesModal').modal('hide');
            attendeesTable.ajax.reload();
            showToast('Attendees imported successfully', 'success');
            form.reset();
        }
    } catch (error) {
        showToast('Failed to import attendees', 'error');
        console.error('Error importing attendees:', error);
    }
}

async function handleEmailSend() {
    const form = document.getElementById('emailForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const formData = new FormData(form);
    try {
        const response = await sendEmail(formData);
        if (response.success) {
            $('#sendEmailModal').modal('hide');
            showToast('Email sent successfully', 'success');
            form.reset();
        }
    } catch (error) {
        showToast('Failed to send email', 'error');
        console.error('Error sending email:', error);
    }
}

// Helper Functions
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function createStatusBadge(status) {
    const colors = {
        checked_in: 'success',
        not_checked_in: 'warning',
        cancelled: 'danger'
    };
    return `<span class="badge bg-${colors[status]}">${status.replace('_', ' ').toUpperCase()}</span>`;
}

function createActionButtons(attendeeId) {
    return `
        <div class="btn-group">
            <button class="btn btn-sm btn-outline-primary" onclick="editAttendee(${attendeeId})">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-outline-success" onclick="checkInAttendee(${attendeeId})">
                <i class="fas fa-check"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="removeAttendee(${attendeeId})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
}

function getSelectedAttendees() {
    const checkboxes = document.getElementsByClassName('attendee-select');
    return Array.from(checkboxes)
        .filter(checkbox => checkbox.checked)
        .map(checkbox => checkbox.value);
}

function updateDashboardStats(stats) {
    document.getElementById('totalAttendees').textContent = stats.totalAttendees.toLocaleString();
    document.getElementById('checkInRate').textContent = stats.checkInRate.toFixed(1) + '%';
    document.getElementById('newRegistrations').textContent = stats.newRegistrations.toLocaleString();
    document.getElementById('satisfactionRate').textContent = stats.satisfactionRate.toFixed(1) + '/5';
}

// API Calls
async function importAttendees(formData) {
    // TODO: Replace with actual API call
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({ success: true });
        }, 1000);
    });
}

async function sendEmail(formData) {
    // TODO: Replace with actual API call
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({ success: true });
        }, 1000);
    });
}

function exportAttendeeData() {
    const format = prompt('Choose export format (csv/excel/pdf):', 'csv');
    if (!format) return;

    try {
        switch (format.toLowerCase()) {
            case 'csv':
                attendeesTable.button('.buttons-csv').trigger();
                break;
            case 'excel':
                attendeesTable.button('.buttons-excel').trigger();
                break;
            case 'pdf':
                attendeesTable.button('.buttons-pdf').trigger();
                break;
            default:
                showToast('Invalid format selected', 'error');
        }
    } catch (error) {
        console.error('Error exporting data:', error);
        showToast('Failed to export data', 'error');
    }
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