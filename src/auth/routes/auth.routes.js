import { Router } from 'express';
import { requireAuth, allowRoles } from '../middlewares/auth.middleware.js';
import {
  login,
  firstLoginReset,
  changePassword,
  me,
  adminCreateUser,
} from '../controllers/auth.controller.js';
import { authenticateUser,authenticateAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// 🔓 Public Routes
router.post('/login', login);
router.post('/reset-password/first-login', firstLoginReset);

// 🔐 Authenticated Routes
router.get('/me', requireAuth, me);
router.post('/change-password', requireAuth, changePassword);

// 🛡️ Admin-only Routes
router.post(
  '/admin/create-user',
  requireAuth,
  allowRoles(['admin']),
  adminCreateUser
);
router.post('/admin-create-user',authenticateUser, authenticateAdmin, adminCreateUser);
export default router;

