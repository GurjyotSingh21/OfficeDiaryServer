-- import pool from '../src/config/db.js';

-- export const up = async () => {
--   await pool.query(`
--     CREATE TABLE IF NOT EXISTS tasks (
--       id SERIAL PRIMARY KEY,
--       title TEXT NOT NULL,
--       description TEXT,
--       assigned_to INTEGER REFERENCES users(id) ON DELETE CASCADE,
--       assigned_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
--       status TEXT DEFAULT 'In Progress',
--       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
--     );
--   `);

--   console.log("tasks table created successfully");
-- };



CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to INTEGER REFERENCES users(id) ON DELETE CASCADE,
  assigned_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'In Progress',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
