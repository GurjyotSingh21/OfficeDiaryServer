import express from "express";
import compression from "compression";
import cors from "cors";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import { createRequire } from "module";
import { setMaxListeners } from "events";
import http from "http";
import { Server } from "socket.io";
import "./config/db.js";
import "./jobs/autoCheckoutScheduler.js";

// Meeting feature: Socket handlers
import { setupSignaling } from "./online_meeting/signaling/signaling.gateway.js";
import { setupChat } from "./online_meeting/chat/chat.gateway.js";
import { setupMediasoup } from "./online_meeting/media/mediasoup.config.js";

// Routes
import authRoutes from "./auth/routes/auth.routes.js";
import adminRoutes from "./auth/routes/admin.routes.js";
import profileRoutes from "./settings/routes/profile.routes.js";
import employeeRoutes from "./admin/routes/employee.routes.js";
import attendanceStatusRoutes from "./settings/routes/attendanceStatus.routes.js";
import breakRoutes from "./breaks/routes/break.routes.js";
import leaveRoutes from "./leave/routes/leave.route.js";
import attendanceRoutes from "./attendance/routes/attendance.routes.js";
import taskRoutes from "./tasks/routes/task.routes.js";
import settingsRoutes from "./settings/routes/settings.routes.js";
import userRoutes from "./users/routes/user.routes.js";
import generalSettingsRoutes from "./settings/routes/generalsettings.route.js";
import payrollRecordsRoutes from "./payroll/routes/payrollRecords.routes.js";
import deductionsalary from "./payroll/routes/payroll.routes.js";
import meetingRoutes from "./online_meeting/routes/meeting.routes.js";

dotenv.config();
const app = express();
const OMS_PORT = process.env.OMS_PORT || 5000;
const swaggerDocument = YAML.load('./swagger.yaml');
const swaggerFile = createRequire(import.meta.url)("../swagger-output.json");

setMaxListeners(20);

// Middleware
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerFile));
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin/employees", employeeRoutes);
app.use("/api/settings", attendanceStatusRoutes);
app.use("/api/settings", generalSettingsRoutes);
app.use("/api/breaks", breakRoutes);
app.use("/api/payroll", payrollRecordsRoutes);
app.use("/api/deduction", deductionsalary);
app.use("/api/leaves", leaveRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/users", userRoutes);
app.use("/api/meetings", meetingRoutes);

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "OK" });
});

// Fallback
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Create HTTP server and attach Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5500", "http://127.0.0.1:5500"],
    methods: ["GET", "POST"]
  }
});

// Setup Mediasoup SFU
setupMediasoup(io);

// Setup signaling and chat
setupSignaling(io);
setupChat(io);

// Socket.IO connection logs
io.on("connection", (socket) => {
  socket.emit("PING", "Socket.IO is working");
  console.log("Socket.IO connected:", socket.id);
});

// Start server
server.listen(OMS_PORT, () => {
  console.log(`🚀 Server running on http://localhost:${OMS_PORT}`);
});
