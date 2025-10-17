import express from 'express';
import {
  createTaskController,
  getMyTasks,
  getAllTasksController,
  updateTaskStatusController,
  submitTaskLogController,
  getTodoTasks,
  getInProgressTasks,
  getCompletedTasks,
  getAllTodoTasks,
  getAllInProgressTasks,
  getAllCompletedTasks,
  deleteTask,
  getTaskLogsController,
  uploadImageController
} from '../controllers/task.controller.js';
import multerUtils from "../../utils/multer.js";
import { requireAuth, authenticateAdmin } from '../../auth/middlewares/auth.middleware.js';
import { allowRoles } from '../../auth/middlewares/role.middleware.js';
import multer from 'multer';
import compressImage from '../../utils/compressImage.js';
const upload = multer();

const router = express.Router();
const uploadSingleFile = multerUtils.uploadSingleFile;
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
router.get('/logs', requireAuth, getTaskLogsController);
router.post('/upload-image', requireAuth, upload.single('image'), uploadImageController,compressImage);

// Employee dashboard tabs
router.get('/todo', requireAuth, getTodoTasks);
router.get('/in-progress', requireAuth, getInProgressTasks);
router.get('/completed', requireAuth, getCompletedTasks);

//admin
router.get('/admin/todo', requireAuth, allowRoles(['admin', 'CEO']), getAllTodoTasks);
router.get('/admin/in-progress', requireAuth, allowRoles(['admin', 'CEO']), getAllInProgressTasks);
router.get('/admin/completed', requireAuth, allowRoles(['admin', 'CEO']), getAllCompletedTasks);
router.delete('/:taskId', requireAuth, authenticateAdmin, deleteTask);
export default router;
