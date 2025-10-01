import pool from "../../config/db.js";

export const query = (text, params) => pool.query(text, params);

export const createUser = async (name, email, password, role = 'employee', mustReset = false) => {
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role, must_reset_password)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [name, email, password, role, mustReset]
  );
  return result.rows[0];
};


export const findUserByEmail = async (email) => {
  const result = await query(
    `SELECT id, name, email, password, role, must_reset_password, created_at, is_blocked
     FROM users WHERE email = $1`,
    [email]
  );
  return result.rows[0];
};


export const findUserById = async (id) => {
  const result = await query(
    `SELECT id, name, email, password, role, must_reset_password, created_at
     FROM users WHERE id = $1`,
    [id]
  );
  return result.rows[0];
};

export const updatePassword = async (id, hashedPassword) => {
  const result = await query(
    `UPDATE users
     SET password = $1, must_reset_password = FALSE
     WHERE id = $2
     RETURNING id, email, role, must_reset_password`,
    [hashedPassword, id]
  );
  return result.rows[0];
};

export const changePassword = async (id, hashedPassword) => {
  const result = await query(
    `UPDATE users
     SET password = $1
     WHERE id = $2
     RETURNING id, email, role, must_reset_password`,
    [hashedPassword, id]
  );
  return result.rows[0];
};
