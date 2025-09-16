// src/users/user.controller.js
import express from "express";
import { getUserByUsername, getParticipants } from "./user.service.js";
import { verifyToken } from "../auth/auth.middleware.js";

const router = express.Router();

// Get user profile by username
router.get("/:username", verifyToken, async (req, res, next) => {
  try {
    const user = await getUserByUsername(req.params.username);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});

// Get participants in a meeting
router.get("/meeting/:meetingId", verifyToken, async (req, res, next) => {
  try {
    const participants = await getParticipants(req.params.meetingId);
    res.json({ success: true, data: participants });
  } catch (err) {
    next(err);
  }
});

export default router;
