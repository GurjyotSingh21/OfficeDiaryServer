DROP TABLE IF EXISTS projects CASCADE;

CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  project_name TEXT NOT NULL,
  description TEXT,
  document_path TEXT,
  start_date DATE DEFAULT CURRENT_DATE,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  duration INTEGER,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  priority TEXT CHECK (priority IN ('Low', 'Medium', 'High')),
  category TEXT CHECK (category IN ('Internal', 'Client', 'Research')),
  team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active','Completed','On Hold','Cancelled')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
