-- import pool from '../src/config/db.js';

-- export const up = async () => {
--   try {
--     -- // Table creation
--     await pool.query(`
--       CREATE TABLE IF NOT EXISTS settings (
--         id SERIAL PRIMARY KEY,
--         key TEXT UNIQUE NOT NULL,
--         value TEXT NOT NULL
--       );
--     `);

--     -- // Initial seed data
--     await pool.query(`
--       INSERT INTO settings (key, value)
--       VALUES ('task_assignment_mode', 'all_employees')
--       ON CONFLICT (key) DO NOTHING;
--     `);

--     console.log("settings table created and seed data inserted successfully");
--   } catch (err) {
--     console.error("Migration error for settings table:", err);
--   }
-- };


CREATE TABLE settings (
  id SERIAL PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL
);

INSERT INTO settings (key, value) VALUES ('task_assignment_mode', 'all_employees');
