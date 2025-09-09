import pool from "../../config/db.js";

// Helper to calculate report data for a user on a given date
const calculateReportData = async (userId, date) => {
  const tasksRes = await pool.query(
    `SELECT t.*, p.department_id as project_department_id
     FROM tasks t
     LEFT JOIN projects p ON t.project_id = p.id
     WHERE t.assigned_to=$1 AND t.task_date=$2`,
    [userId, date]
  );

  const tasks = tasksRes.rows;

  // Extra Curricular
  const extraRes = await pool.query(
    `SELECT * FROM extracurriculars WHERE user_id=$1 AND date=$2`,
    [userId, date]
  );

  // Leave Integration
  const leaveRes = await pool.query(
    `SELECT * FROM leave_management 
     WHERE user_id=$1 AND start_date <= $2 AND end_date >= $2 AND status='approved'`,
    [userId, date]
  );
  const leavesCount = leaveRes.rows.length;

  // Projects worked on
  const projectsWorkedOn = [...new Set(tasks.map((t) => t.project_id))];

  // Cross Department Tasks
  const crossDeptTasks = tasks.filter(
    (t) => t.project_department_id && t.department_id && t.project_department_id !== t.department_id
  ).length;

  return {
    total_hours_worked: tasks.reduce((a, b) => a + Number(b.hours_spent || 0), 0),
    tasks_completed: tasks.filter((t) => t.status === "completed").length,
    projects_worked_on: projectsWorkedOn.filter((id) => id !== null).length,
    extra_curricular_count: extraRes.rows.length,
    cross_department_tasks: crossDeptTasks,
    leaves_taken: leavesCount,
  };
};

// Generate daily reports for all users
const generateDailyReports = async (date) => {
  const usersRes = await pool.query(`SELECT * FROM users`);
  const users = usersRes.rows;

  for (let user of users) {
    const reportData = await calculateReportData(user.id, date);

    await pool.query(
      `INSERT INTO progress_reports
      (user_id, report_date, total_hours_worked, tasks_completed, projects_worked_on, extra_curricular_count, cross_department_tasks, leaves_taken)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      ON CONFLICT (user_id, report_date) DO UPDATE
      SET total_hours_worked = EXCLUDED.total_hours_worked,
          tasks_completed = EXCLUDED.tasks_completed,
          projects_worked_on = EXCLUDED.projects_worked_on,
          extra_curricular_count = EXCLUDED.extra_curricular_count,
          cross_department_tasks = EXCLUDED.cross_department_tasks,
          leaves_taken = EXCLUDED.leaves_taken`,
      [
        user.id,
        date,
        reportData.total_hours_worked,
        reportData.tasks_completed,
        reportData.projects_worked_on,
        reportData.extra_curricular_count,
        reportData.cross_department_tasks,
        reportData.leaves_taken,
      ]
    );
  }
};

const getReport = async (userId, date) => {
  const reportRes = await pool.query(
    `SELECT * FROM progress_reports WHERE user_id=$1 AND report_date=$2`,
    [userId, date]
  );
  return reportRes.rows[0];
};

const getAggregatedReport = async (
  userId,
  startDate,
  endDate,
  accessibleUserIds
) => {
  if (!accessibleUserIds.includes(parseInt(userId))) {
    throw new Error("Access denied");
  }

  const reportRes = await pool.query(
    `SELECT * FROM progress_reports WHERE user_id=$1 AND report_date BETWEEN $2 AND $3`,
    [userId, startDate, endDate]
  );

  const reports = reportRes.rows;
  if (reports.length === 0) return null;

  const aggregated = {
    total_hours_worked: reports.reduce((a, b) => a + b.total_hours_worked, 0),
    tasks_completed: reports.reduce((a, b) => a + b.tasks_completed, 0),
    projects_worked_on: [...new Set(reports.map((r) => r.projects_worked_on))].length,
    extra_curricular_count: reports.reduce((a, b) => a + b.extra_curricular_count, 0),
    cross_department_tasks: reports.reduce((a, b) => a + b.cross_department_tasks, 0),
    total_days: reports.length,
    leaves_taken: reports.reduce((a, b) => a + b.leaves_taken, 0),
  };

  return aggregated;
};

export default {
  generateDailyReports,
  getReport,
  getAggregatedReport,
};
