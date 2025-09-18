import { applyForLeave, getLeaveByIdController, getAllLeavesController, updateLeaveStatusController } from '../controller/leave.controller.js';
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
    cb(null, Date.now() + path.extname(file.originalname)); // Append timestamp to original filename
  }
});
const upload = multer({ storage: storage });

// Route to apply for leave with optional document upload
router.post('/apply', upload.single('document'), applyForLeave);
router.get('/:id', getLeaveByIdController);
router.get('/', getAllLeavesController);
router.patch('/:id/status', updateLeaveStatusController);
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, role } = req.body;
    const deletedLeave = await removeLeave(id, user_id, role);
    res.status(200).json({ message: 'Leave is deleted successfully', deletedLeave });
  } catch (error) {
    console.error('Error deleting leave:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
 