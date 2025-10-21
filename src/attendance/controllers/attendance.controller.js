import {
  checkInService,
  checkOutService,
  workedHoursService
} from '../services/attendance.service.js';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';
import pool from '../../config/db.js';
import { formatDuration } from '../../utils/time.js';

dayjs.extend(utc);
dayjs.extend(timezone);

const formatIST = (timestamp) => {
  return dayjs.utc(timestamp).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss');
};

const calculateDuration = (start, end) => {
  const diffMs = new Date(end) - new Date(start);
  return diffMs / 3600000;
};

export const autoCheckOutExpiredSessions = async () => {
  try {
    const nowIST = dayjs().tz('Asia/Kolkata');
    const thresholdIST = nowIST.subtract(9, 'hour');
    const thresholdUTC = thresholdIST.utc().toDate();

    const { rows } = await pool.query(
      `UPDATE attendance
       SET check_out = $1
       WHERE check_out IS NULL
         AND check_in <= $2
       RETURNING id, user_id, check_in, check_out`,
      [nowIST.utc().toDate(), thresholdUTC]
    );

    const converted = rows.map((row) => ({
      ...row,
      check_in: formatIST(row.check_in),
      check_out: formatIST(row.check_out),
    }));

    console.log(`✅ Auto-checked out ${rows.length} sessions`);
    console.log(converted);
  } catch (err) {
    console.error('❌ Auto-checkout job error:', err.message);
  }
};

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
    const now = new Date();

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

export const calculateOfflineTime = async (userId) => {
  const today = dayjs().tz('Asia/Kolkata').format('YYYY-MM-DD');

  const { rows } = await pool.query(
    `SELECT start_time, end_time FROM breaks
     WHERE user_id = $1 AND (start_time AT TIME ZONE 'Asia/Kolkata')::date = $2`,
    [userId, today]
  );

  let offlineMinutes = 0;

  for (const row of rows) {
    const start = dayjs(row.start_time);
    const end = row.end_time ? dayjs(row.end_time) : dayjs();
    const breakDuration = end.diff(start, 'minute');
    const extra = Math.max(0, breakDuration - 60);
    offlineMinutes += extra;
  }

  await pool.query(
    `UPDATE attendance
     SET offline_time = $1
     WHERE user_id = $2 AND (check_in AT TIME ZONE 'Asia/Kolkata')::date = $3`,
    [offlineMinutes, userId, today]
  );

  return offlineMinutes;
};

