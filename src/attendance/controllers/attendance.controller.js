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
  return dayjs.utc(timestamp).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss');
};
const calculateDuration = (checkIn, checkOut) => {
  const end = checkOut || new Date();
  return (end - checkIn) / 3600000; // hours
};
import pool from '../../config/db.js';

export const getMyHours = async (req, res) => {
  try {
    const userId = req.user.id;
    const userName = req.user.name;
    const { period } = req.query;

    let query = `
      SELECT check_in, check_out
      FROM attendance
      WHERE user_id = $1 AND check_out IS NOT NULL
    `;

    if (period === 'today') query += ` AND DATE(check_in) = CURRENT_DATE`;
    if (period === 'week') query += ` AND check_in >= CURRENT_DATE - INTERVAL '7 days'`;
    if (period === 'month') query += ` AND check_in >= DATE_TRUNC('month', CURRENT_DATE)`;

    const result = await pool.query(query, [userId]);

    const totalHours = result.rows.reduce((sum, row) => {
      const start = new Date(row.check_in);
      const end = new Date(row.check_out);
      return sum + (end - start) / 3600000;
    }, 0);

    res.json({
      name: userName,
      period,
      hours: totalHours.toFixed(2)
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
export const getAdminHoursSummary = async (req, res) => {
  try {
    const { period } = req.query;

    let query = `
      SELECT
        u.id AS user_id,
        u.name,
        SUM(EXTRACT(EPOCH FROM (a.check_out - a.check_in)) / 3600) AS hours
      FROM attendance a
      JOIN users u ON a.user_id = u.id
      WHERE a.check_out IS NOT NULL
    `;

    if (period === 'today') query += ` AND DATE(a.check_in) = CURRENT_DATE`;
    if (period === 'week') query += ` AND a.check_in >= CURRENT_DATE - INTERVAL '7 days'`;
    if (period === 'month') query += ` AND a.check_in >= DATE_TRUNC('month', CURRENT_DATE)`;

    query += ` GROUP BY u.id, u.name ORDER BY u.name`;

    const result = await pool.query(query);

    res.json({
      period,
      summary: result.rows.map(row => ({
        name: row.name,
        user_id: row.user_id,
        hours: parseFloat(row.hours).toFixed(2)
      }))
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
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
