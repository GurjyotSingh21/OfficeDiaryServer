import cron from 'node-cron';
import moment from 'moment-timezone';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';
import { autoCheckOutExpiredSessions } from '../attendance/controllers/attendance.controller.js';

dayjs.extend(utc);
dayjs.extend(timezone);

cron.schedule('*/5 * * * *', async () => {
  const istTime = dayjs().tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss');
  console.log(`⏰ [${istTime}] Running auto-checkout job...`);

  try {
    await autoCheckOutExpiredSessions();
    console.log(`✅ [${istTime}] Auto-checkout completed`);
  } catch (err) {
    console.error(`❌ [${istTime}] Auto-checkout failed:`, err.message);
  }
});