export const getMyOfflineTime = async (req, res) => {
  try {
    const userId = req.user.id;
    const { period } = req.query;

    let dateFilter = '';
    if (period === 'today') {
      dateFilter = `AND (a.check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE`;
    } else if (period === 'yesterday') {
      dateFilter = `AND (a.check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE - INTERVAL '1 day'`;
    } else if (period === 'week') {
      dateFilter = `AND a.check_in >= date_trunc('week', CURRENT_DATE)`;
    } else if (period === 'month') {
      dateFilter = `AND a.check_in >= date_trunc('month', CURRENT_DATE)`;
    }

    const { rows } = await pool.query(`
      SELECT
        u.id,
        u.name,
        u.role,
        u.profilepic,
        (a.check_in AT TIME ZONE 'Asia/Kolkata')::date AS date,
        TO_CHAR(a.check_in AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS check_in,
        TO_CHAR(a.check_out AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS check_out,
        a.check_in,
        a.check_out
      FROM attendance a
      JOIN users u ON a.user_id = u.id
      WHERE a.user_id = $1 AND a.check_out IS NOT NULL
      ${dateFilter}
      ORDER BY a.check_in DESC
    `, [userId]);

    const logs = [];

    for (const row of rows) {
      const breaks = await pool.query(`
        SELECT break_start, break_end
        FROM breaks
        WHERE user_id = $1
          AND break_start >= $2
          AND break_start <= $3
      `, [userId, row.check_in, row.check_out]);

      let offlineMinutes = 0;
      for (const b of breaks.rows) {
        const start = dayjs(b.break_start);
        const end = b.break_end ? dayjs(b.break_end) : dayjs();
        const duration = end.diff(start, 'minute');
        offlineMinutes += Math.max(0, duration - 60);
      }

      if (offlineMinutes > 0) {
        logs.push({
          id: row.id,
          name: row.name,
          role: row.role,
          profilepic: row.profilepic,
          date: row.date,
          check_in: row.check_in,
          check_out: row.check_out,
          offline_time: formatDuration(offlineMinutes)
        });
      }
    }

    res.json({ period, logs });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};





export const getAllOfflineTimeSummary = async (req, res) => {
  try {
    const { period = 'today' } = req.query;

    let dateFilter = '';
    if (period === 'today') {
      dateFilter = `AND (a.check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE`;
    } else if (period === 'yesterday') {
      dateFilter = `AND (a.check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE - INTERVAL '1 day'`;
    } else if (period === 'week') {
      dateFilter = `AND a.check_in >= date_trunc('week', CURRENT_DATE)`;
    } else if (period === 'month') {
      dateFilter = `AND a.check_in >= date_trunc('month', CURRENT_DATE)`;
    }

    const { rows } = await pool.query(`
      SELECT
        u.id,
        u.name,
        u.role,
        u.profilepic,
        (a.check_in AT TIME ZONE 'Asia/Kolkata')::date AS date,
        TO_CHAR(a.check_in AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS check_in,
        TO_CHAR(a.check_out AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS check_out,
        a.check_in,
        a.check_out
      FROM attendance a
      JOIN users u ON a.user_id = u.id
      WHERE a.check_out IS NOT NULL
      ${dateFilter}
      ORDER BY date DESC, u.name
    `);

    const logs = [];

    for (const row of rows) {
      const breaks = await pool.query(`
        SELECT break_start, break_end
        FROM breaks
        WHERE user_id = $1
          AND break_start >= $2
          AND break_start <= $3
      `, [row.id, row.check_in, row.check_out]);

      let offlineMinutes = 0;
      for (const b of breaks.rows) {
        const start = dayjs(b.break_start);
        const end = b.break_end ? dayjs(b.break_end) : dayjs();
        const duration = end.diff(start, 'minute');
        offlineMinutes += Math.max(0, duration - 60);
      }

      if (offlineMinutes > 0) {
        logs.push({
          id: row.id,
          name: row.name,
          role: row.role,
          profilepic: row.profilepic,
          date: row.date,
          check_in: row.check_in,
          check_out: row.check_out,
          offline_time: formatDuration(offlineMinutes)
        });
      }
    }

    res.json({ period, logs });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


export const startOvertime = async (req, res) => {
  try {
    const userId = req.user.id;
    const startTime = dayjs().toISOString();

    await pool.query(
      `INSERT INTO overtime_logs (user_id, start_time)
       VALUES ($1, $2)`,
      [userId, startTime]
    );

    res.json({ message: 'Overtime started', start_time: startTime });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


export const endOvertime = async (req, res) => {
  try {
    const userId = req.user.id;

    const { rows } = await pool.query(
      `SELECT id, start_time FROM overtime_logs
       WHERE user_id = $1 AND end_time IS NULL
       ORDER BY start_time DESC LIMIT 1`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'No active overtime session found' });
    }

    const { id, start_time } = rows[0];
    const endTime = dayjs().toISOString();
    const duration = dayjs(endTime).diff(dayjs(start_time), 'minute');

    await pool.query(
      `UPDATE overtime_logs
       SET end_time = $1, duration_minutes = $2
       WHERE id = $3`,
      [endTime, duration, id]
    );

    res.json({
      message: 'Overtime ended',
      duration_minutes: duration,
      end_time: dayjs(endTime).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm')
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


export const getMyOvertimeSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const { rows } = await pool.query(
      `SELECT
         u.name,
         TO_CHAR(o.start_time AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS date,
         TO_CHAR(o.start_time AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS start_time,
         TO_CHAR(o.end_time AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS end_time,
         o.duration_minutes
       FROM overtime_logs o
       JOIN users u ON o.user_id = u.id
       WHERE o.user_id = $1
       ORDER BY o.start_time DESC`,
      [userId]
    );

    const logs = rows.map(row => ({
      name: row.name,
      date: row.date,
      start_time: row.start_time,
      end_time: row.end_time,
      total_duration: formatDuration(row.duration_minutes)
    }));

    res.json({ logs });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


export const getAllOvertimeSummary = async (req, res) => {
  try {
    const { period } = req.query;

    let dateFilter = '';
    if (period === 'today') {
      dateFilter = `WHERE (o.start_time AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE`;
    } else if (period === 'yesterday') {
      dateFilter = `WHERE (o.start_time AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE - INTERVAL '1 day'`;
    } else if (period === 'week') {
      dateFilter = `WHERE o.start_time >= date_trunc('week', CURRENT_DATE)`;
    } else if (period === 'month') {
      dateFilter = `WHERE o.start_time >= date_trunc('month', CURRENT_DATE)`;
    }

    const { rows } = await pool.query(`
      SELECT
        u.id,
        u.name,
        u.role,
        u.profilepic,
        TO_CHAR(o.start_time AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD HH24:MI') AS start_time,
        TO_CHAR(o.end_time AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD HH24:MI') AS end_time,
        o.reason,
        o.work_log,
        o.duration_minutes
      FROM overtime_logs o
      JOIN users u ON o.user_id = u.id
      ${dateFilter}
      ORDER BY o.start_time DESC
    `);

    const logs = rows.map(row => ({
      id: row.id,
      name: row.name,
      role: row.role,
      profilepic: row.profilepic,
      start_time: row.start_time,
      end_time: row.end_time,
      reason: row.reason,
      work_log: row.work_log,
      duration_minutes: row.duration_minutes
    }));

    res.json({ period, logs });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getOvertimeTimer = async (req, res) => {
  try {
    const userId = req.user.id;

    const { rows } = await pool.query(
      `SELECT start_time, end_time FROM overtime_logs
       WHERE user_id = $1
       ORDER BY start_time DESC`,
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
    rows.forEach(({ start_time, end_time }) => {
      if (end_time && new Date(start_time) >= monday) {
        weeklyMs += new Date(end_time) - new Date(start_time);
      }
    });

    const format = (ms) => {
      const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
      const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
      return `${h}H:${m}M`;
    };

    if (!latest.end_time) {
      const activeMs = now - new Date(latest.start_time);
      const h = Math.floor(activeMs / 3600000);
      const m = Math.floor((activeMs % 3600000) / 60000);
      return res.json({
        running: true,
        hours: h,
        minutes: m,
        weekly: format(weeklyMs)
      });
    }

    const sessionMs = new Date(latest.end_time) - new Date(latest.start_time);
    res.json({
      running: false,
      lastSession: format(sessionMs),
      weekly: format(weeklyMs)
    });
  } catch (err) {
    console.error('Overtime timer error:', err);
    res.status(500).json({ message: 'Internal error', error: err.message });
  }
};

export const getTodayOvertimeStatus = async (req, res) => {
  const userId = req.user.id;

  const { rows } = await pool.query(
    `SELECT start_time, end_time FROM overtime_logs
     WHERE user_id = $1 AND (start_time AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE
     ORDER BY start_time DESC LIMIT 1`,
    [userId]
  );

  const started = !!rows[0];
  const ended = started && !!rows[0].end_time;

  res.json({ started, ended });
};

export const getOvertimeInEmployees = async (req, res) => {
  try {
    const today = dayjs().tz('Asia/Kolkata').format('YYYY-MM-DD');

    const { rows } = await pool.query(`
      SELECT
        u.id,
        u.name,
        u.role,
        u.profilepic,
        TO_CHAR(o.start_time AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS start_time
      FROM overtime_logs o
      JOIN users u ON o.user_id = u.id
      WHERE o.end_time IS NULL
        AND (o.start_time AT TIME ZONE 'Asia/Kolkata')::date = $1
      ORDER BY o.start_time DESC
    `, [today]);

    res.json({ date: today, overtimeIn: rows });
  } catch (err) {
    res.status(500).json({ message: 'Internal error', error: err.message });
  }
};

export const getOvertimeOutEmployees = async (req, res) => {
  try {
    const today = dayjs().tz('Asia/Kolkata').format('YYYY-MM-DD');

    const { rows } = await pool.query(`
      SELECT
        u.id,
        u.name,
        u.role,
        u.profilepic,
        TO_CHAR(o.start_time AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS start_time,
        TO_CHAR(o.end_time AT TIME ZONE 'Asia/Kolkata', 'HH24:MI') AS end_time,
        o.duration_minutes
      FROM overtime_logs o
      JOIN users u ON o.user_id = u.id
      WHERE o.end_time IS NOT NULL
        AND (o.start_time AT TIME ZONE 'Asia/Kolkata')::date = $1
      ORDER BY o.end_time DESC
    `, [today]);

    res.json({ date: today, overtimeOut: rows });
  } catch (err) {
    res.status(500).json({ message: 'Internal error', error: err.message });
  }
};


export const getTodayStatus = async (req, res) => {
  const userId = req.user.id;

  const { rows } = await pool.query(
    `SELECT check_in, check_out FROM attendance
     WHERE user_id = $1 AND (check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE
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
      SELECT check_in, check_out, offline_time
      FROM attendance
      WHERE user_id = $1 AND check_out IS NOT NULL
    `;

    if (period === 'today') {
      query += ` AND (check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE`;
    } else if (period === 'yesterday') {
      query += ` AND (check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE - INTERVAL '1 day'`;
    } else if (period === 'week') {
      query += ` AND check_in >= date_trunc('week', CURRENT_DATE)`;
    } else if (period === 'month') {
      query += ` AND check_in >= date_trunc('month', CURRENT_DATE)`;
    }

    const result = await pool.query(query, [userId]);

    const totalHours = result.rows.reduce((sum, row) => {
      const duration = calculateDuration(row.check_in, row.check_out) - (row.offline_time || 0);
      return sum + Math.max(0, duration);
    }, 0);

    res.json({ name: userName, period, hours: totalHours.toFixed(2) });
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
        SUM(EXTRACT(EPOCH FROM (a.check_out - a.check_in)) / 3600) AS worked_hours,
        SUM(COALESCE(a.offline_time, 0)) / 60 AS offline_hours
      FROM attendance a
      JOIN users u ON a.user_id = u.id
      WHERE a.check_out IS NOT NULL
    `;

    if (period === 'today') {
      query += ` AND (a.check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE`;
    } else if (period === 'yesterday') {
      query += ` AND (a.check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE - INTERVAL '1 day'`;
    } else if (period === 'week') {
      query += ` AND a.check_in >= date_trunc('week', CURRENT_DATE)`;
    } else if (period === 'month') {
      query += ` AND a.check_in >= date_trunc('month', CURRENT_DATE)`;
    }

    query += ` GROUP BY u.id, u.name ORDER BY u.name`;

    const result = await pool.query(query);

    res.json({
      period,
      summary: result.rows.map(row => ({
        name: row.name,
        user_id: row.user_id,
        worked_hours: parseFloat(row.worked_hours).toFixed(2),
        offline_hours: parseFloat(row.offline_hours).toFixed(2),
        total_hours: (parseFloat(row.worked_hours) + parseFloat(row.offline_hours)).toFixed(2)
      }))
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


export const getWorkedHours = async (req, res) => {
  try {
    const userId = req.user.id;
    const { period } = req.query;
    const summary = await workedHoursService(userId, period);

    const formattedSummary = summary.map(entry => {
      const checkIn = formatIST(entry.check_in);
      const checkOut = formatIST(entry.check_out);
      const worked = calculateDuration(entry.check_in, entry.check_out);
      const offline = parseFloat(entry.offline_hours || 0);
      return {
        day: entry.day,
        check_in: checkIn,
        check_out: checkOut,
        worked_hours: worked.toFixed(2),
        offline_hours: offline.toFixed(2),
        total_hours: (worked + offline).toFixed(2)
      };
    });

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
      `SELECT created_at FROM users WHERE id = $1`,
      [userId]
    );
    const startDate = userRows[0]?.created_at;
    if (!startDate) return res.status(404).json({ message: 'User not found' });

    const { rows: attendanceRows } = await pool.query(
      `SELECT 
         check_in,
         check_out,
         ROUND(EXTRACT(EPOCH FROM (check_out - check_in)) / 3600, 2) AS total_hours
       FROM attendance
       WHERE user_id = $1 AND check_out IS NOT NULL`,
      [userId]
    );

    const attendanceMap = {};
    attendanceRows.forEach(row => {
      const istCheckIn = dayjs.utc(row.check_in).tz('Asia/Kolkata');
      const istCheckOut = dayjs.utc(row.check_out).tz('Asia/Kolkata');
      const dateStr = istCheckIn.format('YYYY-MM-DD');

      attendanceMap[dateStr] = {
        checkin: istCheckIn.format('HH:mm'),
        checkout: istCheckOut.format('HH:mm'),
        totalHours: row.total_hours
          ? `${Math.floor(row.total_hours)}:${String(Math.round((row.total_hours % 1) * 60)).padStart(2, '0')} hrs`
          : '0:00 hrs'
      };
    });

    const todayIST = dayjs().tz('Asia/Kolkata');
    const todayStr = todayIST.format('YYYY-MM-DD');

    const summary = [];
    for (
      let d = dayjs(startDate).tz('Asia/Kolkata');
      d.isBefore(todayIST, 'day');
      d = d.add(1, 'day')
    ) {
      const dateStr = d.format('YYYY-MM-DD');
      if (dateStr === todayStr) continue;

      const record = attendanceMap[dateStr] || {
        checkin: '00:00',
        checkout: '00:00',
        totalHours: '0:00 hrs'
      };
      summary.push({ date: dateStr, ...record });
    }

    if (attendanceMap[todayStr]) {
      summary.push({ date: todayStr, ...attendanceMap[todayStr] });
    }

    res.json({ records: summary.reverse() });
  } catch (err) {
    console.error('Attendance summary error:', err);
    res.status(500).json({ message: 'Internal error', error: err.message });
  }
};