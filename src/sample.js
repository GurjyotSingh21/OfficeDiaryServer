const { getLeavesForMonth, getEmployeeById } = require('../models/payrollModel');

async function calculatePayroll(employeeId, month) {
  const employee = await getEmployeeById(employeeId);
  const leaves = await getLeavesForMonth(employeeId, month);

  const unpaidLeaves = leaves.filter(l => l.leave_type === 'unpaid' && l.approved).length;
  const totalDays = 30; // Simplified, can be dynamic
  const dailyRate = employee.base_salary / totalDays;
  const deduction = unpaidLeaves * dailyRate;
  const netSalary = employee.base_salary - deduction;

  return {
    employee_id: employeeId,
    month,
    total_days: totalDays,
    unpaid_leaves: unpaidLeaves,
    net_salary: netSalary.toFixed(2)
  };
}

module.exports = { calculatePayroll };
