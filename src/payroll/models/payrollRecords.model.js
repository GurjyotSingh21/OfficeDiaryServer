import db from '../../config/db.js';

export const createSalaryRecord = async(
   user_id, basic_salary, hra, da, other_allowance, bonus_amount, pf, esi,tds, payroll_month
) => {
   const result = await db.query(
  `INSERT INTO payroll (
    user_id, basic_salary, hra, da, other_allowance,
    bonus_amount, pf, esi, tds, payroll_month
  ) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
  ) RETURNING *`,
  [
    user_id, basic_salary, hra, da, other_allowance,
    bonus_amount, pf, esi, tds, payroll_month
  ]
);

 return result.rows[0];
}

export const editEmployeeSalary = async(id, payload) =>{
    const result = await db.query(
        `UPDATE payroll_records SET 
            users_id=$1, basic_salary=$2, hra=$3, da=$4, other_allowance=$5, bonus_amount=$6, pf=$7, esi=$8, tds=$9, period_month=$10, increment_salary=$11, total_working_days=$12, employee_present_days=$13, attendance_deduction=$14, gross_salary=$15, net_salary=$16, updated_at=now()  
        WHERE id=$17 RETURNING *`,
        [
            payload.users_id,
            payload.basic_salary,
            payload.hra,
            payload.da,
            payload.other_allowance,
            payload.bonus_amount,
            payload.pf,
            payload.esi,    
            payload.tds,
            payload.period_month,
            payload.increment_salary,   
            payload.total_working_days,
            payload.employee_present_days,
            payload.attendance_deduction,
            payload.gross_salary,
            payload.net_salary,
            id
        ]
    );
    return result.rows[0];  
}

export const deleteSalaryAcc = async(id) =>{
    const result = await db.query(
        `DELETE FROM payroll_records WHERE id=$1 RETURNING *`,          
        [id]
    );
    return result.rows[0];
}   

export const generatePayslipAcc = async (id) => {
  const query = `
    SELECT 
      e.full_name,
      e.department,
      e.designation,
      sc.basic,
      sc.hra,
      sc.da,
      sc.other_allowance,
      sc.bonus,
      sc.overtime,
      d.pf,
      d.esi,
      d.tds,
      d.professional_tax,
      (sc.basic + sc.hra + sc.da + sc.other_allowance + sc.bonus + sc.overtime) AS gross_salary,
      (d.pf + d.esi + d.tds + d.professional_tax + d.other_deductions) AS total_deductions,
      ((sc.basic + sc.hra + sc.da + sc.other_allowance + sc.bonus + sc.overtime) - 
       (d.pf + d.esi + d.tds + d.professional_tax + d.other_deductions)) AS net_salary,
      NOW()::date AS generated_on
    FROM employees e
    JOIN salary_components sc ON e.id = sc.employee_id
    JOIN deductions d ON e.id = d.employee_id
    WHERE e.id = $1
  `;

  const result = await db.query(query, [id]);

  if (result.rows.length === 0) {
    return null; // No data found
  }

  return result.rows[0];
};
