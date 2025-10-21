import pool from '../../config/db.js';

export const recordCheckIn = async (userId) => {
  const existing = await pool.query(
    `SELECT 1 FROM attendance
     WHERE user_id = $1
       AND (check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE`,
    [userId]
  );

  if (existing.rows.length > 0) {
    throw new Error('Already checked in today');
  }

  const result = await pool.query(
    `INSERT INTO attendance (user_id, check_in)
     VALUES ($1, NOW()) RETURNING *`,
    [userId]
  );

  return result.rows[0];
};

export const recordCheckOut = async (userId) => {
  const result = await pool.query(
    `UPDATE attendance
     SET check_out = NOW()
     WHERE user_id = $1 AND check_out IS NULL
     RETURNING *`,
    [userId]
  );

  if (result.rowCount === 0) throw new Error("No active check-in found");
  return result.rows[0];
};

export const getWorkedHours = async (userId, period) => {
  let attendanceQuery = `
    SELECT
      (check_in AT TIME ZONE 'Asia/Kolkata')::date AS day,
      MIN(check_in) AS check_in,
      MAX(check_out) AS check_out,
      SUM(EXTRACT(EPOCH FROM (check_out - check_in)) / 3600) AS hours,
      SUM(offline_time) AS offline_hours
    FROM attendance
    WHERE user_id = $1 AND check_out IS NOT NULL
  `;

  if (period === 'today') {
    attendanceQuery += ` AND (check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE`;
  } else if (period === 'yesterday') {
    attendanceQuery += ` AND (check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE - INTERVAL '1 day'`;
  } else if (period === 'week') {
    attendanceQuery += ` AND check_in >= date_trunc('week', CURRENT_DATE)`;
  } else if (period === 'month') {
    attendanceQuery += ` AND check_in >= date_trunc('month', CURRENT_DATE)`;
  }

  attendanceQuery += ` GROUP BY day ORDER BY day DESC`;

  const result = await pool.query(attendanceQuery, [userId]);
  return result.rows;
};


