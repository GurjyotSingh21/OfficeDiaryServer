import {
  createSalaryRecord,
  editEmployeeSalary,
  deleteSalaryAcc,
  generatePayslipAcc,
} from "../models/payrollRecords.model.js";
// create Salary Record When any employee of the organisation is join the organisation

const fetchUserIdByNameAndEmail = async (name, email) => {
  const userResult = await db.query(
    `SELECT id FROM users WHERE name = $1 AND email = $2`,
    [name, email]
  );
  return userResult.rows[0]?.id;
};

export const createEmployeeSalary = async ({payload}) => {
  try {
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
    } = payload;

    if (
      !basic_salary ||
      !hra ||
      !da ||
      !other_allowance ||
      !bonus_amount ||
      !pf ||
      !esi ||
      !tds ||
      !payroll_month
    ) {
      throw new Error("All fields are required");
    }

    const result = await createSalaryRecord(
      user_id,
      basic_salary,
      hra,
      da,
      other_allowance,
      bonus_amount,
      pf,
      esi,
      tds,
      payroll_month
    );

    return result;

  } catch (err) {
    console.error(err);
    throw new Error(err.message);
  }
};

// Edit Salary Record When any employee of the organisation is join the organisation
export const updateEmployeeSalary = async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required to identify the user",
      });
    }

    const id = await fetchUserIdByNameAndEmail(name, email);
    if (!id) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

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
      period_month,
      increment_salary,
      total_working_days,
      employee_present_days,
    } = req.body;

    // Validate required fields
    if (
      !user_id ||
      !basic_salary ||
      !hra ||
      !da ||
      !other_allowance ||
      !bonus_amount ||
      !pf ||
      !esi ||
      !tds ||
      !period_month ||
      !increment_salary ||
      !total_working_days ||
      !employee_present_days
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Calculate attendance-based deduction
    const per_day_salary = basic_salary / total_working_days;
    const absent_days = total_working_days - employee_present_days;
    const attendance_deduction = per_day_salary * absent_days;

    // Calculate gross and net salary
    const gross_salary =
      basic_salary +
      hra +
      da +
      other_allowance +
      bonus_amount +
      increment_salary;
    const total_deduction = pf + esi + tds + attendance_deduction;
    const net_salary = gross_salary - total_deduction;

    // Construct payload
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
      period_month,
      increment_salary,
      total_working_days,
      employee_present_days,
      attendance_deduction,
      gross_salary,
      net_salary,
    };

    // Call service
    const result = await editEmployeeSalary(id, payload);

    return res.status(201).json({
      success: true,
      message: "Edited the employee salary",
      data: result,
    });
  } catch (err) {
    console.error("Salary update error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to edit employee salary",
    });
  }
};

// Delete Salary Record When any employee left of the organisation
export const deleteSalaryAccount = async (req, res) => {
  try {
    const { name, email, role } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: " All fields are required.",
      });
    }

    const user_id = await fetchUserIdByNameAndEmail(name, email);

    const result = await deleteSalaryAcc({ id: user_id });
    res.status(200).json({
      success: true,
      message: "Salary account deleted successfully",
      data: result,
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// generate payslip for employee
export const generatePayslip = async (user_id) => {
  try {
    const salaryData = await generatePayslipAcc(user_id);

    if (!salaryData) {
      return null; 
    }

    const userDetails = await generatePayslipAcc(user_id);

    const salarySlip = {
      name: userDetails?.name || "N/A",
      email: userDetails?.email || "N/A",
      month: salaryData.period_month,
      basic: salaryData.basic,
      hra: salaryData.hra,
      allowances: salaryData.allowances,
      deductions: salaryData.deductions,
      netPay:
        salaryData.basic +
        salaryData.hra +
        (salaryData.allowances || 0) -
        (salaryData.deductions || 0),
    };
    return salarySlip;
  } catch (error) {
    console.error("Error in generatePayslip service:", error.message);
    throw new Error("Failed to generate payslip");
  }
};
