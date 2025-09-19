import db from '../../config/db.js';

// 🟢 Clocked In
export const getClockedInEmployees = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        u.id,
        u.name,
        u.role,
        (a.check_in AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS clockInTime,
        CASE 
          WHEN a.check_in::time > '10:05:00' THEN 'late'
          ELSE 'on_time'
        END AS status
      FROM users u
      JOIN attendance a ON u.id = a.user_id
      WHERE DATE(a.check_in) = CURRENT_DATE
        AND a.check_out IS NULL
        AND u.role != 'admin';
    `);

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Clocked-in fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Error fetching clocked-in employees' });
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
        (a.check_in AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS clockInTime,
        (a.check_out AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS clockOutTime,
        CASE 
          WHEN (a.check_out AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::time < '17:55:00' THEN 'early clockout'
          WHEN (a.check_out AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::time > '18:30:00' THEN 'late clockout'
          ELSE 'on_time'
        END AS status
      FROM users u
      JOIN attendance a ON u.id = a.user_id
      WHERE DATE(a.check_in) = CURRENT_DATE
        AND a.check_out IS NOT NULL
        AND u.role != 'admin';
    `);

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Clocked-out fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Error fetching clocked-out employees' });
  }
};




export const getNotClockedInEmployees = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT u.id, u.name, u.role
      FROM users u
      WHERE u.role != 'admin'
        AND NOT EXISTS (
          SELECT 1
          FROM attendance a
          WHERE a.user_id = u.id
            AND DATE(a.check_in) = CURRENT_DATE
        );
    `);

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Not clocked-in fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Error fetching not clocked-in employees' });
  }
};
