import express from 'express';
import {
  checkIn,
  checkOut,
  getWorkedHours
} from '../controllers/attendance.controller.js';
import { requireAuth } from '../../auth/middlewares/auth.middleware.js';

const router = express.Router();

router.post('/check-in', requireAuth, checkIn);
router.post('/check-out', requireAuth, checkOut);
router.get('/summary', requireAuth, getWorkedHours);

export default router;
