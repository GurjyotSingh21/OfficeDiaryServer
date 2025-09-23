import express from 'express';
import { requireAuth} from '../../auth/middlewares/auth.middleware.js';
import { getEmployeeListWithStatus, searchEmployees, creatTeamByAdmin, createProjectByAdmin } from '../controllers/employee.controller.js';

const router = express.Router();

router.get('/', requireAuth, getEmployeeListWithStatus);
router.get('/test', getEmployeeListWithStatus);
router.get('/search', requireAuth, searchEmployees);
router.post('/create-project',requireAuth, createProjectByAdmin);
router.post('/create-team',requireAuth, creatTeamByAdmin);

export default router;
