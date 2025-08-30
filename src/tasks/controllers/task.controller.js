import {
  createTaskService,
  getTasksService,
  updateTaskStatusService
} from '../services/task.service.js';
import { getTaskAssignmentMode } from '../../settings/services/settings.service.js';
import { ROLE_HIERARCHY } from '../../config/roleHierarchy.js';
import { findUserById } from '../../auth/models/user.model.js';

export const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo } = req.body;
    const assignedBy = req.user.id;

    const assignerRole = req.user.role;
    const targetUser = await findUserById(assignedTo);
    if (!targetUser) return res.status(404).json({ message: 'Target user not found' });

    const targetRole = targetUser.role;

    const assignerLevel = ROLE_HIERARCHY[assignerRole];
    const targetLevel = ROLE_HIERARCHY[targetRole];

    if (assignerLevel === undefined || targetLevel === undefined) {
      return res.status(400).json({ message: 'Invalid role hierarchy' });
    }

    if (assignerLevel < targetLevel) {
      return res.status(403).json({ message: 'Cannot assign tasks to higher-level roles' });
    }

    const task = await createTaskService(title, description, assignedTo, assignedBy);
    res.status(201).json({ message: 'Task created', task });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


export const getMyTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const tasks = await getTasksService(userId);
    res.json({ tasks });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const updateTaskStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const { taskId, status } = req.body;
    const updated = await updateTaskStatusService(taskId, userId, status);
    res.json({ message: 'Task updated', task: updated });
  } catch (err) {
    res.status(403).json({ message: err.message });
  }
};
