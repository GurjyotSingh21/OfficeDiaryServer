import pool from '../../config/db.js';

// 🔍 Get full user profile by ID
export const getUserById = async (userId) => {
  const result = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
  return result.rows[0];
};

// ✏️ Update user profile with controlled fields
export const updateUserProfile = async (userId, updates) => {
  const allowedFields = [
    'phoneNumber',
    'phoneVerified',
    'currentAddress',
    'permanentAddress',
    // 'photoidurl',
    // 'profilepic',
    'milestonePic',
    'profileCompleted'
  ];

  const fields = Object.keys(updates).filter(field => allowedFields.includes(field));
  const values = fields.map(field => updates[field]);

  if (fields.length === 0) return getUserById(userId);

  const setClause = fields.map((field, i) => `${field} = $${i + 1}`).join(', ');
  const query = `UPDATE users SET ${setClause} WHERE id = $${fields.length + 1} RETURNING *`;

  const result = await pool.query(query, [...values, userId]);
  return result.rows[0];
};
