import db from "../../config/db.js";

export const createSalaryRecord = async (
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
) => {
  const result = await db.query(
    `INSERT INTO payroll (
    user_id, basic_salary, hra, da, other_allowance,
    bonus_amount, pf, esi, tds, payroll_month
  ) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
  ) RETURNING *`,
    [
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
    ]
  );

  return result.rows[0];
};

export const editEmployeeSalary = async (payloadDb) => {
  const result = await db.query(
    `UPDATE payroll SET 
    user_id=$1, basic_salary=$2, hra=$3, da=$4, other_allowance=$5, bonus_amount=$6, pf=$7, esi=$8, tds=$9, payroll_month=$10, increment_salary=$11, total_working_days=$12, employee_present_days=$13, attendance_deduction=$14
   WHERE user_id=$1 RETURNING *`,
    [
      payloadDb.user_id,
      payloadDb.basic_salary,
      payloadDb.hra,
      payloadDb.da,
      payloadDb.other_allowance,
      payloadDb.bonus_amount,
      payloadDb.pf,
      payloadDb.esi,
      payloadDb.tds,
      payloadDb.payroll_month,
      payloadDb.increment_salary,
      payloadDb.total_working_days,
      payloadDb.employee_present_days,
      payloadDb.attendance_deduction,
    ]
  );
  return result.rows[0];
};

export const deleteSalaryAcc = async (user_id) => {
  const result = await db.query(
    `DELETE FROM payroll_records WHERE user_id =$1 RETURNING *`,
    [user_id]
  );
  return result.rows[0];
};

export const generatePayslipAcc = async (userId) => {
  const query = `
    SELECT 
      u.name,
      u.email,
      u.phonenumber,
      p.basic_salary,
      p.hra,
      p.da,
      p.other_allowance,
      p.bonus_amount,
      p.overtime_hours,
      p.overtime_rate,
      p.overtime_amount,
      p.pf,
      p.esi,
      p.tds,
      p.professional_tax,
      p.other_deductions,
      p.gross_salary,
      p.total_deductions,
      p.net_salary,
      p.payroll_month,
      p.created_at AS generated_on
    FROM payroll p
    JOIN users u ON p.user_id = u.id
    WHERE p.user_id = $1
    ORDER BY p.payroll_month DESC
    LIMIT 1
  `;

  const result = await db.query(query, [userId]);

  if (result.rows.length === 0) {
    return null; // No payslip found
  }

  return result.rows[0];
};
