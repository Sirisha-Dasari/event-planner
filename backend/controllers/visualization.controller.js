const moment = require('moment');
const Payment = require('../models/payment.model');
const Registration = require('../models/registration.model');
const Chart = require('chart.js');
const { createCanvas } = require('canvas');
const path = require('path');
const fs = require('fs');
const Event = require('../models/event.model');

// Revenue visualization data
exports.getRevenueVisualization = async (req, res) => {
    try {
        const revenueData = await Payment.aggregate([
            {
                $match: { 
                    status: 'completed',
                    paymentDate: {
                        $gte: moment().subtract(30, 'days').toDate()
                    }
                }
            },
            {
                $group: {
                    _id: {
                        date: { $dateToString: { format: "%Y-%m-%d", date: "$paymentDate" } }
                    },
                    totalRevenue: { $sum: "$amount" },
                    transactions: { $sum: 1 }
                }
            },
            { $sort: { "_id.date": 1 } }
        ]);

        // Format data for chart
        const labels = revenueData.map(item => item._id.date);
        const revenue = revenueData.map(item => item.totalRevenue);
        const transactions = revenueData.map(item => item.transactions);

        res.json({
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Daily Revenue',
                        data: revenue
                    },
                    {
                        label: 'Daily Transactions',
                        data: transactions
                    }
                ]
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Payment methods visualization
exports.getPaymentMethodsVisualization = async (req, res) => {
    try {
        const methodData = await Payment.aggregate([
            {
                $group: {
                    _id: "$paymentMethod",
                    count: { $sum: 1 },
                    totalAmount: { $sum: "$amount" }
                }
            }
        ]);

        res.json({
            type: 'pie',
            data: {
                labels: methodData.map(item => item._id),
                datasets: [{
                    data: methodData.map(item => item.count),
                    backgroundColor: [
                        '#FF6384',
                        '#36A2EB',
                        '#FFCE56',
                        '#4BC0C0'
                    ]
                }]
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Registration trends visualization
exports.getRegistrationTrendsVisualization = async (req, res) => {
    try {
        const trends = await Registration.aggregate([
            {
                $group: {
                    _id: {
                        year: { $year: "$registrationDate" },
                        month: { $month: "$registrationDate" }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        const labels = trends.map(item => 
            `${item._id.year}-${String(item._id.month).padStart(2, '0')}`
        );
        const data = trends.map(item => item.count);

        res.json({
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Monthly Registrations',
                    data,
                    backgroundColor: '#36A2EB'
                }]
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Hourly transaction heatmap
exports.getHourlyHeatmap = async (req, res) => {
    try {
        const hourlyData = await Payment.aggregate([
            {
                $group: {
                    _id: {
                        hour: { $hour: "$paymentDate" },
                        dayOfWeek: { $dayOfWeek: "$paymentDate" }
                    },
                    count: { $sum: 1 }
                }
            }
        ]);

        // Format data for heatmap
        const heatmapData = Array(7).fill().map(() => Array(24).fill(0));
        hourlyData.forEach(item => {
            const day = item._id.dayOfWeek - 1;
            const hour = item._id.hour;
            heatmapData[day][hour] = item.count;
        });

        res.json({
            type: 'heatmap',
            data: {
                labels: {
                    x: Array.from({length: 24}, (_, i) => `${i}:00`),
                    y: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
                },
                values: heatmapData
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Ticket price range distribution
exports.getTicketPriceDistribution = async (req, res) => {
    try {
        const priceRanges = await Payment.aggregate([
            {
                $bucket: {
                    groupBy: "$amount",
                    boundaries: [0, 50, 100, 200, 500, 1000],
                    default: "1000+",
                    output: {
                        count: { $sum: 1 },
                        total: { $sum: "$amount" }
                    }
                }
            }
        ]);

        res.json({
            type: 'radar',
            data: {
                labels: ['$0-50', '$50-100', '$100-200', '$200-500', '$500-1000', '$1000+'],
                datasets: [{
                    label: 'Number of Transactions',
                    data: priceRanges.map(range => range.count)
                }]
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Refund analysis funnel
exports.getRefundFunnel = async (req, res) => {
    try {
        const funnelData = await Payment.aggregate([
            {
                $facet: {
                    'total': [{ $count: 'count' }],
                    'completed': [
                        { $match: { status: 'completed' } },
                        { $count: 'count' }
                    ],
                    'refundRequested': [
                        { $match: { status: 'refunded' } },
                        { $count: 'count' }
                    ]
                }
            }
        ]);

        res.json({
            type: 'funnel',
            data: {
                labels: ['Total Transactions', 'Completed', 'Refunded'],
                values: [
                    funnelData[0].total[0]?.count || 0,
                    funnelData[0].completed[0]?.count || 0,
                    funnelData[0].refundRequested[0]?.count || 0
                ]
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.generateChartImage = async (req, res) => {
    try {
        const { type, data, options } = req.body;
        const width = options?.width || 800;
        const height = options?.height || 400;

        const canvas = createCanvas(width, height);
        const ctx = canvas.getContext('2d');

        const chart = new Chart(ctx, {
            type,
            data,
            options: {
                ...options,
                animation: false // Server-side rendering doesn't support animation
            }
        });

        const buffer = canvas.toBuffer('image/png');
        const timestamp = Date.now();
        const filePath = path.join(__dirname, `../exports/chart_${timestamp}.png`);
        fs.writeFileSync(filePath, buffer);

        res.json({
            message: 'Chart generated successfully',
            imageUrl: `/exports/chart_${timestamp}.png`
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getChartConfigurations = async (req, res) => {
    try {
        const { reportType } = req.params;
        
        const configurations = {
            revenue: {
                types: ['line', 'bar'],
                defaultOptions: {
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    },
                    plugins: {
                        title: {
                            display: true,
                            text: 'Revenue Analysis'
                        }
                    }
                }
            },
            users: {
                types: ['bar', 'pie'],
                defaultOptions: {
                    plugins: {
                        title: {
                            display: true,
                            text: 'User Statistics'
                        }
                    }
                }
            },
            events: {
                types: ['bar', 'radar'],
                defaultOptions: {
                    plugins: {
                        title: {
                            display: true,
                            text: 'Event Analysis'
                        }
                    }
                }
            }
        };

        res.json(configurations[reportType] || {});
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get event statistics
const getEventStats = async (req, res) => {
    try {
        const stats = await Event.aggregate([
            {
                $group: {
                    _id: null,
                    totalEvents: { $sum: 1 },
                    avgAttendees: { $avg: { $size: "$attendees" } },
                    maxCapacity: { $max: "$maxAttendees" },
                    totalRevenue: { $sum: "$price" }
                }
            }
        ]);

        res.json(stats[0] || {
            totalEvents: 0,
            avgAttendees: 0,
            maxCapacity: 0,
            totalRevenue: 0
        });
    } catch (error) {
        console.error('Event stats error:', error);
        res.status(500).json({ message: 'Error fetching event statistics' });
    }
};

// Get registration trends
const getRegistrationTrends = async (req, res) => {
    try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const trends = await Event.aggregate([
            {
                $match: {
                    createdAt: { $gte: thirtyDaysAgo }
                }
            },
            {
                $group: {
                    _id: { 
                        $dateToString: { 
                            format: "%Y-%m-%d", 
                            date: "$createdAt" 
                        }
                    },
                    registrations: { $sum: { $size: "$attendees" } }
                }
            },
            {
                $sort: { "_id": 1 }
            }
        ]);

        res.json(trends);
    } catch (error) {
        console.error('Registration trends error:', error);
        res.status(500).json({ message: 'Error fetching registration trends' });
    }
};

// Get category distribution
const getCategoryDistribution = async (req, res) => {
    try {
        const distribution = await Event.aggregate([
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 }
                }
            }
        ]);

        res.json(distribution);
    } catch (error) {
        console.error('Category distribution error:', error);
        res.status(500).json({ message: 'Error fetching category distribution' });
    }
};

// Get revenue analysis
const getRevenueAnalysis = async (req, res) => {
    try {
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const revenue = await Payment.aggregate([
            {
                $match: {
                    status: 'completed',
                    createdAt: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" }
                    },
                    totalRevenue: { $sum: "$amount" }
                }
            },
            {
                $sort: { 
                    "_id.year": 1, 
                    "_id.month": 1 
                }
            }
        ]);

        res.json(revenue);
    } catch (error) {
        console.error('Revenue analysis error:', error);
        res.status(500).json({ message: 'Error fetching revenue analysis' });
    }
};

module.exports = {
    getEventStats,
    getRegistrationTrends,
    getCategoryDistribution,
    getRevenueAnalysis
}; 