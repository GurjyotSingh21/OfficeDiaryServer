-- 1) Create table
CREATE TABLE IF NOT EXISTS attendance (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  work_date DATE NOT NULL DEFAULT CURRENT_DATE,
  hours_worked NUMERIC(5,2) NOT NULL DEFAULT 8.00 CHECK (hours_worked >= 0 AND hours_worked <= 24),
  status VARCHAR(20) NOT NULL DEFAULT 'present',    -- e.g. present, absent, half_day, on_leave
  project_id BIGINT,                                 -- optional FK to projects/tasks
  task_id BIGINT,                                    -- optional FK to tasks (if time is tied to a task)
  notes TEXT,                                        -- free text / comments
  is_holiday BOOLEAN NOT NULL DEFAULT false,
  approved_by BIGINT,                                -- manager/admin who approved entry
  approved_at TIMESTAMPTZ,                           -- when approved
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2) Constraints / indexes
-- ensure a user cannot have duplicate attendance rows for the same date
ALTER TABLE attendance
  ADD CONSTRAINT attendance_user_date_unique UNIQUE (user_id, work_date);

-- foreign keys (uncomment or adjust names if you have these tables)
-- ALTER TABLE attendance ADD CONSTRAINT fk_attendance_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
-- ALTER TABLE attendance ADD CONSTRAINT fk_attendance_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;
-- ALTER TABLE attendance ADD CONSTRAINT fk_attendance_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL;
-- ALTER TABLE attendance ADD CONSTRAINT fk_attendance_approver FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL;

-- indexes to speed queries by user and date
CREATE INDEX IF NOT EXISTS idx_attendance_user_date ON attendance (user_id, work_date);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance (work_date);

-- 3) Trigger to auto-update updated_at on row changes
CREATE OR REPLACE FUNCTION attendance_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_attendance_updated_at ON attendance;

CREATE TRIGGER trg_attendance_updated_at
BEFORE UPDATE ON attendance
FOR EACH ROW
EXECUTE FUNCTION attendance_set_updated_at();
