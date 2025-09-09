import express from 'express';
const router =  express.Router();
import { generateDailyReports, getReport, getAggregatedReport } from '../controller/progress_report.controller.js';
import {checkAccess, filterAccessibleUsers} from '../../auth/middlewares/auth.middleware.js';

// Generate daily reports
router.post('/generate-daily',checkAccess, generateDailyReports);

// Get daily report for a user
router.get('/:userId', checkAccess, filterAccessibleUsers, getReport);

// Get aggregated report (weekly/monthly/6months/year)
router.get('/aggregate/:userId', checkAccess, filterAccessibleUsers, getAggregatedReport);

export default router;
