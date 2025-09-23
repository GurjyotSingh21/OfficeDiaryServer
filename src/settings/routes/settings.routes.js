import express from 'express';
import { fetchAssignmentMode, setAssignmentMode } from '../controllers/settings.controller.js';
import { requireAuth } from '../../auth/middlewares/auth.middleware.js';

const router = express.Router();

router.get('/task-assignment-mode', requireAuth, fetchAssignmentMode);
router.put('/task-assignment-mode', requireAuth, setAssignmentMode);

export default router;
