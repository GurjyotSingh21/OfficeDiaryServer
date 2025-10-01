import { createSalaryRecord } from "../models/payroll.model.js";

const getWorkingDaysInMonth = (year, month) => {
  const date = new Date(year, month - 1, 1);
  let count = 0;
  while (date.getMonth() === month - 1) {
    const day = date.getDay();
    if (day !== 0 && day !== 6) count++;
    date.setDate(date.getDate() + 1);
  }
  return count;
};


export const deductionSalary = async ({ user_id, base_salary, deduction_rate, actual_hours, period_month }) => {
  try {
    if (!user_id || !base_salary || !deduction_rate || !actual_hours || !period_month) {
      throw new Error("All fields are required");
    }

    if (deduction_rate < 0 || deduction_rate > 10) {
      throw new Error("Deduction rate must be between 0 and 10");
    }

    const [year, month] = period_month.split('-').map(Number);
    const expected_hours = getWorkingDaysInMonth(year, month) * 8;
    const missing_hours = Math.max(expected_hours - actual_hours, 0);
    const deduction_amount = (base_salary * deduction_rate / 100) * missing_hours;
    const final_salary = base_salary - deduction_amount;

    const salaryRecord = await createSalaryRecord(
      user_id,
      base_salary,
      deduction_rate,
      expected_hours,
      actual_hours,
      missing_hours,
      deduction_amount,
      final_salary,
      period_month
    );

    return {
      message: "Salary record created successfully",
      salaryRecordData: salaryRecord
    };
    
  } catch (err) {
    console.error(err);
    throw new Error(err.message);
  }
};