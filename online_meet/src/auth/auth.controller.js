import express from 'express';
const router = express.Router();
import * as authService from './auth.service.js';

// Signup route
router.post('/signup', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await authService.signup(username, password);
    res.status(201).json({ message: 'User created', user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login route
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const { user, token } = await authService.login(username, password);
    res.json({ user, token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;