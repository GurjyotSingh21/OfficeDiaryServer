import { ROLE_HIERARCHY } from "../../config/roleHierarchy.js";
import {
  createEmployeeSalary,
  updateEmployeeSalary,
  deleteSalaryAccount,
  generatePayslip,
} from "../service/payrollrecords.service.js";
import db from "../../config/db.js";

export const addSalary = async (req, res) => {
  const {
    user_id,
    basic_salary,
    hra,
    da,
    other_allowance,
    bonus_amount,
    pf,
    esi,
    tds,
    payroll_month,
  } = req.body;
  const user_role = req.user.role;

  const payload = {
    user_id,
    basic_salary,
    hra,
    da,
    other_allowance,
    bonus_amount,
    pf,
    esi,
    tds,
    payroll_month,
  };

  try {
    if (ROLE_HIERARCHY[user_role] <= ROLE_HIERARCHY["hr"]) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed.",
      });
    }
    const result = await createEmployeeSalary({ payload});

    res.status(201).json({
      success: true,
      message: "Salary record created successfully",
      data: result,
    });
  } catch (error) {
    console.error("Error creating Salary Record:", error);
    res.status(400).json({
      success: false,
      message: " Internal server error.",
    });
  }
};

function deductAmount() {
  const result = db.query(`SELECT * FROM employeesalary WHERE id = $1`, [id]);

  const deduction = result.rows[0]?.deduction_amount || 0;
  const final_salary = result.rows[0]?.final_salary || 0;
  const missing_hours = result.rows[0]?.missing_hours || 0;
  const actual_hours = result.rows[0]?.actual_hours || 0;

  return [deduction, final_salary, missing_hours, actual_hours];
}

// Edit Salary Record
export const editSalary = async (req, res) => {
  const { user_id } = req.user.id;
  const payload = ({
    basic_salary,
    hra,
    da,
    other_allowance,
    bonus_amount,
    pf,
    esi,
    tds,
    period_month,
    increment_salary,
    total_working_days,
    employee_present_days,
  } = req.body);
  const user_role = req.users.role;

  if (ROLE_HIERARCHY[user_role] <= ROLE_HIERARCHY["hr"]) {
    return res.status(403).json({
      success: false,
      message: " your are not allowed.",
    });
  }

  const dedcutDetails = deductAmount();
  try {
    const result = await updateEmployeeSalary(user_id, payload, dedcutDetails);
    res.status.json({
      success: true,
      message: " Update the Employee Salary.",
    });
  } catch (error) {
    console.log(" Error updating Employee Salary:", error);
    res.status(500).json({
      success: false,
      message: " Internal Server Error",
    });
  }
};

// Delete Salary Record
export const deleteSalary = async (req, res) => {
  const { id } = req.params;
  const user_role = req.users.role;
  if (ROLE_HIERARCHY[user_role] <= ROLE_HIERARCHY["hr"]) {
    return res.status(403).json({
      success: false,
      message: " your are not allowed.",
    });
  }
  try {
    const result = await deleteSalaryAccount(id);
    res.status(200).json({
      success: true,
      message: " Salary Record Deleted Successfully",
      data: result,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: " Internal Server Error",
    });
  }
};

// Generate Payslip
export const generateSalarySlipController = async (req, res) => {
  try {
    const targetUserId = req.params.user_id;
    const loggedInUserId = req.user.id;
    const role = req.user.role;

    if (role === "employee" && targetUserId !== loggedInUserId) {
      return res
        .status(403)
        .json({ error: "Employees can only generate their own salary slip" });
    }

    const salaryData = await generatePayslip(targetUserId);

    if (!salaryData) {
      return res
        .status(404)
        .json({ error: "Salary data not found for this user" });
    }

    const salarySlip = generatePayslip(salaryData);

    res
      .status(200)
      .json({ message: "Salary slip generated successfully", salarySlip });
  } catch (error) {
    console.error("Error generating salary slip:", error);
    res.status(500).json({ error: error.message });
  }
};
