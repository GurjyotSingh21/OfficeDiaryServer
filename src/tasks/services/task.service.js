import { createTask, getTasksForUser, updateTaskStatus } from '../models/task.model.js';
import pool from '../../config/db.js';

export const deleteTaskService = async (taskId) => {
  const result = await pool.query(
    `DELETE FROM tasks WHERE id = $1 RETURNING *`,
    [taskId]
  );
  if (result.rowCount === 0) throw new Error('Task not found');
};

export const createTaskService = async (title, description, assignedTo, assignedBy, projectId) =>
  await createTask(title, description, assignedTo, assignedBy, projectId);

export const getTasksService = async (userId) =>
  await getTasksForUser(userId);

export const updateTaskStatusService = async (taskId, userId, status) =>
  await updateTaskStatus(taskId, userId, status);
