import pool from '../../config/db.js';

export const createTask = async (title, description, assignedTo, assignedBy) => {
  const result = await pool.query(
    `INSERT INTO tasks (title, description, assigned_to, assigned_by)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [title, description, assignedTo, assignedBy]
  );
  return result.rows[0];
};

export const getTasksForUser = async (userId) => {
  const result = await pool.query(
    `SELECT * FROM tasks WHERE assigned_to = $1 ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows;
};

export const updateTaskStatus = async (taskId, userId, status) => {
  const result = await pool.query(
    `UPDATE tasks SET status = $1
     WHERE id = $2 AND assigned_to = $3
     RETURNING *`,
    [status, taskId, userId]
  );
  if (result.rowCount === 0) throw new Error("Unauthorized or task not found");
  return result.rows[0];
};
