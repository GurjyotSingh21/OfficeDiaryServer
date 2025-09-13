import express from 'express';
import {
  createTaskController,
  getMyTasks,
  getAllTasksController,
  updateTaskStatusController,
  submitTaskLogController,
  getTodoTasks,
  getInProgressTasks,
  getCompletedTasks
} from '../controllers/task.controller.js';

import { requireAuth } from '../../auth/middlewares/auth.middleware.js';
import { allowRoles } from '../../auth/middlewares/role.middleware.js';
const router = express.Router();

// Task creation (with hierarchy check)
router.post('/', requireAuth, createTaskController);

// Employee: grouped tasks (optional if using separate endpoints)
router.get('/', requireAuth, getMyTasks);

// Admin: view all tasks
router.get('/all', requireAuth, allowRoles(['admin']), getAllTasksController);

// Status update (To-Do → In-Progress → Completed)
router.put('/status', requireAuth, updateTaskStatusController);

// Daily log submission
router.post('/log', requireAuth, submitTaskLogController);

// Employee dashboard tabs
router.get('/todo', requireAuth, getTodoTasks);
router.get('/in-progress', requireAuth, getInProgressTasks);
router.get('/completed', requireAuth, getCompletedTasks);

export default router;
