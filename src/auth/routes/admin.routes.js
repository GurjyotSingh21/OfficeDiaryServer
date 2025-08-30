import express from 'express';
import bcrypt from 'bcrypt';
import { createUser } from '../models/user.model.js';
import { allowRoles, requireAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();

function generateRandomPassword(length = 10) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$!';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

router.post('/create-user', requireAuth, allowRoles(['admin']), async (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).json({ message: 'Email is required' });

  const rawPassword = generateRandomPassword();
  const hashedPassword = await bcrypt.hash(rawPassword, 10);

  try {
    const user = await createUser('New Employee', email, hashedPassword, 'employee');
    res.status(201).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        must_reset_password: user.must_reset_password,
      },
      generated_password: rawPassword,
    });
  } catch (err) {
    console.error('Error creating user:', err);
    res.status(500).json({ message: 'Failed to create user' });
  }
});

export default router;
