import express from "express";
import {
  addSalary, editSalary, deleteSalary, generateSalarySlipController
} from  "../controller/payrollRecords.controller.js";
import { requireAuth , authenticateUser} from "../../auth/middlewares/auth.middleware.js";

const router = express.Router();


router.post("/add", requireAuth,authenticateUser, addSalary);
router.patch("/editsalary", authenticateUser, editSalary);
router.delete("/delete/:user_id", authenticateUser, deleteSalary);
router.get("/payslip/:user_id", authenticateUser, generateSalarySlipController);


export default router;


