--DROP TABLE IF EXISTS employee_salaries;

CREATE TABLE employee_salaries (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  base_salary NUMERIC(10, 2) NOT NULL CHECK (base_salary >= 0),
  expected_hours INTEGER NOT NULL CHECK (expected_hours > 0),
  actual_hours NUMERIC(6, 2) NOT NULL DEFAULT 0 CHECK (actual_hours >= 0),
  missing_hours NUMERIC(6, 2) NOT NULL DEFAULT 0 CHECK (missing_hours >= 0),
  deduction_rate NUMERIC(5, 2) NOT NULL DEFAULT 1.00 CHECK (deduction_rate >= 0),
  deduction_amount NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (deduction_amount >= 0),
  final_salary NUMERIC(10, 2) NOT NULL CHECK (final_salary >= 0),
  period_month VARCHAR(7) NOT NULL, -- Format: YYYY-MM-DD
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_salary_employee_period ON employee_salaries(user_id, period_month);

