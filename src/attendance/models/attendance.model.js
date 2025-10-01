import pool from '../../config/db.js';

export const recordCheckIn = async (userId) => {
  // Check if user already checked in today
  const existing = await pool.query(
    `SELECT 1 FROM attendance WHERE user_id = $1 AND DATE(check_in) = CURRENT_DATE`,
    [userId]
  );

  if (existing.rows.length > 0) {
    throw new Error('Already checked in today');
  }

  // Proceed with check-in
  const result = await pool.query(
    `INSERT INTO attendance (user_id, check_in) VALUES ($1, NOW()) RETURNING *`,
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
  let query = `
    SELECT
      DATE(check_in) AS day,
      MIN(check_in) AS check_in,
      MAX(check_out) AS check_out,
      SUM(EXTRACT(EPOCH FROM (check_out - check_in)) / 3600) AS hours
    FROM attendance
    WHERE user_id = $1 AND check_out IS NOT NULL
  `;

  if (period === 'today') {
    query += ` AND check_in::date = CURRENT_DATE`;
  }

  if (period === 'yesterday') {
    query += ` AND check_in::date = CURRENT_DATE - INTERVAL '1 day'`;
  }

  if (period === 'week') {
    query += ` AND check_in >= date_trunc('week', CURRENT_DATE)`;
  }

  if (period === 'month') {
    query += ` AND check_in >= date_trunc('month', CURRENT_DATE)`;
  }

  query += ` GROUP BY day ORDER BY day DESC`;

  const result = await pool.query(query, [userId]);
  return result.rows;
};


