// Initialize date range picker
$(document).ready(function() {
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
        updateAnalytics(start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD'));
    });
});

// Initialize Charts
document.addEventListener('DOMContentLoaded', function() {
    initializeCharts();
    loadTopEvents();
});

// Revenue Trend Chart
let revenueTrendChart;
function initializeRevenueTrendChart() {
    const ctx = document.getElementById('revenueTrendChart').getContext('2d');
    revenueTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Revenue',
                data: [12000, 19000, 15000, 25000, 22000, 30000],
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
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'Revenue Trends Over Time'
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
}

// Category Revenue Chart
let categoryRevenueChart;
function initializeCategoryRevenueChart() {
    const ctx = document.getElementById('categoryRevenueChart').getContext('2d');
    categoryRevenueChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Conferences', 'Workshops', 'Weddings', 'Corporate', 'Other'],
            datasets: [{
                data: [15000, 12000, 9000, 8000, 6000],
                backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0',
                    '#9966FF'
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
}

// Demographics Chart
let demographicsChart;
function initializeDemographicsChart() {
    const ctx = document.getElementById('demographicsChart').getContext('2d');
    demographicsChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['18-24', '25-34', '35-44', '45-54', '55+'],
            datasets: [{
                label: 'Age Distribution',
                data: [15, 30, 25, 18, 12],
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
                    text: 'Attendee Age Distribution'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// Initialize all charts
function initializeCharts() {
    initializeRevenueTrendChart();
    initializeCategoryRevenueChart();
    initializeDemographicsChart();
}

// Update Analytics based on filters
async function updateAnalytics(startDate, endDate) {
    const category = document.getElementById('categoryFilter').value;
    const metric = document.getElementById('metricFilter').value;

    try {
        const data = await fetchAnalyticsData(startDate, endDate, category, metric);
        updateCharts(data);
        updateMetrics(data);
        updateTopEvents(data.topEvents);
    } catch (error) {
        console.error('Error updating analytics:', error);
        showToast('Failed to update analytics', 'error');
    }
}

// Fetch Analytics Data
async function fetchAnalyticsData(startDate, endDate, category, metric) {
    // TODO: Replace with actual API call
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({
                revenue: {
                    total: 45250,
                    trend: [12000, 19000, 15000, 25000, 22000, 30000],
                    byCategory: [15000, 12000, 9000, 8000, 6000]
                },
                tickets: {
                    total: 1250,
                    trend: [300, 450, 380, 600, 520, 700]
                },
                demographics: [15, 30, 25, 18, 12],
                topEvents: [
                    { name: 'Tech Conference 2024', revenue: 12500, tickets: 250, rating: 4.8 },
                    { name: 'Wedding Expo', revenue: 9000, tickets: 180, rating: 4.7 },
                    { name: 'Business Workshop', revenue: 6000, tickets: 120, rating: 4.9 }
                ]
            });
        }, 1000);
    });
}

// Update Charts with new data
function updateCharts(data) {
    // Update Revenue Trend Chart
    revenueTrendChart.data.datasets[0].data = data.revenue.trend;
    revenueTrendChart.update();

    // Update Category Revenue Chart
    categoryRevenueChart.data.datasets[0].data = data.revenue.byCategory;
    categoryRevenueChart.update();

    // Update Demographics Chart
    demographicsChart.data.datasets[0].data = data.demographics;
    demographicsChart.update();
}

// Update Metrics
function updateMetrics(data) {
    document.querySelector('.metric-card:nth-child(1) h2').textContent = 
        '$' + data.revenue.total.toLocaleString();
    document.querySelector('.metric-card:nth-child(2) h2').textContent = 
        data.tickets.total.toLocaleString();
}

// Load Top Events
function loadTopEvents() {
    const tableBody = document.getElementById('topEventsTable');
    tableBody.innerHTML = '';

    // TODO: Replace with actual API data
    const topEvents = [
        { name: 'Tech Conference 2024', revenue: 12500, tickets: 250, rating: 4.8 },
        { name: 'Wedding Expo', revenue: 9000, tickets: 180, rating: 4.7 },
        { name: 'Business Workshop', revenue: 6000, tickets: 120, rating: 4.9 }
    ];

    topEvents.forEach(event => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${event.name}</td>
            <td>$${event.revenue.toLocaleString()}</td>
            <td>${event.tickets}</td>
            <td>${event.rating} ⭐</td>
        `;
        tableBody.appendChild(row);
    });
}

// Export Analytics Report
document.getElementById('exportData').addEventListener('click', function() {
    exportAnalyticsReport();
});

async function exportAnalyticsReport() {
    try {
        const startDate = $('#dateRange').data('daterangepicker').startDate.format('YYYY-MM-DD');
        const endDate = $('#dateRange').data('daterangepicker').endDate.format('YYYY-MM-DD');
        const category = document.getElementById('categoryFilter').value;
        
        const data = await fetchAnalyticsData(startDate, endDate, category);
        generatePDF(data);
    } catch (error) {
        console.error('Error exporting report:', error);
        showToast('Failed to export report', 'error');
    }
}

// Generate PDF Report
function generatePDF(data) {
    // TODO: Implement PDF generation
    console.log('Generating PDF with data:', data);
    showToast('Report downloaded successfully', 'success');
}

// Event Listeners for Filters
document.getElementById('categoryFilter').addEventListener('change', function() {
    const startDate = $('#dateRange').data('daterangepicker').startDate.format('YYYY-MM-DD');
    const endDate = $('#dateRange').data('daterangepicker').endDate.format('YYYY-MM-DD');
    updateAnalytics(startDate, endDate);
});

document.getElementById('metricFilter').addEventListener('change', function() {
    const startDate = $('#dateRange').data('daterangepicker').startDate.format('YYYY-MM-DD');
    const endDate = $('#dateRange').data('daterangepicker').endDate.format('YYYY-MM-DD');
    updateAnalytics(startDate, endDate);
});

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