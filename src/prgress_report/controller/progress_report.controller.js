import progressReportService from '../services/progress_report.services.js';
// Generate daily reports for all users
export const generateDailyReports = async (req, res) => {
    try {
        const date = req.body.date;
        await progressReportService.generateDailyReports(date);
        res.json({ message: "Daily reports generated successfully" });
    } catch(err) {
        console.error(err);
        res.status(500).json({ error: "generaterDaily Reports Server error" });
    }
}

// Get single/daily report for a user
export const getReport = async (req, res) => {
    try {
        const { userId } = req.params;
        const date = req.query.date;
        const report = await progressReportService.getReport(userId, date);
        if(!report) return res.status(404).json({ message: "Report not found" });
        res.json(report);
    } catch(err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
}

// Get aggregated report: weekly/monthly/6months/year
export const getAggregatedReport = async (req, res) => {
    try {
        const { userId } = req.params;
        const { startDate, endDate } = req.query;

        const aggregated = await progressReportService.getAggregatedReport(userId, startDate, endDate, req.accessibleUserIds);
        res.json(aggregated);
    } catch(err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
}

//export default { generateDailyReports, getReport, getAggregatedReport };
