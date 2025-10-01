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
export const updateEmployeeSalary = async ({payload, deductDetails}) => {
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
      increment_salary,
      total_working_days,
      employee_present_days,
    } = payload;

    const {missing_hours, expected_hour} = deductDetails;
    // Validate required fields
    if (
      !user_id ||
      !basic_salary|| 
      !hra|| 
      !da|| 
      !other_allowance|| 
      !bonus_amount|| 
      !pf|| 
      !esi|| 
      !tds|| 
      !payroll_month|| 
      !increment_salary|| 
       !total_working_days|| 
      !employee_present_days
    ){  
      throw new Error("All fields are required");
    }

    // Calculate attendance-based deduction
     const per_day_salary = basic_salary / expected_hour ;
    const absent_days = missing_hours / 8;
    const attendance_deduction = per_day_salary * absent_days;

    // Construct payload
    const payloadDb = {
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
      employee_present_days,
      attendance_deduction,
    };

    // Call service
    const result = await editEmployeeSalary(payloadDb);

    return result;
  } catch (err) {
    console.error("Salary update error:", err.message);
    throw new Error("Failed to update salary record");
  }
};

// export const updateEmployeeSalary = async ({ payload, deductDetails }) => {
//   try {
//     const {
//       user_id,
//       basic_salary,
//       hra,
//       da,
//       other_allowance,
//       bonus_amount,
//       pf,
//       esi,
//       tds,
//       period_month,
//       increment_salary,
//       total_working_days,
//       employee_present_days,
//     } = payload;

//     const {
//       deduction = 0,
//       final_salary = 0,
//       missing_hours = 0,
//       actual_hours = 0,
//       expected_hour = 0
//     } = deductDetails;

//     if (
//       !user_id || !basic_salary || !hra || !da || !other_allowance ||
//       !bonus_amount || !pf || !esi || !tds || !period_month ||
//       !increment_salary || !total_working_days || !employee_present_days
//     ) {
//       throw new Error("All fields are required");
//     }

//     const per_day_salary = expected_hour > 0 ? basic_salary / expected_hour : 0;
//     const absent_days = missing_hours / 8;
//     const attendance_deduction = per_day_salary * absent_days;

//     const gross_salary =
//       basic_salary + hra + da + other_allowance + bonus_amount + increment_salary;

//     const total_deduction = pf + esi + tds + attendance_deduction;
//     const net_salary = gross_salary - total_deduction;

//     const payloadDb = {
//       user_id,
//       basic_salary,
//       hra,
//       da,
//       other_allowance,
//       bonus_amount,
//       pf,
//       esi,
//       tds,
//       period_month,
//       increment_salary,
//       total_working_days,
//       employee_present_days,
//       attendance_deduction,
//       gross_salary,
//       net_salary,
//     };

//     const result = await editEmployeeSalary(user_id, payloadDb);

//     return result;
//   } catch (err) {
//     console.error("Salary update error:", err.message);
//     throw new Error("Failed to update salary record");
//   }
// };

// Delete Salary Record When any employee left of the organisation
export const deleteSalaryAccount = async (user_id) => {
  try {
    if (!user_id) {
      throw new Error("Id is decelared in  delete service ")
    }

    const result = await deleteSalaryAcc(user_id );
    return result;
  } catch (error) {
    console.error(error);
    throw new Error("Can't delete  the employee salary account.")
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
      phonnumber: userDetails?.phonenumber || "N/A",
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
