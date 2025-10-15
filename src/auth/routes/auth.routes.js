import { Router } from 'express';
import { requireAuth, allowRoles } from '../middlewares/auth.middleware.js';
import {
  login,
  firstLoginReset,
  changePassword,
  me,
  adminCreateUser,
  resetPassword,
  sendForgotOtp,
  verifyForgotOtp
} from '../controllers/auth.controller.js';
import { authenticateUser,authenticateAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// 🔓 Public Routes
router.post('/login', login);
router.post('/reset-password/first-login', firstLoginReset);

// 🔐 Authenticated Routes
router.get('/me', requireAuth, me);
router.post('/change-password', requireAuth, changePassword);
router.patch('/reset-password', resetPassword);
router.post('/send-forgot-otp', sendForgotOtp);
router.post('/verify-forgot-otp', verifyForgotOtp);

// 🛡️ Admin-only Routes
router.post(
  '/admin/create-user',
  requireAuth,
  allowRoles(['admin']),
  adminCreateUser
);
export default router;

