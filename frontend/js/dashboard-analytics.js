class DashboardAnalytics {
    constructor() {
        this.charts = {};
        this.metrics = {};
        this.initializeAnalytics();
    }

    async initializeAnalytics() {
        await this.setupRevenueAnalytics();
        await this.setupAttendeeMetrics();
        await this.setupEventPerformance();
        await this.setupPredictiveAnalytics();
        this.initializeRealTimeTracking();
    }

    // Revenue Analytics
    async setupRevenueAnalytics() {
        const revenueChart = new ApexCharts(document.getElementById('revenueChart'), {
            chart: {
                type: 'area',
                height: 350,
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
                },
                animations: {
                    enabled: true,
                    easing: 'easeinout',
                    speed: 800,
                    animateGradually: {
                        enabled: true,
                        delay: 150
                    },
                    dynamicAnimation: {
                        enabled: true,
                        speed: 350
                    }
                }
            },
            series: [{
                name: 'Revenue',
                data: []
            }],
            xaxis: {
                type: 'datetime'
            },
            yaxis: {
                labels: {
                    formatter: (value) => `$${value.toFixed(2)}`
                }
            },
            tooltip: {
                x: {
                    format: 'dd MMM yyyy'
                }
            },
            fill: {
                type: 'gradient',
                gradient: {
                    shadeIntensity: 1,
                    opacityFrom: 0.7,
                    opacityTo: 0.9,
                    stops: [0, 90, 100]
                }
            }
        });
        
        this.charts.revenue = revenueChart;
        revenueChart.render();
        await this.updateRevenueData();
    }

    // Attendee Metrics
    async setupAttendeeMetrics() {
        const attendeeChart = new ApexCharts(document.getElementById('attendeeChart'), {
            chart: {
                type: 'donut',
                height: 350
            },
            series: [],
            labels: ['New', 'Returning', 'VIP'],
            colors: ['#4361ee', '#3f37c9', '#f72585'],
            responsive: [{
                breakpoint: 480,
                options: {
                    chart: {
                        width: 200
                    },
                    legend: {
                        position: 'bottom'
                    }
                }
            }]
        });

        this.charts.attendee = attendeeChart;
        attendeeChart.render();
        await this.updateAttendeeData();
    }

    // Event Performance
    async setupEventPerformance() {
        const performanceChart = new ApexCharts(document.getElementById('performanceChart'), {
            chart: {
                type: 'bar',
                height: 350,
                stacked: true,
                toolbar: {
                    show: true
                },
                zoom: {
                    enabled: true
                }
            },
            responsive: [{
                breakpoint: 480,
                options: {
                    legend: {
                        position: 'bottom',
                        offsetX: -10,
                        offsetY: 0
                    }
                }
            }],
            plotOptions: {
                bar: {
                    horizontal: false,
                    borderRadius: 10
                }
            },
            xaxis: {
                type: 'datetime',
                categories: []
            },
            legend: {
                position: 'right',
                offsetY: 40
            },
            fill: {
                opacity: 1
            }
        });

        this.charts.performance = performanceChart;
        performanceChart.render();
        await this.updatePerformanceData();
    }

    // Predictive Analytics
    async setupPredictiveAnalytics() {
        const predictiveChart = new ApexCharts(document.getElementById('predictiveChart'), {
            chart: {
                type: 'line',
                height: 350,
                toolbar: {
                    show: true
                }
            },
            stroke: {
                curve: 'smooth',
                width: [2, 2, 2],
                dashArray: [0, 0, 5]
            },
            series: [
                {
                    name: 'Actual',
                    data: []
                },
                {
                    name: 'Forecast',
                    data: []
                },
                {
                    name: 'Trend',
                    data: []
                }
            ],
            colors: ['#4361ee', '#f72585', '#3f37c9'],
            markers: {
                size: 4,
                strokeWidth: 2
            },
            tooltip: {
                shared: true,
                intersect: false,
                y: {
                    formatter: (value) => `$${value.toFixed(2)}`
                }
            }
        });

        this.charts.predictive = predictiveChart;
        predictiveChart.render();
        await this.updatePredictiveData();
    }

    // Real-time Tracking
    initializeRealTimeTracking() {
        const ws = new WebSocket('ws://localhost:5000/ws/dashboard');
        
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.handleRealTimeUpdate(data);
        };

        ws.onerror = (error) => {
            console.error('WebSocket Error:', error);
        };

        // Heartbeat to keep connection alive
        setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ type: 'ping' }));
            }
        }, 30000);
    }

    // Update Methods
    async updateRevenueData() {
        try {
            const response = await fetch('/api/dashboard/revenue');
            const data = await response.json();
            this.charts.revenue.updateSeries([{
                data: data.revenueData
            }]);
            this.updateMetrics(data.metrics);
        } catch (error) {
            console.error('Error updating revenue data:', error);
        }
    }

    async updateAttendeeData() {
        try {
            const response = await fetch('/api/dashboard/attendees');
            const data = await response.json();
            this.charts.attendee.updateSeries(data.series);
            this.updateAttendeeMetrics(data.metrics);
        } catch (error) {
            console.error('Error updating attendee data:', error);
        }
    }

    async updatePerformanceData() {
        try {
            const response = await fetch('/api/dashboard/performance');
            const data = await response.json();
            this.charts.performance.updateOptions({
                xaxis: {
                    categories: data.categories
                }
            });
            this.charts.performance.updateSeries(data.series);
        } catch (error) {
            console.error('Error updating performance data:', error);
        }
    }

    async updatePredictiveData() {
        try {
            const response = await fetch('/api/dashboard/forecast');
            const data = await response.json();
            this.charts.predictive.updateSeries([
                { data: data.actual },
                { data: data.forecast },
                { data: data.trend }
            ]);
        } catch (error) {
            console.error('Error updating predictive data:', error);
        }
    }

    // Real-time Update Handler
    handleRealTimeUpdate(data) {
        switch(data.type) {
            case 'revenue':
                this.updateRevenueInRealTime(data);
                break;
            case 'attendee':
                this.updateAttendeeInRealTime(data);
                break;
            case 'performance':
                this.updatePerformanceInRealTime(data);
                break;
            case 'alert':
                this.showAlert(data);
                break;
        }
    }

    // Utility Methods
    updateMetrics(metrics) {
        Object.keys(metrics).forEach(key => {
            const element = document.getElementById(`metric-${key}`);
            if (element) {
                element.textContent = this.formatMetric(metrics[key]);
            }
        });
    }

    formatMetric(value) {
        if (typeof value === 'number') {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD'
            }).format(value);
        }
        return value;
    }

    showAlert(data) {
        Swal.fire({
            icon: data.severity,
            title: data.title,
            text: data.message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
    }
}

// Export singleton instance
export const dashboardAnalytics = new DashboardAnalytics(); 