class ReportPreview {
    constructor() {
        this.currentReport = null;
        this.charts = new Map();
        this.dataCache = new Map();
        this.initializePreview();
    }

    initializePreview() {
        this.setupPreviewContainer();
        this.initializeChartLibraries();
        this.setupEventListeners();
    }

    setupPreviewContainer() {
        const previewHTML = `
            <div class="report-preview">
                <div class="preview-header">
                    <h4 class="preview-title"></h4>
                    <div class="preview-actions">
                        <button class="btn btn-outline-secondary" id="refreshPreview">
                            <i class="fas fa-sync-alt"></i> Refresh
                        </button>
                        <div class="btn-group">
                            <button class="btn btn-primary dropdown-toggle" data-bs-toggle="dropdown">
                                <i class="fas fa-download"></i> Export
                            </button>
                            <ul class="dropdown-menu">
                                <li><a class="dropdown-item" href="#" data-format="pdf">PDF</a></li>
                                <li><a class="dropdown-item" href="#" data-format="excel">Excel</a></li>
                                <li><a class="dropdown-item" href="#" data-format="csv">CSV</a></li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div class="preview-content">
                    <div class="metrics-summary"></div>
                    <div class="visualizations-container"></div>
                    <div class="data-table-container"></div>
                </div>
            </div>
        `;

        document.getElementById('reportPreviewContainer').innerHTML = previewHTML;
    }

    async previewReport(reportConfig) {
        try {
            this.currentReport = reportConfig;
            this.showLoading();

            // Update preview title
            document.querySelector('.preview-title').textContent = reportConfig.title;

            // Fetch and process data
            const data = await this.fetchReportData(reportConfig);
            
            // Render metrics summary
            this.renderMetricsSummary(data);

            // Render visualizations
            await this.renderVisualizations(data);

            // Render data table
            this.renderDataTable(data);

            this.hideLoading();
        } catch (error) {
            console.error('Preview error:', error);
            this.showError('Failed to generate preview');
        }
    }

    async fetchReportData(config) {
        const cacheKey = JSON.stringify(config);
        if (this.dataCache.has(cacheKey)) {
            return this.dataCache.get(cacheKey);
        }

        const response = await fetch('/api/reports/preview', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(config)
        });

        if (!response.ok) {
            throw new Error('Failed to fetch report data');
        }

        const data = await response.json();
        this.dataCache.set(cacheKey, data);
        return data;
    }

    renderMetricsSummary(data) {
        const summaryContainer = document.querySelector('.metrics-summary');
        let html = '<div class="row">';

        data.metrics.forEach(metric => {
            html += `
                <div class="col-md-3 col-sm-6">
                    <div class="metric-card">
                        <div class="metric-title">${metric.name}</div>
                        <div class="metric-value">${this.formatMetricValue(metric)}</div>
                        ${this.renderMetricTrend(metric)}
                    </div>
                </div>
            `;
        });

        html += '</div>';
        summaryContainer.innerHTML = html;
    }

    async renderVisualizations(data) {
        const container = document.querySelector('.visualizations-container');
        container.innerHTML = ''; // Clear existing visualizations

        for (const viz of this.currentReport.visualizations) {
            const vizContainer = document.createElement('div');
            vizContainer.className = 'visualization-wrapper';
            container.appendChild(vizContainer);

            await this.createVisualization(viz, data, vizContainer);
        }
    }

    async createVisualization(config, data, container) {
        const chartConfig = this.generateChartConfig(config, data);
        
        switch (config.type) {
            case 'line_chart':
                await this.createLineChart(chartConfig, container);
                break;
            case 'bar_chart':
                await this.createBarChart(chartConfig, container);
                break;
            case 'pie_chart':
                await this.createPieChart(chartConfig, container);
                break;
            case 'scatter_plot':
                await this.createScatterPlot(chartConfig, container);
                break;
            case 'heatmap':
                await this.createHeatmap(chartConfig, container);
                break;
        }
    }

    generateChartConfig(vizConfig, data) {
        const baseConfig = {
            chart: {
                animations: {
                    enabled: true,
                    easing: 'easeinout',
                    speed: 800,
                    animateGradually: {
                        enabled: true,
                        delay: 150
                    }
                },
                toolbar: {
                    show: true,
                    tools: {
                        download: true,
                        selection: true,
                        zoom: true,
                        zoomin: true,
                        zoomout: true,
                        pan: true,
                    }
                }
            },
            tooltip: {
                enabled: true,
                theme: 'light',
                style: {
                    fontSize: '12px'
                }
            },
            legend: {
                show: vizConfig.options.showLegend,
                position: 'bottom',
                horizontalAlign: 'center',
                floating: false,
                fontSize: '14px',
                offsetY: 7
            }
        };

        // Add specific configurations based on chart type
        switch (vizConfig.type) {
            case 'line_chart':
                return this.generateLineChartConfig(baseConfig, vizConfig, data);
            case 'bar_chart':
                return this.generateBarChartConfig(baseConfig, vizConfig, data);
            case 'pie_chart':
                return this.generatePieChartConfig(baseConfig, vizConfig, data);
            // Add more chart types as needed
        }
    }

    renderDataTable(data) {
        const container = document.querySelector('.data-table-container');
        
        const table = new DataTable(container, {
            data: data.tableData,
            columns: this.generateTableColumns(data.columns),
            pageLength: 10,
            responsive: true,
            dom: 'Bfrtip',
            buttons: [
                'copy', 'csv', 'excel', 'pdf'
            ]
        });

        // Add custom styling
        table.on('draw', () => {
            this.styleDataTable();
        });
    }

    // Utility Methods
    formatMetricValue(metric) {
        switch (metric.type) {
            case 'currency':
                return new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD'
                }).format(metric.value);
            case 'percentage':
                return `${metric.value}%`;
            case 'number':
                return new Intl.NumberFormat('en-US').format(metric.value);
            default:
                return metric.value;
        }
    }

    renderMetricTrend(metric) {
        if (!metric.trend) return '';

        const trendIcon = metric.trend > 0 ? 'fa-arrow-up' : 'fa-arrow-down';
        const trendClass = metric.trend > 0 ? 'positive' : 'negative';

        return `
            <div class="metric-trend ${trendClass}">
                <i class="fas ${trendIcon}"></i>
                ${Math.abs(metric.trend)}%
            </div>
        `;
    }

    showLoading() {
        Swal.fire({
            title: 'Generating Preview',
            html: 'Please wait...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });
    }

    hideLoading() {
        Swal.close();
    }

    showError(message) {
        Swal.fire({
            icon: 'error',
            title: 'Preview Error',
            text: message,
            timer: 3000,
            showConfirmButton: false
        });
    }
}

// Export singleton instance
export const reportPreview = new ReportPreview(); 