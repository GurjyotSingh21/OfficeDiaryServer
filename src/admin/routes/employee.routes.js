import express from 'express';
import { requireAuth, allowRoles } from '../../auth/middlewares/auth.middleware.js';
import { getEmployeeListWithStatus } from '../controllers/employee.controller.js';

const router = express.Router();

router.get('/', requireAuth, allowRoles(['admin']), getEmployeeListWithStatus);

export default router;
