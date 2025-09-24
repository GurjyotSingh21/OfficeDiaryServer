import express from 'express';
import {
  checkIn,
  checkOut,
  getWorkedHours, 
  getMyHours,
  getAdminHoursSummary
} from '../controllers/attendance.controller.js';
import { requireAuth, authenticateAdmin } from '../../auth/middlewares/auth.middleware.js';

const router = express.Router();
router.get('/my-hours', requireAuth, getMyHours);
router.get('/admin/summary', requireAuth, authenticateAdmin, getAdminHoursSummary);
router.post('/check-in', requireAuth, checkIn);
router.post('/check-out', requireAuth, checkOut);
router.get('/summary', requireAuth, getWorkedHours);
export default router;
