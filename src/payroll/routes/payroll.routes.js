import express from 'express';
import { requireAuth, allowRoles } from '../../auth/middlewares/auth.middleware.js';
import { handleDeductionSalary } from '../controller/payroll.controller.js';
 

const router = express.router();

// router.post('/deduct-salary', requireAuth,
//   allowRoles(['admin', 'CEO']), handleDeductionSalary  
// );

router.post('/deduct-salary',handleDeductionSalary)

export default router;

