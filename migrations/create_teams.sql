
DROP TABLE IF EXISTS teams CASCADE;

CREATE TABLE teams (
  id SERIAL PRIMARY KEY,
  team_name TEXT NOT NULL,
  description TEXT,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  lead_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  team_members JSONB,
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Disbanded')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);