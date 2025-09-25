import { createSalaryRecord } from "../model/payroll.model.js";

const getWorkingDaysInMonth = (year, month) => {
  const date = new Date(year, month - 1, 1);
  let count = 0;
  while (date.getMonth() === month - 1) {
    const day = date.getDay();
    if (day !== 0 && day !== 6) count++; // exclude Sunday (0) and Saturday (6)
    date.setDate(date.getDate() + 1);
  }
  return count;
};

export const deductionSalary = async ({ employee_id, base_salary, deduction_rate, total_work, period }) => {
  try {
    if (!employee_id || !base_salary || !deduction_rate || !total_work || !period) {
      throw new Error("All fields are required");
    }

    if (deduction_rate < 0 || deduction_rate > 10) {
      throw new Error("Deduction rate must be between 0 and 10");
    }

    const [year, month] = period.split('-').map(Number);
    const expected_hours = getWorkingDaysInMonth(year, month) * 8;
    const missing_hours = Math.max(expected_hours - total_work, 0);
    const deduction_amount = (base_salary * deduction_rate / 100) * missing_hours;
    const final_salary = base_salary - deduction_amount;

    const salaryRecord = await createSalaryRecord(
      employee_id,
      base_salary,
      deduction_rate,
      expected_hours,
      total_work,
      missing_hours,
      deduction_amount,
      final_salary,
      period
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