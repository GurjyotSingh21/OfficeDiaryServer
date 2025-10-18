import express from 'express';
import {
  getNotClockedInEmployees,
  getClockedInEmployees,
  getClockedOutEmployees
} from '../controllers/attendanceStatus.controller.js';
import { requireAuth } from '../../auth/middlewares/auth.middleware.js';

const router = express.Router();

router.get('/not-clocked-in', requireAuth, getNotClockedInEmployees);

router.get('/clocked-in', requireAuth, getClockedInEmployees);

router.get('/clocked-out', requireAuth, getClockedOutEmployees);

export default router;
