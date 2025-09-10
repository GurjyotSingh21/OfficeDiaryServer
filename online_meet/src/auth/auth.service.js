import  bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import * as userModel from '../users/user.model.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

// Signup
async function signup(username, password) {
  const existing = await userModel.findByUsername(username);
  if (existing) throw new Error('Username already exists');
  const hash = await bcrypt.hash(password, 10);
  const user = await userModel.createUser(username, hash);
  return user;
}

// Login
async function login(username, password) {
  const user = await userModel.findByUsername(username);
  if (!user) throw new Error('User not found');
  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new Error('Invalid password');
  // Generate JWT
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1d' });
  return { user, token };
}

export{ signup, login };