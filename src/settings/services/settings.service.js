import { getSetting, updateSetting } from '../models/settings.model.js';

export const getTaskAssignmentMode = async () => await getSetting('task_assignment_mode');
export const updateTaskAssignmentMode = async (value) => await updateSetting('task_assignment_mode', value);
