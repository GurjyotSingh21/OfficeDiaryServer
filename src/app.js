import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerFile from "../swagger-output.json" assert { type: "json" };

import "./config/db.js"; // DB init
import pool from "./config/db.js"; // DB pool

import authRoutes from "./auth/routes/auth.routes.js";
import adminRoutes from "./auth/routes/admin.routes.js";
import profileRoutes from "./settings/routes/profile.routes.js";
import employeeRoutes from "./admin/routes/employee.routes.js";
import attendanceStatusRoutes from "./settings/routes/attendanceStatus.routes.js";
import breakRoutes from "./breaks/routes/break.routes.js";

const app = express();

// Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerFile));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Routes
app.use("/api/profile", profileRoutes);
app.use("/api/admin/employees", employeeRoutes);
app.use("/api/settings", attendanceStatusRoutes);
app.use("/api/breaks", breakRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// Health check
app.get("/health", (_req, res) => res.json({ status: "OK" }));

app.get("/db-health", async (req, res) => {
  try {
    const result = await pool.query("SELECT 'DB OK' AS status");
    res.json(result.rows[0]);
  } catch (err) {
    console.error("DB error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

export default app;
