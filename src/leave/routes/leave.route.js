import { applyForLeave, getLeaveByIdController, getAllLeavesController, updateLeaveStatusController, deleteLeaveController } from '../controller/leave.controller.js';
import express from 'express';
import multer from '../../utils/multer.js'
const router = express.Router();



// Route to apply for leave with optional document upload
router.post('/apply', multer.uploadSingleFile, applyForLeave);
router.get('/:user_id', getLeaveByIdController);
router.get('/', getAllLeavesController);
router.patch('/:id/status', updateLeaveStatusController);
router.post('/:user_id/', deleteLeaveController);

export default router;
 