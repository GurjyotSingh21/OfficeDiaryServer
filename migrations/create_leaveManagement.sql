-- import pool from '../src/config/db.js';

-- export const up = async () => {
--   await pool.query(`
--     CREATE TABLE IF NOT EXISTS leave_management (
--       id SERIAL PRIMARY KEY,
--       user_id INT REFERENCES users(id) ON DELETE CASCADE,
--       user_name VARCHAR(100) NOT NULL,
--       email_id VARCHAR(150) NOT NULL,
--       role VARCHAR(50) NOT NULL,
--       leave_type VARCHAR(50) NOT NULL,
--       start_date DATE NOT NULL,
--       end_date DATE NOT NULL,
--       reason TEXT,
--       status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
--       document_path TEXT,
--       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
--     );
--   `);

--   console.log("leave_management table created successfully");
-- };



CREATE TABLE leave_management (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  user_name VARCHAR(100) NOT NULL,
  email_id VARCHAR(150) NOT NULL,
  role VARCHAR(50) NOT NULL,
  leave_type VARCHAR(50) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK ( status IN ('pending', 'approved', 'rejected')),
  document_path TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);