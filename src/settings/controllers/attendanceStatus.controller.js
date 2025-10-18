import db from '../../config/db.js';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

const formatIST = (timestamp) => {
  return timestamp ? dayjs.utc(timestamp).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss') : null;
};

export const getClockedOutEmployees = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        u.id,
        u.name,
        u.role,
        u.profilepic,
        (a.check_in AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS clockintime,
        (a.check_out AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS clockouttime,
        CASE 
          WHEN (a.check_out AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::time < '17:55:00' THEN 'early clockout'
          WHEN (a.check_out AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::time > '18:30:00' THEN 'late clockout'
          ELSE 'on_time'
        END AS status
      FROM users u
      JOIN attendance a ON u.id = a.user_id
      WHERE (a.check_in AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE
        AND a.check_out IS NOT NULL
        AND u.role != 'admin';
    `);

    res.json({
      success: true,
      data: result.rows.map(row => ({
        ...row,
        clockInTime: formatIST(row.clockintime),
        clockOutTime: formatIST(row.clockouttime)
      }))
    });
  } catch (err) {
    console.error('Clocked-out fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Error fetching clocked-out employees' });
  }
};


export const getClockedInEmployees = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        u.id,
        u.name,
        u.role,
        u.profilepic,
        (a.check_in AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS clockintime,
        CASE 
          WHEN (a.check_in AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::time < '09:55:00' THEN 'early_clockin'
          WHEN (a.check_in AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::time > '10:05:00' THEN 'late'
          ELSE 'on_time'
        END AS status
      FROM users u
      JOIN attendance a ON u.id = a.user_id
      WHERE (a.check_in AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE
        AND a.check_out IS NULL
        AND u.role != 'admin';
    `);

    res.json({
      success: true,
      data: result.rows.map(row => ({
        ...row,
        clockInTime: formatIST(row.clockintime)
      }))
    });
  } catch (err) {
    console.error('Clocked-in fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Error fetching clocked-in employees' });
  }
};




// 🚫 Not Clocked In
export const getNotClockedInEmployees = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT u.id, u.name, u.role, u.profilepic
      FROM users u
      WHERE u.role != 'admin'
        AND NOT EXISTS (
          SELECT 1
          FROM attendance a
          WHERE a.user_id = u.id
            AND (a.check_in AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE
        );
    `);

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Not clocked-in fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Error fetching not clocked-in employees' });
  }
};
