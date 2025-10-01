 --DROP TABLE IF EXISTS payroll;

CREATE TABLE payroll (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),

  -- Salary Components
  basic_salary NUMERIC NOT NULL,
  hra NUMERIC DEFAULT 0,
  da NUMERIC DEFAULT 0,
  other_allowance NUMERIC DEFAULT 0,

  -- Earnings (Bonus + Overtime)
  bonus_amount NUMERIC DEFAULT 0,
  overtime_hours NUMERIC DEFAULT 0,
  overtime_rate NUMERIC DEFAULT 0,
  overtime_amount NUMERIC GENERATED ALWAYS AS (overtime_hours * overtime_rate) STORED,

  -- Deductions
  pf NUMERIC DEFAULT 0,
  esi NUMERIC DEFAULT 0,
  tds NUMERIC DEFAULT 0,
  professional_tax NUMERIC DEFAULT 0,
  other_deductions NUMERIC DEFAULT 0,
  increment_salary NUMERIC DEFAULT 0,
  total_working_days NUMERIC DEFAULT 0,
  employee_present_days NUMERIC DEFAULT 0,
  attendance_deduction NUMERIC DEFAULT 0,

  -- Salary Calculation
  gross_salary NUMERIC GENERATED ALWAYS AS (
    basic_salary + hra + da + other_allowance + bonus_amount + (overtime_hours * overtime_rate)
  ) STORED,

  total_deductions NUMERIC GENERATED ALWAYS AS (
    pf + esi + tds + professional_tax + other_deductions
  ) STORED,

  net_salary NUMERIC GENERATED ALWAYS AS (
    (basic_salary + hra + da + other_allowance + bonus_amount + (overtime_hours * overtime_rate))
    - (pf + esi + tds + professional_tax + other_deductions)
  ) STORED,

  -- Payroll Period
  payroll_month DATE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

create index idx_payroll_employee_month on payroll(user_id, payroll_month);

