import express from "express"
const router = express.Router();
import userService from "./user.service.js"
import authenticateToken from "../auth/auth.middleware.js";

// Get all users
router.get("/", authenticateToken, async (req, res) => {
  const users = await userService.listUsers();
  res.json(users);
});

// Get user by ID
router.get("/:id", authenticateToken, async (req, res) => {
  const user = await userService.getUser(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

module.exports = router;
