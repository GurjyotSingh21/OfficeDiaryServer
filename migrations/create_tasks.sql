DROP TABLE IF EXISTS tasks CASCADE;

-- CREATE TABLE tasks (
--   id SERIAL PRIMARY KEY,
--   title TEXT NOT NULL,
--   description TEXT,
--   assigned_to INTEGER REFERENCES users(id) ON DELETE CASCADE,
--   assigned_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
--   user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
--   project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
--   department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
--   status TEXT NOT NULL DEFAULT 'In Progress',
--   completed_at TIMESTAMP,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to INTEGER REFERENCES users(id) ON DELETE CASCADE,
  assigned_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'In Progress',
  hours_spent NUMERIC DEFAULT 0,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
