import cron from 'node-cron';
import moment from 'moment-timezone';
import { autoCheckOutExpiredSessions } from '../attendance/controllers/attendance.controller.js';

cron.schedule('*/5 * * * *', async () => {
  const istTime = moment().tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss');
  console.log(`⏰ [${istTime}] Running auto-checkout job...`);

  try {
    await autoCheckOutExpiredSessions();
    console.log(`✅ [${istTime}] Auto-checkout completed`);
  } catch (err) {
    console.error(`❌ [${istTime}] Auto-checkout failed:`, err.message);
  }
});
