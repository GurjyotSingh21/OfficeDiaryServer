import express from "express";
import cors from "cors";
import "./config/db.js"; // init DB connection
import authRoutes from "./auth/routes/auth.routes.js";
//import testRoutes from './auth/routes/test.routes.js';
import adminRoutes from './auth/routes/admin.routes.js';

const app = express();
//app.use('/api/test', testRoutes);
//app.use('/api', testRoutes);
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Health check
app.get("/health", (_req, res) => res.json({ status: "OK" }));

// Routes
app.use("/api/auth", authRoutes);
app.use('/api/admin', adminRoutes);
export default app;
