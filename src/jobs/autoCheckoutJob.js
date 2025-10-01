import { autoCheckOutExpiredSessions } from '../attendance/controllers/attendance.controller.js';

export const runAutoCheckout = async () => {
  await autoCheckOutExpiredSessions();
};
