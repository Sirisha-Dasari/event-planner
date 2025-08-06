const cron = require('node-cron');
const nodemailer = require('nodemailer');
const ReportSchedule = require('../models/reportSchedule.model');
const { exportReport } = require('./reportExport.controller');

// Configure email transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.createSchedule = async (req, res) => {
    try {
        const {
            reportType,
            frequency,
            format,
            recipients,
            filters,
            name
        } = req.body;

        const schedule = new ReportSchedule({
            name,
            reportType,
            frequency,
            format,
            recipients,
            filters,
            createdBy: req.user._id
        });

        await schedule.save();

        // Create cron job for this schedule
        const cronExpression = getCronExpression(frequency);
        cron.schedule(cronExpression, () => {
            generateAndSendReport(schedule);
        });

        res.status(201).json({
            message: 'Report schedule created successfully',
            schedule
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getSchedules = async (req, res) => {
    try {
        const schedules = await ReportSchedule.find()
            .populate('createdBy', 'fullName email');
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateSchedule = async (req, res) => {
    try {
        const schedule = await ReportSchedule.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        res.json(schedule);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteSchedule = async (req, res) => {
    try {
        await ReportSchedule.findByIdAndDelete(req.params.id);
        res.json({ message: 'Schedule deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Helper function to generate cron expression
function getCronExpression(frequency) {
    switch (frequency) {
        case 'daily':
            return '0 0 * * *';
        case 'weekly':
            return '0 0 * * 0';
        case 'monthly':
            return '0 0 1 * *';
        default:
            return '0 0 * * *';
    }
}

// Function to generate and send report
async function generateAndSendReport(schedule) {
    try {
        // Generate report data based on schedule.reportType and schedule.filters
        const reportData = await generateReportData(schedule);

        // Export report in specified format
        const { downloadUrl } = await exportReport({
            format: schedule.format,
            data: reportData,
            reportName: `${schedule.name}_${Date.now()}`
        });

        // Send email with report
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: schedule.recipients.join(','),
            subject: `Scheduled Report: ${schedule.name}`,
            html: `
                <h1>Your Scheduled Report is Ready</h1>
                <p>Please find attached your ${schedule.reportType} report.</p>
                <p>Report Name: ${schedule.name}</p>
                <p>Generated on: ${new Date().toLocaleString()}</p>
            `,
            attachments: [{
                filename: `report.${schedule.format}`,
                path: downloadUrl
            }]
        });

        // Update last run time
        await ReportSchedule.findByIdAndUpdate(schedule._id, {
            lastRun: Date.now(),
            status: 'completed'
        });
    } catch (error) {
        console.error('Error generating scheduled report:', error);
        await ReportSchedule.findByIdAndUpdate(schedule._id, {
            status: 'failed',
            lastError: error.message
        });
    }
} 