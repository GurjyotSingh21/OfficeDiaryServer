import { applyForLeave, getLeaveByIdController, getAllLeavesController, updateLeaveStatusController, deleteLeaveController } from '../controller/leave.controller.js';
import express from 'express';
import multer from '../../utils/multer.js'
import { requireAuth , authenticateUser} from '../../auth/middlewares/auth.middleware.js';
const router = express.Router();



// Route to apply for leave with optional document upload
router.post('/apply', multer.uploadSingleFile, applyForLeave);
router.get('/:user_id', getLeaveByIdController);
router.get('/', requireAuth, getAllLeavesController);
router.patch('/statusapproved/:id',requireAuth,authenticateUser,  updateLeaveStatusController);
router.post('/deleteLeave/:id',requireAuth,authenticateUser, deleteLeaveController);

export default router;
 