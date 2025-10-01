import express from 'express';
import { requireAuth, allowRoles } from '../../auth/middlewares/auth.middleware.js';
import { deleteEmployee, blockEmployee, unBlockEmployee } from '../controllers/generalsettings.controller.js';

const router = express.Router();

router.delete('/employee/:userId', requireAuth, allowRoles(['admin']), deleteEmployee);
router.post('/employee/block/:user_id', requireAuth, allowRoles(['admin']), blockEmployee);
router.post('/employee/unblock/:user_id', requireAuth, allowRoles(['admin']), unBlockEmployee)

export default router;
