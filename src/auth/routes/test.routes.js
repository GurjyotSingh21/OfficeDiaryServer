// // test.routes.js
// import { Router } from 'express';
// import pool from './config/db.js';

// const router = Router();

// router.get('/test-db', async (req, res) => {
//   try {
//     const result = await pool.query('SELECT NOW()');
//     res.json({ success: true, time: result.rows[0].now });
//   } catch (error) {
//     console.error('DB connection error:', error);
//     res.status(500).json({ success: false, error: error.message });
//   }
// });

// export default router;
import { Router } from 'express';
import { findUserByEmail, createUser } from '../models/user.model.js';

const router = Router();

// 🔍 Test DB connection with a simple query
router.get('/ping-db', async (req, res) => {
  try {
    const user = await findUserByEmail('test@example.com');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 🧪 Create a test user
router.get('/create-test-user', async (req, res) => {
  try {
    const newUser = await createUser('Test User', 'test@example.com', 'hashed_password');
    res.json({ success: true, user: newUser });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
