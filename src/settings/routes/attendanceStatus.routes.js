import express from 'express';
import {
  getNotClockedInEmployees,
  getClockedInEmployees,
  getClockedOutEmployees
} from '../controllers/attendanceStatus.controller.js';
import { requireAuth } from '../../auth/middlewares/auth.middleware.js';

const router = express.Router();

// GET /api/attendance/not-clocked-in
router.get('/not-clocked-in', requireAuth, getNotClockedInEmployees);

// GET /api/attendance/clocked-in
router.get('/clocked-in', requireAuth, getClockedInEmployees);

// GET /api/attendance/clocked-out
router.get('/clocked-out', requireAuth, getClockedOutEmployees);

export default router;
