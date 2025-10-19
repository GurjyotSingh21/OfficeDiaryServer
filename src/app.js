import express from "express";
import compression from "compression";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
import "./config/db.js"; 
import authRoutes from "./auth/routes/auth.routes.js";
//import testRoutes from './auth/routes/test.routes.js';
import adminRoutes from './auth/routes/admin.routes.js';
import profileRoutes from './settings/routes/profile.routes.js';
import employeeRoutes from './admin/routes/employee.routes.js';
import attendanceStatusRoutes from './settings/routes/attendanceStatus.routes.js';
import breakRoutes from './breaks/routes/break.routes.js';
import leaveRoutes from "./leave/routes/leave.route.js";
import attendanceRoutes from "./attendance/routes/attendance.routes.js";
import taskRoutes from "./tasks/routes/task.routes.js";
import settingsRoutes from "./settings/routes/settings.routes.js";
import userRoutes from "./users/routes/user.routes.js";
//import testRoutes from './auth/routes/test.routes.js';
//import progressReportRoutes from './prgress_report/routes/progress_report.route.js';
import generalSettingsRoutes from './settings/routes/generalsettings.route.js';
import payrollRecordsRoutes from "./payroll/routes/payrollRecords.routes.js"; 
import deductionsalary from "./payroll/routes/payroll.routes.js";


const app = express();
app.use(compression());
const swaggerFile = require("../swagger-output.json");
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerFile));
//Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use('/api/profile', profileRoutes);
app.use('/api/admin/employees', employeeRoutes);
app.use('/api/settings', attendanceStatusRoutes);
app.use('/api/breaks', breakRoutes);
app.use('/api/settings', generalSettingsRoutes);
app.use('/api/payroll', payrollRecordsRoutes);
app.use('/api/deduction', deductionsalary);


//Health check
app.get("/health", (_req, res) => {
res.status(200).json({ status: "OK" });
});

//API Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/users", userRoutes);
//app.use('/api/test', testRoutes);
//app.use("/api/progress-reports", progressReportRoutes); 

//Default Fallback
app.use((_req, res) => {
res.status(404).json({ message: "Route not found" });
});

export default app;
