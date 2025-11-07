import pool from '../../config/db.js';
import { uploadImage } from "../../utils/uploadImage.js";


// Create task with priority and assignment
export const createTask = async (title, description, priority, assignedTo, assignedBy, dueDate, projectId) => {
  const result = await pool.query(
    `INSERT INTO tasks (title, description, priority, assigned_to, assigned_by, due_date, project_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [title, description, priority, assignedTo, assignedBy, dueDate, projectId]
  );
  return result.rows[0];
};

// Get tasks for a specific user
export const getTasksForUser = async (userId, projectId) => {
  const result = await pool.query(
    `SELECT 
       t.*, 
       u1.name AS assigned_to_name, 
       u2.name AS assigned_by_name 
     FROM tasks t
     LEFT JOIN users u1 ON t.assigned_to = u1.id
     LEFT JOIN users u2 ON t.assigned_by = u2.id
     WHERE (t.assigned_to = $1 OR t.assigned_by = $1)
       AND t.project_id = $2
     ORDER BY t.created_at DESC`,
    [userId, projectId]
  );
  return result.rows;
};




// Get all tasks (admin only)
export const getAllTasks = async (projectId) => {
  const result = await pool.query(
    `SELECT 
       t.*, 
       u.name AS assigned_to_name,
       a.name AS assigned_by_name
     FROM tasks t
     LEFT JOIN users u ON t.assigned_to = u.id
     LEFT JOIN users a ON t.assigned_by = a.id
     WHERE t.project_id = $1
     ORDER BY t.created_at DESC`,
    [projectId]
  );
  return result.rows;
};

// Update task status with flow validation
export const updateTaskStatus = async (taskId, userId, newStatus) => {
  const validTransitions = {
    'To-Do': ['In-Progress'],
    'In-Progress': ['Completed'],
    'Completed': []
  };

  const { rows } = await pool.query(
    `SELECT status, assigned_to FROM tasks WHERE id = $1`,
    [taskId]
  );

  if (!rows.length) throw new Error('Task not found');

  const task = rows[0];
  if (task.assigned_to !== userId) {
    throw new Error('Only the assigned user can update task status');
  }

  const currentStatus = task.status;
  if (!validTransitions[currentStatus].includes(newStatus)) {
    throw new Error(`Invalid transition from ${currentStatus} to ${newStatus}`);
  }

  const query = newStatus === 'Completed'
    ? `UPDATE tasks SET status = $1, completed_at = NOW() WHERE id = $2 RETURNING *`
    : `UPDATE tasks SET status = $1 WHERE id = $2 RETURNING *`;

  const result = await pool.query(query, [newStatus, taskId]);
  return result.rows[0];
};


