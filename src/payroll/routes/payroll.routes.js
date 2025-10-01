import express from 'express';
import { requireAuth, allowRoles } from '../../auth/middlewares/auth.middleware.js';
import { handleDeductionSalary } from '../controller/deduction.controller.js';
 

const router = express.Router();

// router.post('/deduct-salary', requireAuth,
//   allowRoles(['admin', 'CEO']), handleDeductionSalary  
// );

router.post('/deduct-salary',handleDeductionSalary)

export default router;