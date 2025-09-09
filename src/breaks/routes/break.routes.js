import express from 'express';
import { requireAuth, allowRoles } from '../../auth/middlewares/auth.middleware.js';
import {
  startBreak,
  endBreak,
  getRemainingBreakTime,
  getBreakHistory,
  getAllBreakUsageToday
} from '../controllers/break.controller.js';

const router = express.Router();

router.post('/start', requireAuth, startBreak);
router.post('/end', requireAuth, endBreak);
router.get('/remaining', requireAuth, getRemainingBreakTime);
router.get('/history', requireAuth, getBreakHistory);
router.get('/admin/usage', requireAuth, allowRoles(['admin', 'CEO']), getAllBreakUsageToday);

export default router;
