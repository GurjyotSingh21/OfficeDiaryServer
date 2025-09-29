import express from "express";
import {
  addSalary, editSalary, deleteSalary, generateSalarySlipController
} from  "../controller/payrollRecords.controller.js";
import { requireAuth , authenticateUser} from "../../auth/middlewares/auth.middleware.js";

const router = express.Router();


router.post("/add", requireAuth,authenticateUser, addSalary);
router.put("/edit/:id", authenticateUser, editSalary);
router.delete("/delete/:id", authenticateUser, deleteSalary);
router.get("/payslip/:user_id", authenticateUser, generateSalarySlipController);

//router.post("/add", addSalary);
router.put("/edit/:id", editSalary);
router.delete("/delete/:id", deleteSalary);
router.get("/payslip/:user_id", generateSalarySlipController);

export default router;

