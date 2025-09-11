import express from 'express';
import { requireAuth} from '../../auth/middlewares/auth.middleware.js';
import { getEmployeeListWithStatus } from '../controllers/employee.controller.js';

const router = express.Router();

router.get('/', requireAuth, getEmployeeListWithStatus);
router.get('/test', getEmployeeListWithStatus);

export default router;
