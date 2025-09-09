CREATE TABLE extracurriculars (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity TEXT NOT NULL,                          -- e.g., "Hackathon", "Sports Event", "Cultural Fest"
  activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT,                                -- optional extra details
  location TEXT,                                   -- optional place of activity
  certificate_url TEXT,                            -- optional proof/certificate
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION extracurriculars_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_extracurriculars_updated_at ON extracurriculars;

CREATE TRIGGER trg_extracurriculars_updated_at
BEFORE UPDATE ON extracurriculars
FOR EACH ROW
EXECUTE FUNCTION extracurriculars_set_updated_at();
