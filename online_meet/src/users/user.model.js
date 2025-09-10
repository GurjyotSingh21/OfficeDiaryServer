import db from '../config/db.js';

// Create users table if not exists (run once at startup)
const createTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

createTable();

// Find user by username
const findByUsername = async (username) => {
  const res = await db.query('SELECT * FROM users WHERE username = $1', [username]);
  return res.rows[0];
};

// Create new user
const createUser = async (username, password) => {
  const res = await db.query(
    'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *',
    [username, password]
  );
  return res.rows[0];
};

// Get all users
const getAllUsers = async () => {
  const res = await db.query('SELECT id, username, created_at FROM users');
  return res.rows;
};

// Get user by ID
const getUserById = async (id) => {
  const res = await db.query('SELECT id, username, created_at FROM users WHERE id = $1', [id]);
  return res.rows[0];
};

export default {
  findByUsername,
  createUser,
  getAllUsers,
  getUserById,
};