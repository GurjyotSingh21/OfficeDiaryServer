// src/auth/auth.controller.js
import express from "express";
import { login, signup } from "./auth.service.js";

const router = express.Router();

// Signup route
router.post("/signup", async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const token = await signup(username, password);
    res.status(201).json({ success: true, token });
  } catch (err) {
    next(err);
  }
});

// Login route
router.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const token = await login(username, password);
    res.json({ success: true, token });
  } catch (err) {
    next(err);
  }
});

export default router;
