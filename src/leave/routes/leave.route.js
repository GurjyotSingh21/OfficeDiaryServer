import { applyForLeave, getLeaveByIdController, getAllLeavesController, updateLeaveStatusController, deleteLeaveController} from '../controller/leave.controller.js';
import express from 'express';
import multer from 'multer';
import path from 'path';  
const router = express.Router();

// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, '../../uploads/'); 
  }
  ,
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); 
  }
});
const upload = multer({ storage: storage });

// Route to apply for leave with optional document upload
router.post('/apply', upload.single('document'), applyForLeave);
router.get('/:user_id', getLeaveByIdController);
router.get('/', getAllLeavesController);
router.patch('/:id/status', updateLeaveStatusController);
router.post('/:user_id/', deleteLeaveController);


export default router;
 