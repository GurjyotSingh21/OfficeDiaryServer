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
  const start = dayjs.utc(checkIn);
  const end = dayjs.utc(checkOut || new Date());
  return end.diff(start, 'hour', true); // fractional hours
};
import pool from '../../config/db.js';

const toIST = (utcString) => {
  const utcDate = new Date(utcString);
  return new Date(utcDate.getTime() + 19800000).toISOString(); // +5.5 hrs
};

export const autoCheckOutExpiredSessions = async () => {
  try {
    const now = new Date(); // UTC

    const { rows } = await pool.query(
      `UPDATE attendance
       SET check_out = $1
       WHERE check_out IS NULL
         AND $1 - check_in >= interval '9 hours'
       RETURNING id, user_id, check_in, check_out`,
      [now]
    );

    const converted = rows.map((row) => ({
      ...row,
      check_in: toIST(row.check_in),
      check_out: toIST(row.check_out),
    }));

    console.log(`✅ Auto-checked out ${rows.length} sessions`);
    console.log(converted); // Optional: log IST times

    // If you're returning this via API:
    // res.json({ message: 'Auto-checkout complete', entries: converted });

  } catch (err) {
    console.error('Auto-checkout job error:', err.message);
  }
};




export const getTodayStatus = async (req, res) => {
  const userId = req.user.id;

  const { rows } = await pool.query(
    `SELECT check_in, check_out FROM attendance
     WHERE user_id = $1 AND DATE(check_in) = CURRENT_DATE
     ORDER BY id DESC LIMIT 1`,
    [userId]
  );

  const clockedIn = !!rows[0];
  const clockedOut = clockedIn && !!rows[0].check_out;

  res.json({ clockedIn, clockedOut });
};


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

    if (period === 'today') {
      query += ` AND DATE(check_in) = CURRENT_DATE`;
    }

    if (period === 'yesterday') {
      query += ` AND DATE(check_in) = CURRENT_DATE - INTERVAL '1 day'`;
    }

    if (period === 'week') {
      query += ` AND check_in >= date_trunc('week', CURRENT_DATE)`;
    }

    if (period === 'month') {
      query += ` AND check_in >= date_trunc('month', CURRENT_DATE)`;
    }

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

    if (period === 'today') {
      query += ` AND DATE(a.check_in) = CURRENT_DATE`;
    }

    if (period === 'yesterday') {
      query += ` AND DATE(a.check_in) = CURRENT_DATE - INTERVAL '1 day'`;
    }

    if (period === 'week') {
      query += ` AND a.check_in >= date_trunc('week', CURRENT_DATE)`;
    }

    if (period === 'month') {
      query += ` AND a.check_in >= date_trunc('month', CURRENT_DATE)`;
    }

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
// ✅ Check-in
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

