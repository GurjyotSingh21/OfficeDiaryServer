// src/routes.js
import express from "express";
import meetingRoutes from "./meetings/meeting.route.js";
import authRoutes from "./auth/auth.controller.js";
import userRoutes from "./users/user.controller.js";

const router = express.Router();

router.use("/meetings", meetingRoutes);
router.use("/auth", authRoutes);
router.use("/users", userRoutes);

export default router;
