import pool from '../../config/db.js';

export const getSetting = async (key) => {
  const result = await pool.query(`SELECT value FROM settings WHERE key = $1`, [key]);
  if (result.rowCount === 0) throw new Error("Setting not found");
  return result.rows[0].value;
};

export const updateSetting = async (key, value) => {
  const result = await pool.query(
    `UPDATE settings SET value = $2 WHERE key = $1 RETURNING *`,
    [key, value]
  );
  if (result.rowCount === 0) throw new Error("Setting not found");
  return result.rows[0];
};
