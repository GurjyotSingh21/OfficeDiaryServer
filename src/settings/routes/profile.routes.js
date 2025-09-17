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

const router = express.Router();

// 🖼️ Multer config: 2MB limit, JPG/PNG only
const upload = multer({
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG and PNG images are allowed'));
    }
  }
});

// 🛡️ Safe upload wrapper to catch Multer errors
const safeUpload = (fieldName) => (req, res, next) => {
  upload.single(fieldName)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

// 📄 GET full profile
router.get('/', requireAuth, getProfile);

// 🧩 POST first-time profile completion
router.post('/complete', requireAuth, completeProfile);

// ✏️ PATCH limited profile edit
router.patch('/edit', requireAuth, updateProfile);

// 🖼️ POST profile photo upload
router.post('/upload-pic', requireAuth, safeUpload('file'), uploadprofilepic);

// 🏅 POST milestone photo upload
router.post('/upload-milestone', requireAuth, safeUpload('file'), uploadMilestonePic);

// 🆔 POST photo ID upload
router.post('/upload-photo-id', requireAuth, safeUpload('file'), uploadPhotoId);

// 📲 POST send OTP
router.post('/send-otp', requireAuth, sendOtp);

// 📲 POST verify OTP
router.post('/verify-otp', requireAuth, verifyOtp);

export default router;
