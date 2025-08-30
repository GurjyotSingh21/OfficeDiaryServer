CREATE TABLE settings (
  id SERIAL PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL
);

INSERT INTO settings (key, value) VALUES ('task_assignment_mode', 'all_employees');
