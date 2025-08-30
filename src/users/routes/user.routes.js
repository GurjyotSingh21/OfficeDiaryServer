import express from 'express';
import { adminCreateUser } from '../controllers/user.controller.js';
import { requireAuth } from '../../auth/middlewares/auth.middleware.js';

const router = express.Router();

router.post('/', requireAuth, adminCreateUser);

export default router;
