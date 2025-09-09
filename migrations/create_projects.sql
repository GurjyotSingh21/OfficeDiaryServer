DROP TABLE IF EXISTS projects CASCADE;

CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  start_date DATE DEFAULT CURRENT_DATE,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  end_date DATE,
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active','Completed','On Hold','Cancelled')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
