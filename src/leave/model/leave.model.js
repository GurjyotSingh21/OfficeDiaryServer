import pool from "../../config/db.js";

export const query = (text, params) => pool.query(text, params);

export const createLeave = async (
  user_id,
  user_name,
  email_id,
  role,
  leave_type,
  start_date,
  end_date,
  reason,
  status = "pending",
  document_path
) => {
  const result = await pool.query(
    `INSERT INTO leave_management (user_id, user_name, email_id, role, leave_type,start_date, end_date, reason, status,document_path) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
    [
      user_id,
      user_name,
      email_id,
      role,
      leave_type,
      start_date,
      end_date,
      reason,
      status,
      document_path,
    ]
  );
  return result.rows[0];
};

export const getLeaveById = async (user_id) => {
  const result = await pool.query(
    `SELECT * FROM leave_management WHERE user_id = $1 ORDER BY created_at DESC`,
    [user_id]
  );

  return result.rows;
};

export const getAllLeaves = async () => {
  const result = await pool.query(`
    SELECT lm.*, u.profilepic
    FROM leave_management lm
    JOIN users u ON lm.user_id = u.id
  `);
  return result.rows;
};

export const updateLeaveStatus = async (status, id) => {
  const result = await pool.query(
    `UPDATE leave_management SET status = $1 WHERE id = $2 RETURNING *`,
    [status, id]
  );
  return result.rows[0];
};

export const deleteLeave = async (id) => {
  const result = await pool.query(
    `DELETE FROM leave_management WHERE id = $1`,
    [id]
  );
  console.log("DeleteLeave → ID:", id, "RowCount:", result.rowCount);
  return result.rowCount > 0;
};
