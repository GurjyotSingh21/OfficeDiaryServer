-- Progress Reports
DROP TABLE IF EXISTS progress_reports CASCADE;

CREATE TABLE progress_reports (
    id SERIAL PRIMARY KEY,  
    user_id INT NOT NULL,  
    report_date DATE NOT NULL,
    total_hours_worked FLOAT DEFAULT 0,
    tasks_completed INT DEFAULT 0,
    projects_worked_on INT DEFAULT 0,
    extra_curricular_count INT DEFAULT 0,
    leaves_taken INT DEFAULT 0,
    cross_department_tasks INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    -- Ensure one report per user per date
    UNIQUE(user_id, report_date),

    -- Foreign Key linking user_id to users table
    CONSTRAINT fk_progress_reports_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);


-- ALTER TABLE progress_reports
-- ADD COLUMN leaves_taken INT DEFAULT 0;


-- -- CreateTable
-- CREATE TABLE "public"."ReportMetric" (
--     "id" TEXT NOT NULL,
--     "reportId" TEXT NOT NULL,
--     "metricType" TEXT NOT NULL,
--     "value" DOUBLE PRECISION NOT NULL,
--     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

--     CONSTRAINT "ReportMetric_pkey" PRIMARY KEY ("id")
-- );

-- -- AddForeignKey
-- ALTER TABLE "public"."ReportMetric" ADD CONSTRAINT "ReportMetric_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "public"."ProgressReport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
