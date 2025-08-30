import {
  recordCheckIn,
  recordCheckOut,
  getWorkedHours
} from '../models/attendance.model.js';

export const checkInService = async (userId) => await recordCheckIn(userId);
export const checkOutService = async (userId) => await recordCheckOut(userId);
export const workedHoursService = async (userId, period) => await getWorkedHours(userId, period);
