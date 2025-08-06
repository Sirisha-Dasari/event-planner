class DashboardReports {
    constructor() {
        this.reportTemplates = new Map();
        this.customReports = new Map();
        this.initializeReports();
    }

    initializeReports() {
        // Initialize default report templates
        this.setupDefaultTemplates();
        this.loadCustomReports();
        this.setupEventListeners();
    }

    setupDefaultTemplates() {
        // Revenue Reports
        this.reportTemplates.set('revenue-summary', {
            name: 'Revenue Summary',
            type: 'financial',
            getData: async () => await this.getRevenueData(),
            format: ['pdf', 'excel', 'csv'],
            template: this.getRevenueTemplate()
        });

        // Event Performance
        this.reportTemplates.set('event-performance', {
            name: 'Event Performance',
            type: 'analytics',
            getData: async () => await this.getEventPerformanceData(),
            format: ['pdf', 'excel', 'csv'],
            template: this.getEventTemplate()
        });

        // Attendee Analytics
        this.reportTemplates.set('attendee-analytics', {
            name: 'Attendee Analytics',
            type: 'analytics',
            getData: async () => await this.getAttendeeData(),
            format: ['pdf', 'excel', 'csv'],
            template: this.getAttendeeTemplate()
        });
    }

    // Export Functions
    async exportReport(templateId, format, filters = {}) {
        try {
            const template = this.reportTemplates.get(templateId);
            if (!template) throw new Error('Report template not found');

            // Show loading state
            this.showExportLoading();

            // Fetch data
            const data = await template.getData(filters);

            // Generate report based on format
            switch (format.toLowerCase()) {
                case 'pdf':
                    await this.exportToPDF(data, template);
                    break;
                case 'excel':
                    await this.exportToExcel(data, template);
                    break;
                case 'csv':
                    await this.exportToCSV(data, template);
                    break;
                default:
                    throw new Error('Unsupported format');
            }

            this.showSuccessMessage('Report exported successfully');
        } catch (error) {
            console.error('Export error:', error);
            this.showErrorMessage('Failed to export report');
        } finally {
            this.hideExportLoading();
        }
    }

    async exportToPDF(data, template) {
        const doc = new jsPDF();
        
        // Add header
        doc.setFontSize(18);
        doc.text(template.name, 20, 20);

        // Add date
        doc.setFontSize(12);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 30);

        // Add data tables
        if (data.tables) {
            let yOffset = 40;
            data.tables.forEach(table => {
                doc.autoTable({
                    startY: yOffset,
                    head: [table.headers],
                    body: table.rows,
                    theme: 'grid'
                });
                yOffset = doc.lastAutoTable.finalY + 15;
            });
        }

        // Add charts if any
        if (data.charts) {
            data.charts.forEach(chart => {
                const canvas = document.createElement('canvas');
                // Convert chart data to canvas
                const chartInstance = new Chart(canvas, chart);
                doc.addImage(canvas.toDataURL(), 'PNG', 20, doc.lastAutoTable.finalY + 10, 170, 100);
            });
        }

        // Save the PDF
        doc.save(`${template.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`);
    }

    async exportToExcel(data, template) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet(template.name);

        // Add header styling
        worksheet.getCell('A1').value = template.name;
        worksheet.getCell('A1').font = { size: 14, bold: true };
        worksheet.mergeCells('A1:E1');

        // Add data
        if (data.tables) {
            data.tables.forEach((table, index) => {
                const startRow = index * (table.rows.length + 3) + 3;
                
                // Add headers
                worksheet.getRow(startRow).values = table.headers;
                worksheet.getRow(startRow).font = { bold: true };

                // Add rows
                table.rows.forEach((row, rowIndex) => {
                    worksheet.getRow(startRow + rowIndex + 1).values = row;
                });
            });
        }

        // Save the file
        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `${template.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.xlsx`);
    }

    async exportToCSV(data, template) {
        if (!data.tables || data.tables.length === 0) {
            throw new Error('No data to export');
        }

        data.tables.forEach(table => {
            const csvContent = [
                table.headers.join(','),
                ...table.rows.map(row => row.join(','))
            ].join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            saveAs(blob, `${template.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`);
        });
    }

    // Custom Report Functions
    async createCustomReport(config) {
        try {
            const reportId = `custom-${Date.now()}`;
            const report = {
                id: reportId,
                ...config,
                created: new Date(),
                lastModified: new Date()
            };

            this.customReports.set(reportId, report);
            await this.saveCustomReports();
            
            return reportId;
        } catch (error) {
            console.error('Error creating custom report:', error);
            throw error;
        }
    }

    // UI Helpers
    showExportLoading() {
        Swal.fire({
            title: 'Generating Report',
            html: 'Please wait...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });
    }

    hideExportLoading() {
        Swal.close();
    }

    showSuccessMessage(message) {
        Swal.fire({
            icon: 'success',
            title: message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
    }

    showErrorMessage(message) {
        Swal.fire({
            icon: 'error',
            title: message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
    }
}

// Export singleton instance
export const dashboardReports = new DashboardReports(); 