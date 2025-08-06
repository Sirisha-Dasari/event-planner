const moment = require('moment');

class DashboardUtils {
    static calculateMetrics(events, registrations, timeframe) {
        const now = moment();
        const timeframeStart = this.getTimeframeStart(now, timeframe);
        const previousTimeframeStart = this.getTimeframeStart(timeframeStart, timeframe);

        const currentEvents = events.filter(e => 
            moment(e.createdAt).isBetween(timeframeStart, now)
        );
        const previousEvents = events.filter(e => 
            moment(e.createdAt).isBetween(previousTimeframeStart, timeframeStart)
        );

        const currentRegistrations = registrations.filter(r => 
            moment(r.createdAt).isBetween(timeframeStart, now)
        );
        const previousRegistrations = registrations.filter(r => 
            moment(r.createdAt).isBetween(previousTimeframeStart, timeframeStart)
        );

        return {
            events: {
                total: events.length,
                current: currentEvents.length,
                trend: this.calculateTrend(currentEvents.length, previousEvents.length)
            },
            registrations: {
                total: registrations.length,
                current: currentRegistrations.length,
                trend: this.calculateTrend(currentRegistrations.length, previousRegistrations.length)
            },
            revenue: this.calculateRevenue(registrations, timeframeStart, now),
            satisfaction: this.calculateSatisfaction(registrations)
        };
    }

    static generateRevenueReport(registrations, timeframe) {
        const now = moment();
        const timeframeStart = this.getTimeframeStart(now, timeframe);
        const groupedData = {};

        registrations
            .filter(r => moment(r.createdAt).isBetween(timeframeStart, now))
            .forEach(registration => {
                const date = moment(registration.createdAt).format('YYYY-MM-DD');
                groupedData[date] = (groupedData[date] || 0) + registration.amount;
            });

        return {
            labels: Object.keys(groupedData),
            data: Object.values(groupedData)
        };
    }

    static calculateTrend(current, previous) {
        if (previous === 0) return current > 0 ? 100 : 0;
        return ((current - previous) / previous) * 100;
    }

    static calculateRevenue(registrations, start, end) {
        const currentRevenue = registrations
            .filter(r => moment(r.createdAt).isBetween(start, end))
            .reduce((sum, r) => sum + r.amount, 0);

        const previousRevenue = registrations
            .filter(r => moment(r.createdAt).isBetween(moment(start).subtract(1, 'month'), start))
            .reduce((sum, r) => sum + r.amount, 0);

        return {
            total: currentRevenue,
            trend: this.calculateTrend(currentRevenue, previousRevenue)
        };
    }

    static calculateSatisfaction(registrations) {
        const ratings = registrations
            .filter(r => r.rating)
            .map(r => r.rating);

        if (ratings.length === 0) return 0;

        const averageRating = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
        return (averageRating / 5) * 100;
    }

    static getTimeframeStart(date, timeframe) {
        switch (timeframe) {
            case 'week':
                return moment(date).subtract(1, 'week').startOf('day');
            case 'month':
                return moment(date).subtract(1, 'month').startOf('day');
            case 'year':
                return moment(date).subtract(1, 'year').startOf('day');
            default:
                return moment(date).subtract(1, 'month').startOf('day');
        }
    }
}

module.exports = DashboardUtils; 