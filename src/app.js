import express from "express";
import cors from "cors";
import "./config/db.js"; 
import authRoutes from "./auth/routes/auth.routes.js";
import adminRoutes from "./auth/routes/admin.routes.js";
import leaveRoutes from "./leave/routes/leave.route.js";
import attendanceRoutes from "./attendance/routes/attendance.routes.js";
import taskRoutes from "./tasks/routes/task.routes.js";
import settingsRoutes from "./settings/routes/settings.routes.js";
import userRoutes from "./users/routes/user.routes.js";
import testRoutes from './auth/routes/test.routes.js';
import progressReportRoutes from './prgress_report/routes/progress_report.route.js';

const app = express();

//Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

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
app.use('/api/test', testRoutes);
app.use("/api/progress-reports", progressReportRoutes); 

//Default Fallback
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

export default app;




// import express from "express";
// import cors from "cors";
// import "./config/db.js";
// import authRoutes from "./auth/routes/auth.routes.js";
// //import testRoutes from './auth/routes/test.routes.js';
// import adminRoutes from './auth/routes/admin.routes.js';
// import leaveRoutes from './leave/routes/leave.route.js';

// const app = express();
// //app.use('/api/test', testRoutes);
// //app.use('/api', testRoutes);
// app.use(cors());
// app.use(express.json());
// app.use(express.static("public"));

// // Health check
// app.get("/health", (_req, res) => res.json({ status: "OK" }));

// // Routes
// app.use("/api/auth", authRoutes);
// app.use('/api/admin', adminRoutes);
// app.use('/api/leaves', leaveRoutes);

// export default app;