// ✅ Check-out
export const checkOut = async (req, res) => {
  try {
    const userId = req.user.id;

    const { rows } = await pool.query(
      `SELECT id FROM attendance
       WHERE user_id = $1 AND check_out IS NULL
       ORDER BY id DESC LIMIT 1`,
      [userId]
    );

    if (!rows.length) {
      return res.status(400).json({ message: 'No active session found' });
    }

    const { id } = rows[0];
    const now = new Date(); // UTC

    const { rows: updated } = await pool.query(
      `UPDATE attendance SET check_out = $1 WHERE id = $2 RETURNING *`,
      [now, id]
    );

    const record = updated[0];
    res.json({
      message: 'Checked out',
      record: {
        ...record,
        check_in: formatIST(record.check_in),
        check_out: formatIST(record.check_out),
        worked_hours: calculateDuration(record.check_in, record.check_out).toFixed(2)
      }
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ✅ Worked hours summary
export const getWorkedHours = async (req, res) => {
  try {
    const userId = req.user.id;
    const { period } = req.query;
    const summary = await workedHoursService(userId, period);

    const formattedSummary = summary.map(entry => ({
      ...entry,
      check_in: formatIST(entry.check_in),
      check_out: formatIST(entry.check_out),
      worked_hours: calculateDuration(entry.check_in, entry.check_out).toFixed(2)
    }));

    res.json({ summary: formattedSummary });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


export const getActiveSessionTimer = async (req, res) => {
  try {
    const userId = req.user.id;

    const { rows } = await pool.query(
      `SELECT check_in, check_out FROM attendance
       WHERE user_id = $1
       ORDER BY id DESC`,
      [userId]
    );

    if (!rows.length) {
      return res.json({
        running: false,
        lastSession: "00H:00M",
        weekly: "00H:00M"
      });
    }

    const latest = rows[0];
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - now.getDay() + 1);
    monday.setHours(0, 0, 0, 0);

    let weeklyMs = 0;
    rows.forEach(({ check_in, check_out }) => {
      if (check_out && new Date(check_in) >= monday) {
        weeklyMs += new Date(check_out) - new Date(check_in);
      }
    });

    const format = (ms) => {
      const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
      const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
      return `${h}H:${m}M`;
    };

    if (!latest.check_out) {
      const activeMs = now - new Date(latest.check_in);
      const h = Math.floor(activeMs / 3600000);
      const m = Math.floor((activeMs % 3600000) / 60000);
      return res.json({
        running: true,
        hours: h,
        minutes: m,
        weekly: format(weeklyMs)
      });
    }

    const sessionMs = new Date(latest.check_out) - new Date(latest.check_in);
    res.json({
      running: false,
      lastSession: format(sessionMs),
      weekly: format(weeklyMs)
    });
  } catch (err) {
    console.error('Active session timer error:', err);
    res.status(500).json({ message: 'Internal error', error: err.message });
  }
};


export const getDailyAttendanceSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const { rows: userRows } = await pool.query(
      `SELECT created_at::date AS start_date FROM users WHERE id = $1`,
      [userId]
    );
    const startDate = userRows[0]?.start_date;
    if (!startDate) return res.status(404).json({ message: 'User not found' });

    const { rows: attendanceRows } = await pool.query(
      `SELECT 
         check_in,
         check_out,
         check_in AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' AS ist_check_in,
         check_out AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' AS ist_check_out,
         ROUND(EXTRACT(EPOCH FROM (check_out - check_in)) / 3600, 2) AS total_hours
       FROM attendance
       WHERE user_id = $1 AND check_out IS NOT NULL`,
      [userId]
    );

    const attendanceMap = {};
    attendanceRows.forEach(row => {
      const dateStr = row.ist_check_in.toISOString().split('T')[0];
      attendanceMap[dateStr] = {
        checkin: row.ist_check_in.toTimeString().slice(0, 5),
        checkout: row.ist_check_out.toTimeString().slice(0, 5),
        totalHours: row.total_hours
          ? `${Math.floor(row.total_hours)}:${String(Math.round((row.total_hours % 1) * 60)).padStart(2, '0')} hrs`
          : '0:00 hrs'
      };
    });

    const todayIST = new Date();
    todayIST.setHours(todayIST.getHours() + 5, todayIST.getMinutes() + 30);
    const todayStr = todayIST.toISOString().split('T')[0];

    const summary = [];

    for (
      let d = new Date(startDate);
      d < todayIST;
      d.setDate(d.getDate() + 1)
    ) {
      const dateStr = d.toISOString().split('T')[0];
      if (dateStr === todayStr) continue;

      const record = attendanceMap[dateStr] || {
        checkin: '00:00',
        checkout: '00:00',
        totalHours: '0:00 hrs'
      };
      summary.push({
        date: dateStr,
        checkin: record.checkin,
        checkout: record.checkout,
        totalHours: record.totalHours
      });
    }

    if (attendanceMap[todayStr]) {
      summary.push({
        date: todayStr,
        checkin: attendanceMap[todayStr].checkin,
        checkout: attendanceMap[todayStr].checkout,
        totalHours: attendanceMap[todayStr].totalHours
      });
    }

    res.json({ records: summary.reverse() });
  } catch (err) {
    console.error('Attendance summary error:', err);
    res.status(500).json({ message: 'Internal error', error: err.message });
  }
};
