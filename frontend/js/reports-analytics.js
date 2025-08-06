// Initialize Charts and DateRangePicker
let revenueTrendChart;
let eventTypeChart;
let attendanceChart;
let satisfactionChart;

document.addEventListener('DOMContentLoaded', function() {
    initializeDateRangePickers();
    initializeCharts();
    setupEventListeners();
    loadDashboardData();
    loadTopEvents();
});

function initializeDateRangePickers() {
    // Main date range picker
    $('#dateRange').daterangepicker({
        startDate: moment().subtract(30, 'days'),
        endDate: moment(),
        ranges: {
            'Today': [moment(), moment()],
            'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
            'Last 7 Days': [moment().subtract(6, 'days'), moment()],
            'Last 30 Days': [moment().subtract(29, 'days'), moment()],
            'This Month': [moment().startOf('month'), moment().endOf('month')],
            'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
        }
    }, function(start, end) {
        updateDashboard(start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD'));
    });

    // Report modal date range picker
    $('#reportDateRange').daterangepicker({
        startDate: moment().subtract(30, 'days'),
        endDate: moment()
    });
}

function initializeCharts() {
    // Revenue Trend Chart
    const revenueTrendCtx = document.getElementById('revenueTrendChart').getContext('2d');
    revenueTrendChart = new Chart(revenueTrendCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Current Period',
                data: [65000, 75000, 85000, 95000, 110000, 125000],
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1
            }, {
                label: 'Previous Period',
                data: [55000, 65000, 75000, 85000, 95000, 105000],
                borderColor: 'rgb(192, 75, 75)',
                tension: 0.1,
                borderDash: [5, 5]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top'
                },
                title: {
                    display: true,
                    text: 'Revenue Trends'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });

    // Event Type Chart
    const eventTypeCtx = document.getElementById('eventTypeChart').getContext('2d');
    eventTypeChart = new Chart(eventTypeCtx, {
        type: 'doughnut',
        data: {
            labels: ['Conferences', 'Workshops', 'Seminars', 'Other'],
            datasets: [{
                data: [45000, 35000, 25000, 20000],
                backgroundColor: [
                    'rgb(255, 99, 132)',
                    'rgb(54, 162, 235)',
                    'rgb(255, 205, 86)',
                    'rgb(75, 192, 192)'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });

    // Attendance Chart
    const attendanceCtx = document.getElementById('attendanceChart').getContext('2d');
    attendanceChart = new Chart(attendanceCtx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Attendance',
                data: [200, 250, 300, 280, 320, 350],
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
                borderColor: 'rgb(75, 192, 192)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Satisfaction Chart
    const satisfactionCtx = document.getElementById('satisfactionChart').getContext('2d');
    satisfactionChart = new Chart(satisfactionCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Satisfaction Score',
                data: [4.5, 4.6, 4.7, 4.6, 4.8, 4.8],
                borderColor: 'rgb(153, 102, 255)',
                tension: 0.1,
                fill: true,
                backgroundColor: 'rgba(153, 102, 255, 0.2)'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    min: 0,
                    max: 5,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

function setupEventListeners() {
    // Generate Report Button
    document.getElementById('generateReportBtn').addEventListener('click', () => {
        $('#generateReportModal').modal('show');
    });

    // Generate Button in Modal
    document.getElementById('generateBtn').addEventListener('click', handleReportGeneration);

    // Schedule Report Button
    document.getElementById('scheduleReportBtn').addEventListener('click', () => {
        // TODO: Implement report scheduling functionality
        showToast('Report scheduling coming soon!', 'info');
    });

    // Filter Change Events
    ['eventTypeFilter', 'metricsFilter', 'comparisonFilter'].forEach(filterId => {
        document.getElementById(filterId).addEventListener('change', () => {
            const dateRange = $('#dateRange').data('daterangepicker');
            updateDashboard(dateRange.startDate.format('YYYY-MM-DD'), 
                          dateRange.endDate.format('YYYY-MM-DD'));
        });
    });
}

async function loadDashboardData() {
    try {
        const response = await fetch('/api/dashboard-data');
        const data = await response.json();
        updateDashboardMetrics(data);
        updateCharts(data);
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showToast('Failed to load dashboard data', 'error');
    }
}

async function loadTopEvents() {
    try {
        const response = await fetch('/api/top-events');
        const events = await response.json();
        populateTopEventsTable(events);
    } catch (error) {
        console.error('Error loading top events:', error);
        showToast('Failed to load top events', 'error');
    }
}

function updateDashboard(startDate, endDate) {
    // TODO: Implement real API call
    console.log(`Updating dashboard for date range: ${startDate} to ${endDate}`);
    // Simulate API call and data update
    setTimeout(() => {
        // Update charts and metrics with new data
        showToast('Dashboard updated successfully', 'success');
    }, 1000);
}

function handleReportGeneration() {
    const form = document.getElementById('reportForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const formData = new FormData(form);
    generateReport(formData)
        .then(() => {
            $('#generateReportModal').modal('hide');
            showToast('Report generated successfully', 'success');
            form.reset();
        })
        .catch(error => {
            console.error('Error generating report:', error);
            showToast('Failed to generate report', 'error');
        });
}

// Helper Functions
function updateDashboardMetrics(data) {
    document.getElementById('totalRevenue').textContent = formatCurrency(data.totalRevenue);
    document.getElementById('totalEvents').textContent = data.totalEvents;
    document.getElementById('avgAttendance').textContent = data.averageAttendance;
    document.getElementById('custSatisfaction').textContent = data.customerSatisfaction.toFixed(1) + '/5';
}

function updateCharts(data) {
    // Update each chart with new data
    revenueTrendChart.data.datasets[0].data = data.revenueTrend;
    revenueTrendChart.update();

    eventTypeChart.data.datasets[0].data = data.eventTypeRevenue;
    eventTypeChart.update();

    attendanceChart.data.datasets[0].data = data.attendanceTrend;
    attendanceChart.update();

    satisfactionChart.data.datasets[0].data = data.satisfactionTrend;
    satisfactionChart.update();
}

function populateTopEventsTable(events) {
    const tableBody = document.querySelector('#topEventsTable tbody');
    tableBody.innerHTML = '';

    events.forEach(event => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${event.name}</td>
            <td>${event.type}</td>
            <td>${formatDate(event.date)}</td>
            <td>${formatCurrency(event.revenue)}</td>
            <td>${event.attendance}</td>
            <td>${event.satisfaction.toFixed(1)}/5</td>
        `;
        tableBody.appendChild(row);
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// API Calls
async function generateReport(formData) {
    // TODO: Replace with actual API call
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({ success: true });
        }, 2000);
    });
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