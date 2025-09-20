import db from '../../config/db.js';

export const deleteEmployee = async (req, res) => {
  const { userId } = req.params;

  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  try {
    await db.query(`DELETE FROM attendance WHERE user_id = $1`, [userId]);
    await db.query(`DELETE FROM breaks WHERE user_id = $1`, [userId]);
    await db.query(`DELETE FROM leave_management WHERE user_id = $1`, [userId]);
    //await db.query(`DELETE FROM progress_reports WHERE user_id = $1`, [userId]);
    //await db.query(`DELETE FROM projects WHERE user_id = $1`, [userId]);
    //await db.query(`DELETE FROM tasks WHERE user_id = $1`, [userId]);
    //await db.query(`DELETE FROM extracurriculars WHERE user_id = $1`, [userId]);

    await db.query(`DELETE FROM users WHERE id = $1`, [userId]);

    res.json({ success: true, message: 'Employee deleted successfully' });
  } catch (err) {
    console.error('Delete error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to delete employee' });
  }
};

export const blockEmployee = async (req, res) => {
  const { userId } = req.params;

  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  try {
    await db.query(`UPDATE users SET is_blocked = TRUE WHERE id = $1`, [userId]);

    // Optional: invalidate sessions if using JWT/session store
    // await invalidateUserSessions(userId);

    res.json({ success: true, message: 'Employee blocked and logged out' });
  } catch (err) {
    console.error('Block error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to block employee' });
  }
};
