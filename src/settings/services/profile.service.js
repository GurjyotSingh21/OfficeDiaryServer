import pool from '../../config/db.js';
import db from '../../config/db.js';

export const getUsernameById = async (id) => {
  try {
    const { rows } = await db.query(
      'SELECT name, role FROM users WHERE id = $1 LIMIT 1',
      [id]
    );
    return rows[0] || null; // returns { name, role } or null
  } catch (err) {
    console.error('DB error in getUsernameById:', err.message);
    throw err;
  }
};


// 🔍 Get full user profile by ID
export const getUserById = async (userId) => {
  const result = await pool.query(`
    SELECT 
      name,
      email,
      phonenumber AS "phoneNumber",
      phoneverified AS "phoneVerified",
      currentaddress AS "currentAddress",
      permanentaddress AS "permanentAddress",
      milestonepic AS "milestonePic",
      profilecompleted AS "profileCompleted",
      profilepic AS "profilepic",          
      photoidurl AS "photoidurl",
      date_of_birth AS "dateOfBirth",
      created_at AS "dateOfJoining",
      employee_id AS "employee_id"
    FROM users
    WHERE id = $1
  `, [userId]);

  return result.rows[0];
};



// ✏️ Update user profile with controlled fields
export const updateUserProfile = async (userId, updates) => {
  const fieldMap = {
    phoneNumber: 'phonenumber',
    phoneVerified: 'phoneverified',
    currentAddress: 'currentaddress',
    permanentAddress: 'permanentaddress',
    milestonePic: 'milestonepic',
    profileCompleted: 'profilecompleted',
    profilepic: 'profilepic',
    photoidurl: 'photoidurl',
    dateOfBirth: 'date_of_birth',
    employeeId: 'employee_id'
  };

  const fields = Object.keys(updates).filter(field => fieldMap[field]);

  // ✅ Allow dateOfBirth only during profile completion
  if (fields.includes('dateOfBirth')) {
    const isCompletingProfile = updates.profileCompleted === true;
    if (!isCompletingProfile) {
      const { rows } = await pool.query(
        `SELECT profilecompleted FROM users WHERE id = $1`,
        [userId]
      );
      if (rows[0]?.profilecompleted) {
        fields.splice(fields.indexOf('dateOfBirth'), 1); // ❌ block only if not completing profile
      }
    }
  }

  const values = fields.map(field => updates[field]);

  if (fields.length === 0) return getUserById(userId);

  const setClause = fields
    .map((field, i) => `${fieldMap[field]} = $${i + 1}`)
    .join(', ');

  const query = `UPDATE users SET ${setClause} WHERE id = $${fields.length + 1} RETURNING *`;

  const result = await pool.query(query, [...values, userId]);
  return result.rows[0];
};

