-- import pool from '../src/config/db.js';

-- export const up = async () => {
--   await pool.query(`
--     CREATE TABLE IF NOT EXISTS users (
--       id SERIAL PRIMARY KEY,
--       name VARCHAR(100) NOT NULL,
--       email VARCHAR(150) UNIQUE NOT NULL,
--       password TEXT NOT NULL,
--       role VARCHAR(20) DEFAULT 'employee' CHECK (role IN ('admin', 'employee')),
--       must_reset_password BOOLEAN DEFAULT TRUE,
--       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
--     );
--   `);

--   console.log("users table created successfully");
-- };




CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role VARCHAR(20) DEFAULT 'employee' CHECK (role IN ('admin', 'employee')),
    department_id INT NULL,
    must_reset_password BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
