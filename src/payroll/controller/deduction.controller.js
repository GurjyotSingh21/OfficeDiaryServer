import { deductionSalary } from "../service/payroll.service.js";
import db from '../../config/db.js';

export const handleDeductionSalary = async (req, res) => {
  try {
    const { name, email, baseSalary, deduction_rate, period } = req.body;
    if (!name || !email || !baseSalary || !deduction_rate || !period) {
      return res.status(400).json({
        success: false,
        message: "All fields including period are required"
      });
    }

    //Fetch user ID
    const userResult = await db.query(
      `SELECT id FROM users WHERE name = $1 AND email = $2`,
      [name, email]
    );
    const id = userResult.rows[0]?.id;
    if (!id) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    //Parse period and calculate date range
    const [year, month] = period.split('-').map(Number);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0); // last day of month

    //Fetch total worked hours
    const workResult = await db.query(
      `SELECT SUM(hours_worked) AS total_hours
       FROM attendance
       WHERE user_id = $1 AND work_date BETWEEN $2 AND $3 AND status = 'present'`,
      [id, startDate, endDate]
    );
    const total_work = parseFloat(workResult.rows[0]?.total_hours || 0);

    //Call service
    const result = await deductionSalary({
      employee_id: id,
      base_salary: baseSalary,
      deduction_rate,
      total_work,
      period
    });

    res.json({
      success: true,
      message: "Salary record processed",
      data: result
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};