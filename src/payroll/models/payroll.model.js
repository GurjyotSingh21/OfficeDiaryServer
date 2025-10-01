import db from "../../config/db.js";

export const createSalaryRecord = async (
  employee_id,
  base_salary,
  deduction_rate,
  expected_hours,
  actual_hours,
  missing_hours,
  deduction_amount,
  final_salary,
  period_month
) => {
  const result = await db.query(
    `INSERT INTO employee_salaries (
      employee_id,
      base_salary,
      deduction_rate,
      expected_hours,
      actual_hours,
      missing_hours,
      deduction_amount,
      final_salary,
      period_month,
      created_at,
      updated_at
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, now(), now()
    ) RETURNING *`,
    [
      employee_id,
      base_salary,
      deduction_rate,
      expected_hours,
      actual_hours,
      missing_hours,
      deduction_amount,
      final_salary,
      period_month
    ]
  );

  return result.rows[0];
};