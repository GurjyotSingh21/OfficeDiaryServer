import db from '../../config/db.js';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

const formatIST = (timestamp) => {
  return timestamp ? dayjs.utc(timestamp).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss') : null;
};

// 🟢 Clocked In
export const getClockedInEmployees = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        u.id,
        u.name,
        u.role,
        u.profilepic,
        a.check_in AS clockintime
      FROM users u
      JOIN attendance a ON u.id = a.user_id
      WHERE a.check_out IS NULL
        AND a.check_in::date = CURRENT_DATE
        AND u.role != 'admin';
    `);

    const getStatus = (istTime) => {
      const time = dayjs(istTime, 'YYYY-MM-DD HH:mm:ss');
      const earlyCutoff = dayjs(istTime.split(' ')[0] + ' 09:55:00', 'YYYY-MM-DD HH:mm:ss');
      const lateCutoff = dayjs(istTime.split(' ')[0] + ' 10:05:00', 'YYYY-MM-DD HH:mm:ss');

      if (time.isBefore(earlyCutoff)) return 'early_clockin';
      if (time.isAfter(lateCutoff)) return 'late';
      return 'on_time';
    };

    res.json({
      success: true,
      data: result.rows.map(row => {
        const clockInTime = formatIST(row.clockintime);
        return {
          id: row.id,
          name: row.name,
          role: row.role,
          profilepic: row.profilepic,
          clockInTime,
          status: getStatus(clockInTime)
        };
      })
    });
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
        u.profilepic,
        a.check_in AS clockintime,
        a.check_out AS clockouttime
      FROM users u
      JOIN attendance a ON u.id = a.user_id
      WHERE a.check_out IS NOT NULL
        AND a.check_in::date = CURRENT_DATE
        AND u.role != 'admin';
    `);

    const getStatus = (istTime) => {
      const time = dayjs(istTime, 'YYYY-MM-DD HH:mm:ss');
      const earlyCutoff = dayjs(istTime.split(' ')[0] + ' 17:55:00', 'YYYY-MM-DD HH:mm:ss');
      const lateCutoff = dayjs(istTime.split(' ')[0] + ' 18:30:00', 'YYYY-MM-DD HH:mm:ss');

      if (time.isBefore(earlyCutoff)) return 'early clockout';
      if (time.isAfter(lateCutoff)) return 'late clockout';
      return 'on_time';
    };

    res.json({
      success: true,
      data: result.rows.map(row => {
        const clockInTime = formatIST(row.clockintime);
        const clockOutTime = formatIST(row.clockouttime);
        return {
          id: row.id,
          name: row.name,
          role: row.role,
          profilepic: row.profilepic,
          clockInTime,
          clockOutTime,
          status: getStatus(clockOutTime)
        };
      })
    });
  } catch (err) {
    console.error('Clocked-out fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Error fetching clocked-out employees' });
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