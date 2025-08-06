class ReportBuilder {
    constructor() {
        this.reportConfig = {
            title: '',
            description: '',
            metrics: [],
            filters: [],
            visualizations: [],
            schedule: null
        };
        this.availableMetrics = new Map();
        this.availableVisualizations = new Map();
        this.initializeBuilder();
    }

    initializeBuilder() {
        this.setupMetrics();
        this.setupVisualizations();
        this.setupEventListeners();
        this.renderBuilder();
    }

    setupMetrics() {
        // Revenue Metrics
        this.availableMetrics.set('total_revenue', {
            name: 'Total Revenue',
            type: 'currency',
            category: 'financial',
            calculation: 'sum'
        });

        // Attendance Metrics
        this.availableMetrics.set('total_attendees', {
            name: 'Total Attendees',
            type: 'number',
            category: 'attendance',
            calculation: 'count'
        });

        // Event Metrics
        this.availableMetrics.set('event_performance', {
            name: 'Event Performance',
            type: 'percentage',
            category: 'performance',
            calculation: 'average'
        });
    }

    setupVisualizations() {
        // Line Chart
        this.availableVisualizations.set('line_chart', {
            name: 'Line Chart',
            type: 'line',
            supportedMetrics: ['currency', 'number', 'percentage'],
            options: {
                showLegend: true,
                enableAnimation: true,
                showDataLabels: false
            }
        });

        // Bar Chart
        this.availableVisualizations.set('bar_chart', {
            name: 'Bar Chart',
            type: 'bar',
            supportedMetrics: ['currency', 'number', 'percentage'],
            options: {
                isStacked: false,
                showValues: true,
                orientation: 'vertical'
            }
        });

        // Pie Chart
        this.availableVisualizations.set('pie_chart', {
            name: 'Pie Chart',
            type: 'pie',
            supportedMetrics: ['number', 'percentage'],
            options: {
                showLegend: true,
                enableAnimation: true,
                showLabels: true
            }
        });
    }

    renderBuilder() {
        const builderHTML = `
            <div class="report-builder">
                <div class="builder-header">
                    <h3>Custom Report Builder</h3>
                    <div class="builder-actions">
                        <button class="btn btn-outline-secondary" id="previewReport">
                            <i class="fas fa-eye"></i> Preview
                        </button>
                        <button class="btn btn-primary" id="saveReport">
                            <i class="fas fa-save"></i> Save Report
                        </button>
                    </div>
                </div>

                <div class="builder-content">
                    <!-- Report Details -->
                    <div class="builder-section">
                        <h5>Report Details</h5>
                        <div class="form-group">
                            <label>Report Title</label>
                            <input type="text" class="form-control" id="reportTitle" 
                                   placeholder="Enter report title">
                        </div>
                        <div class="form-group">
                            <label>Description</label>
                            <textarea class="form-control" id="reportDescription" 
                                      placeholder="Enter report description"></textarea>
                        </div>
                    </div>

                    <!-- Metrics Selection -->
                    <div class="builder-section">
                        <h5>Metrics</h5>
                        <div class="metrics-container">
                            ${this.renderMetricsSelection()}
                        </div>
                        <button class="btn btn-outline-primary btn-sm" id="addMetric">
                            <i class="fas fa-plus"></i> Add Metric
                        </button>
                    </div>

                    <!-- Filters -->
                    <div class="builder-section">
                        <h5>Filters</h5>
                        <div class="filters-container">
                            ${this.renderFilters()}
                        </div>
                        <button class="btn btn-outline-primary btn-sm" id="addFilter">
                            <i class="fas fa-plus"></i> Add Filter
                        </button>
                    </div>

                    <!-- Visualizations -->
                    <div class="builder-section">
                        <h5>Visualizations</h5>
                        <div class="visualizations-container">
                            ${this.renderVisualizations()}
                        </div>
                        <button class="btn btn-outline-primary btn-sm" id="addVisualization">
                            <i class="fas fa-plus"></i> Add Visualization
                        </button>
                    </div>

                    <!-- Schedule -->
                    <div class="builder-section">
                        <h5>Schedule Report</h5>
                        <div class="schedule-container">
                            ${this.renderScheduleOptions()}
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('reportBuilderContainer').innerHTML = builderHTML;
    }

    renderMetricsSelection() {
        let html = '<div class="selected-metrics">';
        this.reportConfig.metrics.forEach((metric, index) => {
            html += `
                <div class="metric-item" data-metric-index="${index}">
                    <select class="form-select metric-select">
                        ${Array.from(this.availableMetrics.entries()).map(([key, value]) => `
                            <option value="${key}" ${metric.key === key ? 'selected' : ''}>
                                ${value.name}
                            </option>
                        `).join('')}
                    </select>
                    <button class="btn btn-outline-danger btn-sm remove-metric">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });
        html += '</div>';
        return html;
    }

    renderFilters() {
        let html = '<div class="filter-list">';
        this.reportConfig.filters.forEach((filter, index) => {
            html += `
                <div class="filter-item" data-filter-index="${index}">
                    <div class="filter-content">
                        <select class="form-select filter-field">
                            ${this.getFilterFields().map(field => `
                                <option value="${field.key}" ${filter.field === field.key ? 'selected' : ''}>
                                    ${field.name}
                                </option>
                            `).join('')}
                        </select>
                        <select class="form-select filter-operator">
                            ${this.getFilterOperators().map(op => `
                                <option value="${op.key}" ${filter.operator === op.key ? 'selected' : ''}>
                                    ${op.name}
                                </option>
                            `).join('')}
                        </select>
                        <input type="text" class="form-control filter-value" 
                               value="${filter.value}" placeholder="Value">
                        <button class="btn btn-outline-danger btn-sm remove-filter">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        return html;
    }

    renderVisualizations() {
        let html = '<div class="visualization-list">';
        this.reportConfig.visualizations.forEach((viz, index) => {
            html += `
                <div class="visualization-item" data-viz-index="${index}">
                    <div class="viz-header">
                        <select class="form-select viz-type">
                            ${Array.from(this.availableVisualizations.entries()).map(([key, value]) => `
                                <option value="${key}" ${viz.type === key ? 'selected' : ''}>
                                    ${value.name}
                                </option>
                            `).join('')}
                        </select>
                        <button class="btn btn-outline-danger btn-sm remove-viz">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="viz-options">
                        ${this.renderVisualizationOptions(viz)}
                    </div>
                </div>
            `;
        });
        html += '</div>';
        return html;
    }

    renderScheduleOptions() {
        return `
            <div class="schedule-options">
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="enableSchedule">
                    <label class="form-check-label" for="enableSchedule">
                        Enable Scheduled Reports
                    </label>
                </div>
                <div class="schedule-details" ${this.reportConfig.schedule ? '' : 'style="display: none;"'}>
                    <div class="form-group">
                        <label>Frequency</label>
                        <select class="form-select" id="scheduleFrequency">
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Recipients</label>
                        <input type="text" class="form-control" id="scheduleRecipients" 
                               placeholder="Enter email addresses">
                    </div>
                </div>
            </div>
        `;
    }

    setupEventListeners() {
        // Add Metric
        document.getElementById('addMetric')?.addEventListener('click', () => {
            this.addMetric();
        });

        // Add Filter
        document.getElementById('addFilter')?.addEventListener('click', () => {
            this.addFilter();
        });

        // Add Visualization
        document.getElementById('addVisualization')?.addEventListener('click', () => {
            this.addVisualization();
        });

        // Save Report
        document.getElementById('saveReport')?.addEventListener('click', () => {
            this.saveReport();
        });

        // Preview Report
        document.getElementById('previewReport')?.addEventListener('click', () => {
            this.previewReport();
        });

        // Schedule Toggle
        document.getElementById('enableSchedule')?.addEventListener('change', (e) => {
            this.toggleSchedule(e.target.checked);
        });
    }

    // Helper Methods
    getFilterFields() {
        return [
            { key: 'date', name: 'Date' },
            { key: 'revenue', name: 'Revenue' },
            { key: 'attendees', name: 'Attendees' },
            { key: 'category', name: 'Category' }
        ];
    }

    getFilterOperators() {
        return [
            { key: 'equals', name: 'Equals' },
            { key: 'greater_than', name: 'Greater Than' },
            { key: 'less_than', name: 'Less Than' },
            { key: 'between', name: 'Between' },
            { key: 'contains', name: 'Contains' }
        ];
    }
}

// Export singleton instance
export const reportBuilder = new ReportBuilder(); 