import {
  createTask,
  getTasksForUser,
  getAllTasks,
  updateTaskStatus
} from '../models/task.model.js';
import { ROLE_HIERARCHY } from '../../config/roleHierarchy.js';
import { findUserById } from '../../auth/models/user.model.js';
import pool from '../../config/db.js';
import { uploadImage } from "../../utils/uploadImage.js";

// Create task with hierarchy check
export const createTaskController = async (req, res) => {
  try {
    const { title, description, priority, assignedTo, dueDate, projectId } = req.body;
    const assignedBy = req.user.id;
    const assignerRole = req.user.role;

    if (!projectId) {
  return res.status(400).json({ message: 'projectId is required' });
}

    if (assignedTo === assignedBy) {
      return res.status(400).json({ message: 'Cannot assign task to yourself' });
    }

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

    if (!['High', 'Medium', 'Low'].includes(priority)) {
      return res.status(400).json({ message: 'Invalid priority level' });
    }

    const task = await createTask(title, description, priority, assignedTo, assignedBy, dueDate, projectId);
    res.status(201).json({ message: 'Task created', task });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


// Get tasks for logged-in user
export const getMyTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const projectId = parseInt(req.query.projectId);

    if (!projectId) {
      return res.status(400).json({ message: 'projectId is required' });
    }

    const tasks = await getTasksForUser(userId, projectId);

    const grouped = {
      todo: [],
      inProgress: [],
      completed: []
    };

    tasks.forEach(task => {
      if (task.status === 'To-Do') grouped.todo.push(task);
      else if (task.status === 'In-Progress') grouped.inProgress.push(task);
      else if (task.status === 'Completed') grouped.completed.push(task);
    });

    res.json({ success: true, data: grouped });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};



// Admin: get all tasks
export const getAllTasksController = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const projectId = parseInt(req.query.projectId);

    if (!projectId) {
      return res.status(400).json({ message: 'projectId is required' });
    }

    const tasks = await getAllTasks(projectId);
    res.status(200).json({ success: true, data: tasks });
  } catch (err) {
    console.error('❌ Task fetch error:', err.stack || err.message || err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update task status
export const updateTaskStatusController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { taskId, status } = req.body;

    if (!taskId || !status) {
      return res.status(400).json({ message: 'taskId and status are required' });
    }

    const updated = await updateTaskStatus(taskId, userId, status);
    res.json({ message: 'Task updated', task: updated });
  } catch (err) {
    res.status(403).json({ message: err.message });
  }
};


export const submitTaskLogController = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { taskId, log, hoursWorked, photos } = req.body;

    if (!taskId || !log || typeof hoursWorked !== 'number') {
      return res.status(400).json({ message: 'taskId, log, and hoursWorked are required' });
    }

    if (!Array.isArray(photos) || photos.length === 0) {
      return res.status(400).json({ message: 'At least one photo is required' });
    }

    for (const photo of photos) {
      if (
        typeof photo.imageUrl !== 'string' ||
        typeof photo.latitude !== 'number' ||
        typeof photo.longitude !== 'number' ||
        typeof photo.capturedAt !== 'string'
      ) {
        return res.status(400).json({ message: 'Invalid photo metadata' });
      }
    }

    const { rows: taskRows } = await pool.query(
      `SELECT assigned_to, project_id FROM tasks WHERE id = $1`,
      [taskId]
    );

    if (!taskRows.length) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { assigned_to, project_id } = taskRows[0];

    if (assigned_to !== userId) {
      return res.status(403).json({ message: 'You are not allowed to submit logs for this task' });
    }

    const { rows } = await pool.query(
      `INSERT INTO task_logs (task_id, user_id, log, hours_worked, photos, project_id)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6)
       RETURNING *`,
      [taskId, userId, log, hoursWorked, JSON.stringify(photos), project_id]
    );

    res.status(200).json({
      message: 'Log submitted',
      entry: rows[0]
    });

  } catch (err) {
    console.error('❌ Log submission error:', err.stack || err.message || err);
    res.status(500).json({ message: 'Internal server error' });
  }
};


export const uploadImageController = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: 'Image file is required' });
    }

    const imageUrl = await uploadImage({
      buffer: file.buffer,
      filename: file.originalname,
      mimetype: file.mimetype
    });

    res.status(200).json({ imageUrl });
  } catch (err) {
    console.error('❌ Image upload error:', err.stack || err.message || err);
    res.status(500).json({ message: 'Internal server error' });
  }
};



export const getTodoTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT * FROM tasks WHERE assigned_to = $1 AND status = 'To-Do' ORDER BY priority DESC, created_at DESC`,
      [userId]
    );
    res.json({ success: true, tasks: result.rows });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getInProgressTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT * FROM tasks WHERE assigned_to = $1 AND status = 'In-Progress' ORDER BY priority DESC, created_at DESC`,
      [userId]
    );
    res.json({ success: true, tasks: result.rows });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getCompletedTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT * FROM tasks WHERE assigned_to = $1 AND status = 'Completed' ORDER BY completed_at DESC NULLS LAST`,
      [userId]
    );
    res.json({ success: true, tasks: result.rows });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
export const getAllTodoTasks = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.*, u.name AS assigned_to_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.status = 'To-Do'
      ORDER BY t.priority DESC, t.created_at DESC
    `);
    res.json({ success: true, tasks: result.rows });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
export const getAllInProgressTasks = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.*, u.name AS assigned_to_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.status = 'In-Progress'
      ORDER BY t.priority DESC, t.created_at DESC
    `);
    res.json({ success: true, tasks: result.rows });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
export const getAllCompletedTasks = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.*, u.name AS assigned_to_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.status = 'Completed'
      ORDER BY t.completed_at DESC NULLS LAST
    `);
    res.json({ success: true, tasks: result.rows });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
import { deleteTaskService } from '../services/task.service.js';

export const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    await deleteTaskService(taskId);
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getTaskLogsController = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    const projectId = parseInt(req.query.projectId);

    if (!projectId) {
      return res.status(400).json({ message: 'projectId is required' });
    }

    const baseQuery = `
      SELECT 
        l.id, l.log AS daily_log, l.created_at, l.hours_worked, l.photos,
        l.project_id, p.project_name,
        t.title, t.status, t.priority,
        u1.name AS assigned_to_name,
        u2.name AS assigned_by_name
      FROM task_logs l
      JOIN tasks t ON l.task_id = t.id
      JOIN projects p ON l.project_id = p.id
      LEFT JOIN users u1 ON t.assigned_to = u1.id
      LEFT JOIN users u2 ON t.assigned_by = u2.id
    `;

    const condition = (role === 'admin' || role === 'general manager')
      ? 'WHERE l.project_id = $1'
      : 'WHERE l.project_id = $1 AND (t.assigned_by = $2 OR t.assigned_to = $2)';

    const order = 'ORDER BY l.created_at DESC';

    const query = [baseQuery, condition, order].join('\n');
    const values = (role === 'admin' || role === 'general manager') ? [projectId] : [projectId, userId];

    const { rows } = await pool.query(query, values);

    const logs = rows.map(row => ({
      id: row.id,
      dailyLog: row.daily_log,
      createdAt: row.created_at,
      hoursWorked: row.hours_worked,
      projectId: row.project_id,
      projectName: row.project_name,
      title: row.title,
      status: row.status,
      priority: row.priority,
      assignedToName: row.assigned_to_name,
      assignedByName: row.assigned_by_name,
      photos: row.photos || []
    }));

    res.json({ success: true, logs });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
