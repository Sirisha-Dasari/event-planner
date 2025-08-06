class WidgetInteractionManager {
    constructor() {
        this.stateManager = window.widgetStateManager;
        this.dragInstance = null;
        this.resizeObserver = null;
        this.initializeInteractions();
    }

    // Initialize all widget interactions
    initializeInteractions() {
        this.setupDragAndDrop();
        this.setupResizeObserver();
        this.setupWidgetControls();
        this.setupEventListeners();
        this.initializeChartInteractions();
    }

    // Drag and Drop
    setupDragAndDrop() {
        const container = document.querySelector('.dashboard-widgets');
        this.dragInstance = new Sortable(container, {
            animation: 150,
            handle: '.widget-header',
            ghostClass: 'widget-ghost',
            onEnd: (evt) => this.handleWidgetReorder(evt),
            onStart: (evt) => this.handleDragStart(evt),
            onMove: (evt) => this.handleDragMove(evt)
        });
    }

    handleWidgetReorder(evt) {
        const widgetOrder = Array.from(document.querySelectorAll('.widget'))
            .map(widget => widget.id);
        
        localStorage.setItem('widgetOrder', JSON.stringify(widgetOrder));
        this.updateWidgetLayout();
    }

    // Resize Observer
    setupResizeObserver() {
        this.resizeObserver = new ResizeObserver(entries => {
            entries.forEach(entry => {
                const widgetId = entry.target.id;
                this.handleWidgetResize(widgetId, entry.contentRect);
            });
        });

        document.querySelectorAll('.widget').forEach(widget => {
            this.resizeObserver.observe(widget);
        });
    }

    handleWidgetResize(widgetId, dimensions) {
        const widget = document.getElementById(widgetId);
        const chart = widget.querySelector('canvas');
        
        if (chart) {
            const instance = Chart.getChart(chart);
            if (instance) {
                instance.resize();
            }
        }
    }

    // Widget Controls
    setupWidgetControls() {
        document.querySelectorAll('.widget').forEach(widget => {
            const controls = {
                minimize: widget.querySelector('.widget-minimize'),
                refresh: widget.querySelector('.widget-refresh'),
                settings: widget.querySelector('.widget-settings')
            };

            if (controls.minimize) {
                controls.minimize.addEventListener('click', () => 
                    this.toggleWidgetMinimize(widget.id)
                );
            }

            if (controls.refresh) {
                controls.refresh.addEventListener('click', () => 
                    this.refreshWidget(widget.id)
                );
            }

            if (controls.settings) {
                controls.settings.addEventListener('click', () => 
                    this.showWidgetSettings(widget.id)
                );
            }
        });
    }

    // Event Listeners
    setupEventListeners() {
        // Task Widget Interactions
        document.querySelectorAll('.task-item').forEach(task => {
            task.querySelector('input[type="checkbox"]')?.addEventListener('change', (e) => 
                this.handleTaskStatusChange(task.dataset.taskId, e.target.checked)
            );
        });

        // Chart Interactions
        document.querySelectorAll('.chart-container').forEach(chart => {
            chart.addEventListener('mousemove', (e) => this.handleChartHover(e));
            chart.addEventListener('click', (e) => this.handleChartClick(e));
        });

        // Filter Controls
        document.querySelectorAll('.widget-filter').forEach(filter => {
            filter.addEventListener('change', (e) => 
                this.handleFilterChange(e.target.closest('.widget').id, e.target.value)
            );
        });
    }

    // Widget Actions
    async toggleWidgetMinimize(widgetId) {
        const widget = document.getElementById(widgetId);
        const content = widget.querySelector('.widget-content');
        const isMinimized = content.classList.toggle('collapsed');

        // Save state
        const minimizedWidgets = JSON.parse(localStorage.getItem('minimizedWidgets') || '[]');
        if (isMinimized) {
            minimizedWidgets.push(widgetId);
        } else {
            const index = minimizedWidgets.indexOf(widgetId);
            if (index > -1) minimizedWidgets.splice(index, 1);
        }
        localStorage.setItem('minimizedWidgets', JSON.stringify(minimizedWidgets));

        // Trigger resize event for charts
        window.dispatchEvent(new Event('resize'));
    }

    async refreshWidget(widgetId) {
        const refreshButton = document.querySelector(`#${widgetId} .widget-refresh`);
        refreshButton.classList.add('rotating');

        try {
            await this.stateManager.loadWidgetData(widgetId);
            this.showSuccessToast('Widget refreshed successfully');
        } catch (error) {
            this.showErrorToast('Failed to refresh widget');
        } finally {
            refreshButton.classList.remove('rotating');
        }
    }

    async showWidgetSettings(widgetId) {
        const currentSettings = this.stateManager.getState(widgetId).settings;
        const settingsConfig = this.getWidgetSettingsConfig(widgetId);

        const { value: formValues } = await Swal.fire({
            title: 'Widget Settings',
            html: this.generateSettingsForm(settingsConfig, currentSettings),
            focusConfirm: false,
            showCancelButton: true,
            preConfirm: () => this.collectFormValues(settingsConfig)
        });

        if (formValues) {
            try {
                await this.stateManager.updateWidgetSettings(widgetId, formValues);
                this.showSuccessToast('Settings updated successfully');
            } catch (error) {
                this.showErrorToast('Failed to update settings');
            }
        }
    }

    // Chart Interactions
    initializeChartInteractions() {
        Chart.defaults.plugins.tooltip.callbacks.label = function(context) {
            return this.formatTooltipLabel(context);
        }.bind(this);

        Chart.defaults.plugins.legend.onClick = function(e, legendItem, legend) {
            this.handleLegendClick(e, legendItem, legend);
        }.bind(this);
    }

    handleChartHover(e) {
        const chart = Chart.getChart(e.target);
        if (!chart) return;

        const elements = chart.getElementsAtEventForMode(e, 'nearest', { intersect: true }, false);
        if (elements.length) {
            e.target.style.cursor = 'pointer';
        } else {
            e.target.style.cursor = 'default';
        }
    }

    handleChartClick(e) {
        const chart = Chart.getChart(e.target);
        if (!chart) return;

        const elements = chart.getElementsAtEventForMode(e, 'nearest', { intersect: true }, false);
        if (elements.length) {
            const element = elements[0];
            this.handleDataPointClick(chart, element);
        }
    }

    // Utility Functions
    showSuccessToast(message) {
        Swal.fire({
            icon: 'success',
            title: message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
    }

    showErrorToast(message) {
        Swal.fire({
            icon: 'error',
            title: message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
    }

    formatTooltipLabel(context) {
        const value = context.raw;
        const label = context.dataset.label;
        
        if (typeof value === 'number') {
            return `${label}: ${new Intl.NumberFormat().format(value)}`;
        }
        return `${label}: ${value}`;
    }

    updateWidgetLayout() {
        const container = document.querySelector('.dashboard-widgets');
        const widgets = container.querySelectorAll('.widget');
        
        widgets.forEach(widget => {
            this.handleWidgetResize(widget.id, widget.getBoundingClientRect());
        });
    }
}

// Export singleton instance
export const widgetInteractions = new WidgetInteractionManager(); 