import db from '../../config/db.js';

export const startBreak = async (req, res) => {
  const userId = req.user.id;

  try {
    const activeBreak = await db.query(`
      SELECT 1 FROM breaks
      WHERE user_id = $1
        AND break_end IS NULL
        AND (break_start AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE
    `, [userId]);

    if (activeBreak.rowCount > 0) {
      return res.status(400).json({ success: false, message: 'Break already in progress' });
    }

    const totalBreak = await db.query(`
      SELECT COALESCE(SUM(EXTRACT(EPOCH FROM break_end - break_start)), 0) AS total_seconds
      FROM breaks
      WHERE user_id = $1
        AND break_end IS NOT NULL
        AND (break_start AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE
    `, [userId]);

    const usedSeconds = totalBreak.rows[0].total_seconds;
    if (usedSeconds >= 3600) {
      return res.status(400).json({ success: false, message: 'Break limit reached for today' });
    }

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
      WHERE user_id = $1
        AND break_end IS NULL
        AND (break_start AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE
      RETURNING break_start, break_end
    `, [userId]);

    if (result.rowCount === 0) {
      return res.status(400).json({ success: false, message: 'No active break to end' });
    }

    const { break_start, break_end } = result.rows[0];
    const durationMs = new Date(break_end) - new Date(break_start);
    const durationMinutes = Math.floor(durationMs / 60000);

    if (durationMinutes > 60) {
      return res.status(400).json({
        success: false,
        message: `Break too long (${durationMinutes} min). Max allowed is 60 min.`
      });
    }

    res.json({
      success: true,
      message: 'Break ended',
      durationMinutes
    });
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
      WHERE user_id = $1
        AND break_end IS NOT NULL
        AND (break_start AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE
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

export const getAllBreakUsageToday = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        u.id,
        u.name,
        u.role,
        u.profilepic,
        ROUND(SUM(EXTRACT(EPOCH FROM (b.break_end - b.break_start)) / 60), 2) AS totalBreakMinutes
      FROM users u
      JOIN breaks b ON u.id = b.user_id
      WHERE (b.break_start AT TIME ZONE 'Asia/Kolkata')::date = CURRENT_DATE
        AND b.break_end IS NOT NULL
        AND u.role != 'admin'
      GROUP BY u.id, u.name, u.role
      HAVING SUM(EXTRACT(EPOCH FROM (b.break_end - b.break_start)) / 60) > 0;
    `);

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Break usage fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Error fetching break usage' });
  }
};
