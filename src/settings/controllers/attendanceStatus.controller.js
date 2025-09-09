import db from '../../config/db.js';

// 🟢 Clocked In
export const getClockedInEmployees = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        u.id,
        u.name,
        u.role,
        u."profilePic"
      FROM users u
      JOIN attendance a ON u.id = a.user_id
      WHERE DATE(a.check_in) = CURRENT_DATE
        AND a.check_out IS NULL
        AND u.role != 'admin';
    `);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (err) {
    console.error('Clocked-in fetch error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching clocked-in employees'
    });
  }
};

// 🔴 Clocked Out
export const getClockedOutEmployees = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        u.id,
        u.name,
        u.role,
        u."profilePic"
      FROM users u
      WHERE u.role != 'admin'
        AND NOT EXISTS (
          SELECT 1
          FROM attendance a
          WHERE a.user_id = u.id
            AND DATE(a.check_in) = CURRENT_DATE
        );
    `);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (err) {
    console.error('Clocked-out fetch error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching clocked-out employees'
    });
  }
};
