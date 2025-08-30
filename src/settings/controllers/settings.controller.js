import { getTaskAssignmentMode, updateTaskAssignmentMode } from '../services/settings.service.js';

export const fetchAssignmentMode = async (req, res) => {
  try {
    const mode = await getTaskAssignmentMode();
    res.json({ mode });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const setAssignmentMode = async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    const { mode } = req.body;
    if (!['managers_only', 'all_employees'].includes(mode)) {
      return res.status(400).json({ message: 'Invalid mode' });
    }
    const updated = await updateTaskAssignmentMode(mode);
    res.json({ message: 'Mode updated', setting: updated });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
