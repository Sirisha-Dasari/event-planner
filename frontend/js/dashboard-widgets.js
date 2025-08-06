document.addEventListener('DOMContentLoaded', function() {
    initializeDragAndDrop();
    loadWidgetPreferences();
    initializeWidgetControls();
});

// Initialize Drag and Drop
function initializeDragAndDrop() {
    const widgetContainer = document.querySelector('.dashboard-widgets');
    new Sortable(widgetContainer, {
        animation: 150,
        handle: '.widget-header',
        ghostClass: 'widget-ghost',
        onEnd: function() {
            saveWidgetOrder();
        }
    });
}

// Widget Controls
function initializeWidgetControls() {
    document.querySelectorAll('.widget').forEach(widget => {
        // Minimize/Maximize
        widget.querySelector('.widget-minimize')?.addEventListener('click', () => {
            widget.querySelector('.widget-content').classList.toggle('collapsed');
            saveWidgetState(widget.id, 'minimized');
        });

        // Refresh
        widget.querySelector('.widget-refresh')?.addEventListener('click', async () => {
            await refreshWidgetData(widget.id);
        });

        // Settings
        widget.querySelector('.widget-settings')?.addEventListener('click', () => {
            showWidgetSettings(widget.id);
        });
    });
}

// Save Widget Preferences
function saveWidgetOrder() {
    const order = Array.from(document.querySelectorAll('.widget')).map(widget => widget.id);
    localStorage.setItem('widgetOrder', JSON.stringify(order));
}

function saveWidgetState(widgetId, state) {
    const widget = document.getElementById(widgetId);
    if (state === 'minimized') {
        widget.querySelector('.widget-content').style.transition = 'all 0.3s ease-in-out';
    }
    const states = JSON.parse(localStorage.getItem('widgetStates') || '{}');
    states[widgetId] = state;
    localStorage.setItem('widgetStates', JSON.stringify(states));
}

// Load Widget Preferences
function loadWidgetPreferences() {
    // Load widget order
    const order = JSON.parse(localStorage.getItem('widgetOrder') || '[]');
    const container = document.querySelector('.dashboard-widgets');
    
    order.forEach(widgetId => {
        const widget = document.getElementById(widgetId);
        if (widget) {
            container.appendChild(widget);
        }
    });

    // Load widget states
    const states = JSON.parse(localStorage.getItem('widgetStates') || '{}');
    Object.entries(states).forEach(([widgetId, state]) => {
        const widget = document.getElementById(widgetId);
        if (widget && state === 'minimized') {
            widget.querySelector('.widget-content').classList.add('collapsed');
        }
    });
}

// Refresh Widget Data
async function refreshWidgetData(widgetId) {
    const widget = document.getElementById(widgetId);
    if (!widget) return;

    try {
        // Show loading state
        widget.classList.add('loading');
        widget.classList.add('refreshing');

        // Fetch new data based on widget type
        const data = await fetchWidgetData(widgetId);
        updateWidgetContent(widgetId, data);

    } catch (error) {
        console.error(`Error refreshing widget ${widgetId}:`, error);
        showError(`Failed to refresh ${widget.querySelector('.widget-title').textContent}`);
    } finally {
        setTimeout(() => widget.classList.remove('refreshing'), 500);
        widget.classList.remove('loading');
    }
}

// Widget Settings Modal
function showWidgetSettings(widgetId) {
    const widget = document.getElementById(widgetId);
    const title = widget.querySelector('.widget-title').textContent;

    Swal.fire({
        title: `${title} Settings`,
        html: generateSettingsForm(widgetId),
        confirmButtonText: 'Save Changes',
        showCancelButton: true,
        preConfirm: () => {
            return collectSettingsData(widgetId);
        }
    }).then((result) => {
        if (result.isConfirmed) {
            saveWidgetSettings(widgetId, result.value);
            refreshWidgetData(widgetId);
        }
    });
}

// Generate Settings Form
function generateSettingsForm(widgetId) {
    const settings = getWidgetSettings(widgetId);
    
    switch(widgetId) {
        case 'revenueWidget':
            return `
                <div class="mb-3">
                    <label class="form-label">Time Range</label>
                    <select class="form-select" id="timeRange">
                        <option value="daily" ${settings.timeRange === 'daily' ? 'selected' : ''}>Daily</option>
                        <option value="weekly" ${settings.timeRange === 'weekly' ? 'selected' : ''}>Weekly</option>
                        <option value="monthly" ${settings.timeRange === 'monthly' ? 'selected' : ''}>Monthly</option>
                    </select>
                </div>
                <div class="mb-3">
                    <label class="form-label">Chart Type</label>
                    <select class="form-select" id="chartType">
                        <option value="line" ${settings.chartType === 'line' ? 'selected' : ''}>Line</option>
                        <option value="bar" ${settings.chartType === 'bar' ? 'selected' : ''}>Bar</option>
                        <option value="area" ${settings.chartType === 'area' ? 'selected' : ''}>Area</option>
                    </select>
                </div>
            `;
        // Add more widget types as needed
        default:
            return '<p>No settings available for this widget.</p>';
    }
}

// Save Widget Settings
function saveWidgetSettings(widgetId, settings) {
    const allSettings = JSON.parse(localStorage.getItem('widgetSettings') || '{}');
    allSettings[widgetId] = settings;
    localStorage.setItem('widgetSettings', JSON.stringify(allSettings));
}

// Get Widget Settings
function getWidgetSettings(widgetId) {
    const allSettings = JSON.parse(localStorage.getItem('widgetSettings') || '{}');
    return allSettings[widgetId] || getDefaultSettings(widgetId);
}

// Default Settings
function getDefaultSettings(widgetId) {
    const defaults = {
        revenueWidget: {
            timeRange: 'weekly',
            chartType: 'line'
        },
        // Add more default settings as needed
    };
    return defaults[widgetId] || {};
}

// Error Handling
function showError(message) {
    Swal.fire({
        icon: 'error',
        title: 'Error',
        text: message,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000
    });
}