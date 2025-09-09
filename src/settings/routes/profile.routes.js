import express from 'express';
import { requireAuth } from '../../auth/middlewares/auth.middleware.js';
import { getProfile, updateProfile, uploadProfilePic } from '../controllers/profile.controller.js';
import upload from '../uploads/multer.config.js';

const router = express.Router();

router.get('/', requireAuth, getProfile);
router.put('/', requireAuth, updateProfile);
router.put('/upload-pic', requireAuth, upload.single('profilePic'), uploadProfilePic);

export default router;
