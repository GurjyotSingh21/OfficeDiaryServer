import {
  createTask,
  getTasksForUser,
  getAllTasks,
  updateTaskStatus,
  submitTaskLog
} from '../models/task.model.js';
import { ROLE_HIERARCHY } from '../../config/roleHierarchy.js';
import { findUserById } from '../../auth/models/user.model.js';
import pool from '../../config/db.js';
import { uploadImage } from "../../utils/uploadImage.js";

// Create task with hierarchy check
export const createTaskController = async (req, res) => {
  try {
    const { title, description, priority, assignedTo, dueDate } = req.body;
    const assignedBy = req.user.id;
    const assignerRole = req.user.role;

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

    const task = await createTask(title, description, priority, assignedTo, assignedBy, dueDate);
    res.status(201).json({ message: 'Task created', task });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


// Get tasks for logged-in user
export const getMyTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const tasks = await getTasksForUser(userId);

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

    const tasks = await getAllTasks();
    res.json({ success: true, data: tasks });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Update task status
export const updateTaskStatusController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { taskId, status } = req.body;
    const updated = await updateTaskStatus(taskId, userId, status);
    res.json({ message: 'Task updated', task: updated });
  } catch (err) {
    res.status(403).json({ message: err.message });
  }
};

// Submit daily log
export const submitTaskLogController = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { taskId, log, photos } = req.body;

    if (!taskId || !log) {
      return res.status(400).json({ message: 'taskId and log are required' });
    }

    const { rows: taskRows } = await pool.query(
      `SELECT assigned_to FROM tasks WHERE id = $1`,
      [taskId]
    );

    if (!taskRows.length) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (taskRows[0].assigned_to !== userId) {
      return res.status(403).json({ message: 'You are not allowed to submit logs for this task' });
    }

    const updated = await submitTaskLog(taskId, userId, log);

    if (Array.isArray(photos)) {
      for (const photo of photos) {
        if (photo?.imageUrl) {
          await pool.query(
            `INSERT INTO task_log_photos (task_log_id, image_url, latitude, longitude, captured_at)
             VALUES ($1, $2, $3, $4, $5)`,
            [
              updated.id,
              photo.imageUrl,
              photo.latitude,
              photo.longitude,
              photo.capturedAt || new Date()
            ]
          );
        }
      }
    }

    res.status(200).json({ message: 'Log submitted', entry: updated });

  } catch (err) {
    console.error('❌ Log submission error:', err);
    if (err.code === 'DUPLICATE_LOG') {
      return res.status(409).json({ message: err.message });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
};


export const uploadTaskLogPhotoController = async (req, res) => {
  try {
    const { latitude, longitude, capturedAt } = req.body;
    const userId = req.user?.id;

    if (!req.file) {
      return res.status(400).json({ message: "Photo file is required" });
    }

    const imageUrl = await uploadImage({
      buffer: req.file.buffer,
      filename: req.file.originalname,
      mimetype: req.file.mimetype,
    });

    res.status(200).json({
      message: "Photo uploaded",
      photo: {
        imageUrl,
        latitude,
        longitude,
        capturedAt: capturedAt || new Date().toISOString()
      }
    });
  } catch (err) {
    console.error("❌ Photo upload error:", err);
    res.status(500).json({ message: "Internal server error" });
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

    const baseQuery = `
      SELECT 
        l.id AS log_id, l.log AS daily_log, l.created_at,
        t.title, t.status, t.priority,
        u1.name AS assigned_to_name,
        u2.name AS assigned_by_name,
        p.image_url, p.latitude, p.longitude, p.captured_at
      FROM task_logs l
      JOIN tasks t ON l.task_id = t.id
      LEFT JOIN users u1 ON t.assigned_to = u1.id
      LEFT JOIN users u2 ON t.assigned_by = u2.id
      LEFT JOIN task_log_photos p ON p.task_log_id = l.id
    `;

    const condition = (role === 'admin' || role === 'general manager')
      ? ''
      : 'WHERE t.assigned_by = $1 OR t.assigned_to = $1';

    const order = 'ORDER BY l.created_at DESC';

    const query = [baseQuery, condition, order].join('\n');
    const values = (role === 'admin' || role === 'general manager') ? [] : [userId];

    const { rows } = await pool.query(query, values);

    const logsMap = new Map();

    for (const row of rows) {
      const {
        log_id, daily_log, created_at,
        title, status, priority,
        assigned_to_name, assigned_by_name,
        image_url, latitude, longitude, captured_at
      } = row;

      if (!logsMap.has(log_id)) {
        logsMap.set(log_id, {
          id: log_id,
          daily_log,
          created_at,
          title,
          status,
          priority,
          assigned_to_name,
          assigned_by_name,
          photos: []
        });
      }

      if (image_url) {
        logsMap.get(log_id).photos.push({
          image_url,
          latitude,
          longitude,
          captured_at
        });
      }
    }

    res.json({ success: true, logs: Array.from(logsMap.values()) });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
