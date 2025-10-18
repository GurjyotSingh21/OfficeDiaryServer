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
  getAllOfflineTimeSummary,
  startOvertime,
  endOvertime,
  getMyOvertimeSummary,
  getAllOvertimeSummary,
  getOvertimeTimer,
  getTodayOvertimeStatus,
  getOvertimeOutEmployees,
  getOvertimeInEmployees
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
router.get('/my-offline-time', requireAuth, getMyOfflineTime);

// 🛠️ Admin: Get offline time summary for all employees
router.get('/admin/offline-time-summary', requireAuth, authenticateAdmin, getAllOfflineTimeSummary);

// 🧑‍💼 Employee: Overtime actions
router.post('/start-overtime', requireAuth, startOvertime);
router.post('/end-overtime', requireAuth, endOvertime);
router.get('/my-overtime-summary', requireAuth, getMyOvertimeSummary);
// 🕒 Overtime: Live timer
router.get('/overtime-timer', requireAuth, getOvertimeTimer);
// 🕒 Overtime: Today’s status
router.get('/overtime-status', requireAuth, getTodayOvertimeStatus);
// 🛠️ Admin: Overtime summary
router.get('/admin/overtime-summary', requireAuth, authenticateAdmin, getAllOvertimeSummary);
router.get('/admin/overtime-in', requireAuth, authenticateAdmin, getOvertimeInEmployees);
router.get('/admin/overtime-out', requireAuth, authenticateAdmin, getOvertimeOutEmployees);

export default router;
