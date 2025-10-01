import cron from 'node-cron';
import { autoCheckOutExpiredSessions } from '../attendance/controllers/attendance.controller.js';

cron.schedule('*/15 * * * *', async () => {
  console.log('⏰ Running auto-checkout job...');
  await autoCheckOutExpiredSessions();
});
