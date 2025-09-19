import {
  checkInService,
  checkOutService,
  workedHoursService
} from '../services/attendance.service.js';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

const formatIST = (timestamp) => {
  return timestamp ? dayjs.utc(timestamp).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss') : null;
};

// 🕒 POST /api/attendance/check-in
export const checkIn = async (req, res) => {
  try {
    const userId = req.user.id;
    const record = await checkInService(userId);

    res.status(201).json({
      message: 'Checked in',
      record: {
        ...record,
        check_in: formatIST(record.check_in)
      }
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// 🕔 POST /api/attendance/check-out
export const checkOut = async (req, res) => {
  try {
    const userId = req.user.id;
    const record = await checkOutService(userId);

    res.json({
      message: 'Checked out',
      record: {
        ...record,
        check_in: formatIST(record.check_in),
        check_out: formatIST(record.check_out)
      }
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// 📊 GET /api/attendance/worked-hours?period=today|week|month
export const getWorkedHours = async (req, res) => {
  try {
    const userId = req.user.id;
    const { period } = req.query;
    const summary = await workedHoursService(userId, period);

    // Optional: format timestamps inside summary if present
    const formattedSummary = summary.map(entry => ({
      ...entry,
      check_in: formatIST(entry.check_in),
      check_out: formatIST(entry.check_out)
    }));

    res.json({ summary: formattedSummary });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
