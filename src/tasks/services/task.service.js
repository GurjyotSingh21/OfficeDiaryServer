import { createTask, getTasksForUser, updateTaskStatus } from '../models/task.model.js';

export const createTaskService = async (title, description, assignedTo, assignedBy) =>
  await createTask(title, description, assignedTo, assignedBy);

export const getTasksService = async (userId) =>
  await getTasksForUser(userId);

export const updateTaskStatusService = async (taskId, userId, status) =>
  await updateTaskStatus(taskId, userId, status);
