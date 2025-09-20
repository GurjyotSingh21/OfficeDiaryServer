import db from '../../config/db.js';

export const startBreak = async (req, res) => {
  const userId = req.user.id;

  try {
    // Check if break already in progress
    const activeBreak = await db.query(`
      SELECT * FROM breaks
      WHERE user_id = $1 AND break_end IS NULL AND created_at = CURRENT_DATE
    `, [userId]);

    if (activeBreak.rowCount > 0) {
      return res.status(400).json({ success: false, message: 'Break already in progress' });
    }

    // Check total break time used today
    const totalBreak = await db.query(`
      SELECT COALESCE(SUM(EXTRACT(EPOCH FROM break_end - break_start)), 0) AS total_seconds
      FROM breaks
      WHERE user_id = $1 AND break_end IS NOT NULL AND created_at = CURRENT_DATE
    `, [userId]);

    const usedSeconds = totalBreak.rows[0].total_seconds;
    if (usedSeconds >= 3600) {
      return res.status(400).json({ success: false, message: 'Break limit reached for today' });
    }

    // Start new break
    await db.query(`
      INSERT INTO breaks (user_id, break_start)
      VALUES ($1, NOW())
    `, [userId]);

    res.json({ success: true, message: 'Break started' });
  } catch (err) {
    console.error('Start break error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to start break' });
  }
};

export const endBreak = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await db.query(`
      UPDATE breaks
      SET break_end = NOW()
      WHERE user_id = $1 AND break_end IS NULL AND created_at = CURRENT_DATE
      RETURNING *
    `, [userId]);

    if (result.rowCount === 0) {
      return res.status(400).json({ success: false, message: 'No active break to end' });
    }

    res.json({ success: true, message: 'Break ended', break: result.rows[0] });
  } catch (err) {
    console.error('End break error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to end break' });
  }
};
export const getRemainingBreakTime = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await db.query(`
      SELECT COALESCE(SUM(EXTRACT(EPOCH FROM break_end - break_start)), 0) AS total_seconds
      FROM breaks
      WHERE user_id = $1 AND break_end IS NOT NULL AND created_at = CURRENT_DATE
    `, [userId]);

    const used = result.rows[0].total_seconds;
    const remaining = Math.max(3600 - used, 0);

    res.json({
      success: true,
      used: Math.floor(used),
      remaining: Math.floor(remaining)
    });
  } catch (err) {
    console.error('Break time fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch break time' });
  }
};
export const getBreakHistory = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await db.query(`
      SELECT break_start, break_end, created_at
      FROM breaks
      WHERE user_id = $1
      ORDER BY created_at DESC, break_start DESC
      LIMIT 50
    `, [userId]);

    res.json({ success: true, history: result.rows });
  } catch (err) {
    console.error('Break history error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch break history' });
  }
};
// 🧠 Admin: Break Usage > 0 Minutes
export const getAllBreakUsageToday = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        u.id,
        u.name,
        u.role,
        SUM(EXTRACT(EPOCH FROM (b.end_time - b.start_time)) / 60) AS totalBreakMinutes
      FROM users u
      JOIN breaks b ON u.id = b.user_id
      WHERE DATE(b.start_time) = CURRENT_DATE
        AND b.end_time IS NOT NULL
        AND u.role != 'admin'
      GROUP BY u.id, u.name, u.role
      HAVING SUM(EXTRACT(EPOCH FROM (b.end_time - b.start_time)) / 60) > 0;
    `);

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Break usage fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Error fetching break usage' });
  }
};


