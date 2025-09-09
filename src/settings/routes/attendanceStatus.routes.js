import express from 'express';
import { requireAuth, allowRoles } from '../../auth/middlewares/auth.middleware.js';
import { getClockedInEmployees, getClockedOutEmployees } from '../controllers/attendanceStatus.controller.js';

const router = express.Router();

router.get('/clocked-in', requireAuth, allowRoles(['admin']), getClockedInEmployees);
router.get('/clocked-out', requireAuth, allowRoles(['admin']), getClockedOutEmployees);

export default router;
