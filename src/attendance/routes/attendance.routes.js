import express from 'express';
import {
  checkIn,
  checkOut,
  getWorkedHours, 
  getMyHours,
  getAdminHoursSummary,
  getActiveSessionTimer,
  getDailyAttendanceSummary,
  getTodayStatus,
  autoCheckOutExpiredSessions,
  getMyOfflineTime,
  getAllOfflineTimeSummary
} from '../controllers/attendance.controller.js';
import { requireAuth, authenticateAdmin } from '../../auth/middlewares/auth.middleware.js';

const router = express.Router();
router.get('/my-hours', requireAuth, getMyHours);
router.get('/admin/summary', requireAuth, authenticateAdmin, getAdminHoursSummary);
router.post('/check-in', requireAuth, checkIn);
router.post('/check-out', requireAuth, checkOut);
router.get('/summary', requireAuth, getWorkedHours);
router.get('/timer', requireAuth, getActiveSessionTimer); // ⏱️ Live timer
router.get('/daily-summary', requireAuth, getDailyAttendanceSummary);
router.get('/status', requireAuth, getTodayStatus);
router.post('/auto-checkout', async (req, res) => {
  await autoCheckOutExpiredSessions();
  res.json({ message: 'Auto-checkout completed' });
});
// 🧑‍💼 Employee: Get offline time logs
router.get('/my-offline-time', getMyOfflineTime);

// 🛠️ Admin: Get offline time summary for all employees
router.get('/admin/offline-time-summary', getAllOfflineTimeSummary);
export default router;
