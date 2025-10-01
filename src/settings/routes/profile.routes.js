import express from 'express';
import multer from 'multer';
import {
  getProfile,
  completeProfile,
  updateProfile,
  uploadprofilepic,
  uploadMilestonePic,
  uploadPhotoId,
  sendOtp,
  verifyOtp
} from '../controllers/profile.controller.js';
import { requireAuth } from '../../auth/middlewares/auth.middleware.js';
<<<<<<< HEAD
import compressImage from "../../utils/compressImage.js"

const router = express.Router();

//  Multer config: 2MB limit, JPG/PNG only
=======
import { getUsernameController } from '../controllers/profile.controller.js';
const router = express.Router();
router.get('/:id/username', getUsernameController);
// 🖼️ Multer config: 2MB limit, JPG/PNG only
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408
const upload = multer({
  limits: { fileSize: 2 * 1024 * 1024 }, 
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true); // allow all image types: jpeg, png, webp, gif, heic, etc.
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Safe upload wrapper to catch Multer errors
const safeUpload = (fieldName) => (req, res, next) => {
  upload.single(fieldName)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

// GET full profile
router.get('/', requireAuth, getProfile);

//  POST first-time profile completion
router.post('/complete', requireAuth, completeProfile);

// PATCH limited profile edit
router.patch('/edit', requireAuth, updateProfile);

<<<<<<< HEAD
//  POST profile photo upload
router.post('/upload-pic', requireAuth, safeUpload('file'), compressImage, uploadprofilepic);

//  POST milestone photo upload
router.post('/upload-milestone', requireAuth,  safeUpload('file'), compressImage, uploadMilestonePic);

=======
// 🖼️ POST profile photo upload
router.post('/upload-pic', requireAuth, safeUpload('file'), uploadprofilepic);

// 🏅 POST milestone photo upload
router.post('/upload-milestone', requireAuth, safeUpload('file'), uploadMilestonePic);

// 🆔 POST photo ID upload
router.post('/upload-photo-id', requireAuth, safeUpload('file'), uploadPhotoId);
>>>>>>> 881e851a9ddcf027fb45a70b0efd93e21b67e408

//  POST photo ID upload
router.post('/upload-photo-id', requireAuth, safeUpload('file'), compressImage, uploadPhotoId);

//  POST send OTP
router.post('/send-otp', requireAuth, sendOtp);

//  POST verify OTP
router.post('/verify-otp', requireAuth, verifyOtp);

export default router;

