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

async function deductAmount(user_id) {
  try {
    const result = await db.query(
      'SELECT * FROM employee_salaries WHERE user_id = $1',
      [user_id]
    );

    const row = result?.rows?.[0] || {};

    return {
      deduction: row.deduction_amount || 0,
      final_salary: row.final_salary || 0,
      missing_hours: row.missing_hours || 0,
      actual_hours: row.actual_hours || 0,
      expected_hour: row.expected_hours || 0,
    };
  } catch (error) {
    console.error('Error in deductAmount:', error);
    return [0, 0, 0, 0, 0]; // fallback values
  }
}

// Edit Salary Record
// export const editSalary = async (req, res) => {
//   const {
//     user_id,
//     basic_salary,
//     hra,
//     da,
//     other_allowance,
//     bonus_amount,
//     pf,
//     esi,
//     tds,
//     period_month,
//     increment_salary,
//     total_working_days,
//     employee_present_days
//   } = req.body;
//   const user_role = req.user.role;

//   const payload = {
//     user_id,
//     basic_salary,
//     hra,
//     da,
//     other_allowance,
//     bonus_amount,
//     pf,
//     esi,
//     tds,
//     period_month,
//     increment_salary,
//     total_working_days,
//     employee_present_days
//   };

//   if (ROLE_HIERARCHY[user_role] <= ROLE_HIERARCHY["hr"]) {
//     return res.status(403).json({
//       success: false,
//       message: " your are not allowed.",
//     });
//   }

//   const dedcutDetails = await deductAmount(user_id);
//   try {
//     const result = await updateEmployeeSalary( {payload, dedcutDetails});
//     res.status.json({
//       success: true,
//       message: " Update the Employee Salary.",
//     });
//   } catch (error) {
//     console.log(" Error updating Employee Salary:", error);
//     res.status(500).json({
//       success: false,
//       message: " Internal Server Error",
//     });
//   }
// };

export const editSalary = async (req, res) => {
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
    increment_salary,
    total_working_days,
    employee_present_days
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
    increment_salary,
    total_working_days,
    employee_present_days
  };

  if (ROLE_HIERARCHY[user_role] <= ROLE_HIERARCHY["hr"]) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed.",
    });
  }

  try {
    const deductDetails = await deductAmount(user_id);

    if (!deductDetails || typeof deductDetails !== 'object') {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch deduction details.",
      });
    }

    const result = await updateEmployeeSalary({ payload, deductDetails });

    return res.status(200).json({
      success: true,
      message: "Updated the Employee Salary.",
    });
  } catch (error) {
    console.error("Error updating Employee Salary:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Delete Salary Record
export const deleteSalary = async (req, res) => {
  const { user_id } = req.params;
  const user_role = req.user.role;
  if (ROLE_HIERARCHY[user_role] <= ROLE_HIERARCHY["hr"]) {
    return res.status(403).json({
      success: false,
      message: " your are not allowed.",
    });
  }
  try {
    const result = await deleteSalaryAccount(user_id);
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
