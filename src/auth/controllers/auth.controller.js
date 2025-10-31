import bcrypt from 'bcrypt';
import {
  signupService,
  loginService,
  firstLoginResetService,
  changePasswordService,
} from "../services/auth.service.js";
import  pool  from '../../config/db.js';
import { sendEmail } from '../../utils/mailer.js';
import { sendOtpViaFast2SMS } from '../../settings/services/smsService.js';

export const forgotOtpStore = new Map();

function generateRandomPassword(length = 10) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$!';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}


export const adminCreateUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({ message: 'Name, email, and role are required' });
    }

    const rawPassword = generateRandomPassword();
    const user = await signupService(name, email, rawPassword, role, true); // must_reset_password = true

    res.status(201).json({
      message: 'User created',
      user: {
        id: user.id,
        name,
        email: user.email,
        role: user.role,
        must_reset_password: user.must_reset_password
      },
      generated_password: rawPassword
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginService(email, password);

    if (result.resetRequired) {
      return res.status(403).json(result); // still using 403 for reset
    }

    res.json(result);
  } catch (err) {
    if (err.message.includes("blocked")) {
      return res.status(402).json({
        success: false,
        message: "Your account is blocked. Please contact admin."
      });
    }

    res.status(401).json({ success: false, message: err.message });
  }
};



export const firstLoginReset = async (req, res) => {
  try {
    const { email, currentPassword, newPassword } = req.body;

    console.log("🔍 Incoming reset request:", req.body); // Add this for debugging

    if (!email || !currentPassword || !newPassword) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const user = await firstLoginResetService(email, currentPassword, newPassword);
    res.json({ message: "Password updated. Please login again.", user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};



export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { oldPassword, newPassword } = req.body;
    const user = await changePasswordService(userId, oldPassword, newPassword);
    res.json({ message: "Password changed", user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const me = async (req, res) => {
  const { id, email, role, name } = req.user;
  res.json({ id, email, role, name });
};

export const resetPassword = async (req, res) => {
  const { identifier, newPassword } = req.body;
const field = /^[6-9]\d{9}$/.test(identifier) ? 'phonenumber' : 'email';

  const entry = forgotOtpStore.get(identifier);
  if (!entry?.verified) {
    return res.status(403).json({ message: 'OTP not verified' });
  }

  const { rows } = await pool.query(
    `SELECT id FROM users WHERE ${field} = $1`,
    [identifier]
  );

  if (rows.length === 0) {
    return res.status(404).json({ message: 'User not found' });
  }

  const hashed = await bcrypt.hash(newPassword, 10);
  await pool.query(
    `UPDATE users SET password = $1 WHERE ${field} = $2`,
    [hashed, identifier]
  );

  forgotOtpStore.delete(identifier);
  res.json({ message: 'Password reset successful' });
};


export const sendForgotOtp = async (req, res) => {
  const { identifier } = req.body;
  const field = /^[6-9]\d{9}$/.test(identifier) ? 'phonenumber' : 'email';

  const { rows } = await pool.query(
    `SELECT id FROM users WHERE ${field} = $1`,
    [identifier]
  );

  if (rows.length === 0) {
    return res.status(404).json({ message: 'User not found' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  forgotOtpStore.set(identifier, {
    code: otp,
    expiresAt: Date.now() + 5 * 60 * 1000
  });

  if (field === 'phonenumber') {
    const success = await sendOtpViaFast2SMS(identifier, otp);
    return res.json({
      message: success ? 'OTP sent to phone' : 'OTP generated, but SMS failed'
    });
  }

  try {
    console.log(`📤 Sending OTP to ${identifier} via SMTP...`);
    const success = await Promise.race([
      sendEmail(identifier, process.env.OMS_OTP_EMAIL_SUBJECT, `Your OTP is <strong>${otp}</strong>`),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Email timeout')), 10000))
    ]);

    if (!success) throw new Error('Email send failed');

    console.log(`✅ OTP email sent to ${identifier}`);
    res.json({ message: 'OTP sent to email' });
  } catch (err) {
    console.error(`❌ Email send failed:`, err.message);
    res.status(500).json({ message: 'OTP generated, but email failed to send' });
  }
};


export const verifyForgotOtp = async (req, res) => {
  const { identifier, otp } = req.body;
  const entry = forgotOtpStore.get(identifier);

  if (!entry) return res.status(400).json({ message: 'No OTP found' });
  if (Date.now() > entry.expiresAt) {
    forgotOtpStore.delete(identifier);
    return res.status(410).json({ message: 'OTP expired' });
  }

  console.log('🔍 Stored OTP:', entry.code, 'Received OTP:', otp);
  if (String(entry.code) !== String(otp)) {
    return res.status(401).json({ message: 'Invalid OTP' });
  }

  forgotOtpStore.set(identifier, { ...entry, verified: true });
  res.json({ message: 'OTP verified' });
};



