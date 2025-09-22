import express from 'express';
import { requireAuth, allowRoles } from '../../auth/middlewares/auth.middleware.js';
import { deleteEmployee, blockEmployee } from '../controllers/generalsettings.controller.js';

const router = express.Router();

router.delete('/employee/:userId', requireAuth, allowRoles(['admin']), deleteEmployee);
router.post('/employee/block/:userId', requireAuth, allowRoles(['admin']), blockEmployee);

export default router;
 