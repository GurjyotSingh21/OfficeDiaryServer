import express from "express";
import cors from "cors";
import "./config/db.js"; // init DB connection
import authRoutes from "./auth/routes/auth.routes.js";
//import testRoutes from './auth/routes/test.routes.js';
import adminRoutes from './auth/routes/admin.routes.js';
import profileRoutes from './settings/routes/profile.routes.js';
import employeeRoutes from './admin/routes/employee.routes.js';
import attendanceStatusRoutes from './settings/routes/attendanceStatus.routes.js';
import breakRoutes from './breaks/routes/break.routes.js';

const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerFile = require('swagger-output.json'); // adjust path if needed
const app = express();
//app.use('/api/test', testRoutes);
//app.use('/api', testRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerFile));
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use('/api/profile', profileRoutes);
app.use('/api/admin/employees', employeeRoutes);
app.use('/api/settings', attendanceStatusRoutes);
app.use('/api/breaks', breakRoutes);

// Health check
app.get("/health", (_req, res) => res.json({ status: "OK" }));
import pool from './config/db.js'; // make sure this import exists

app.get('/db-health', async (req, res) => {
  try {
    const result = await pool.query("SELECT 'DB OK' AS status");
    res.json(result.rows[0]);
  } catch (err) {
    console.error('DB error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Routes
app.use("/api/auth", authRoutes);
app.use('/api/admin', adminRoutes);
export default app;
