import express from 'express';
import {
  createTask,
  getMyTasks,
  updateTaskStatus
} from '../controllers/task.controller.js';
import { requireAuth } from '../../auth/middlewares/auth.middleware.js';

const router = express.Router();

router.post('/', requireAuth, createTask);
router.get('/', requireAuth, getMyTasks);
router.put('/status', requireAuth, updateTaskStatus);

export default router;
