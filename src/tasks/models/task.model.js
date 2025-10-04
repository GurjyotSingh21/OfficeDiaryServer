import pool from '../../config/db.js';

// Create task with priority and assignment
export const createTask = async (title, description, priority, assignedTo, assignedBy, dueDate) => {
  const result = await pool.query(
    `INSERT INTO tasks (title, description, priority, assigned_to, assigned_by, due_date)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [title, description, priority, assignedTo, assignedBy, dueDate]
  );
  return result.rows[0];
};

// Get tasks for a specific user
export const getTasksForUser = async (userId) => {
  const result = await pool.query(
    `SELECT * FROM tasks WHERE assigned_to = $1 ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows;
};

// Get all tasks (admin only)
export const getAllTasks = async () => {
  const result = await pool.query(`
    SELECT t.*, u.name AS assigned_to_name
    FROM tasks t
    LEFT JOIN users u ON t.assigned_to = u.id
    ORDER BY t.created_at DESC
  `);
  return result.rows;
};

// Update task status with flow validation
export const updateTaskStatus = async (taskId, userId, newStatus) => {
  const validTransitions = {
    'To-Do': ['In-Progress'],
    'In-Progress': ['Completed'],
    'Completed': []
  };

  const { rows } = await pool.query(`SELECT status FROM tasks WHERE id = $1 AND assigned_to = $2`, [taskId, userId]);
  if (rows.length === 0) throw new Error('Unauthorized or task not found');

  const currentStatus = rows[0].status;
  if (!validTransitions[currentStatus].includes(newStatus)) {
    throw new Error(`Invalid transition from ${currentStatus} to ${newStatus}`);
  }

  const query = newStatus === 'Completed'
    ? `UPDATE tasks SET status = $1, completed_at = NOW() WHERE id = $2 AND assigned_to = $3 RETURNING *`
    : `UPDATE tasks SET status = $1 WHERE id = $2 AND assigned_to = $3 RETURNING *`;

  const result = await pool.query(query, [newStatus, taskId, userId]);
  return result.rows[0];
};

// Submit daily log
export const submitTaskLog = async (taskId, userId, log) => {
  const { rows } = await pool.query(
    `SELECT 1 FROM task_logs
     WHERE task_id = $1 AND user_id = $2 AND log_date = CURRENT_DATE`,
    [taskId, userId]
  );

  if (rows.length) {
    const err = new Error('Log already submitted today');
    err.code = 'DUPLICATE_LOG';
    throw err;
  }

  const result = await pool.query(
    `INSERT INTO task_logs (task_id, user_id, log, log_date)
     VALUES ($1, $2, $3, CURRENT_DATE)
     RETURNING *`,
    [taskId, userId, log]
  );

  return result.rows[0];
};





