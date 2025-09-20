import express from 'express';
const router =  express.Router();
import { generateDailyReports, getReport, getAggregatedReport } from '../controller/progress_report.controller.js';
//import {checkAccess, filterAccessibleUsers} from '../../auth/middlewares/auth.middleware.js';

// Generate daily reports
router.post('/generate-daily', generateDailyReports);

// Get daily report for a user
router.get('/:userId', getReport);

// Get aggregated report (weekly/monthly/6months/year)
router.get('/aggregate/:userId', getAggregatedReport);

export default router;
