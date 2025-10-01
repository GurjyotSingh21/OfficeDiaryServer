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
  const { user_id } = req.params;

  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  try {
    await db.query(`UPDATE users SET is_blocked = TRUE WHERE id = $1`, [user_id]);

    res.json({ success: true, message: 'Employee blocked and logged out' });
  } catch (err) {
    console.error('Block error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to block employee' });
  }
};


export const unBlockEmployee = async (req, res) => {
  const {user_id} = req.params;
  const  role = req.user.role;

  if(role !== 'admin'){
    return res.status(403).json({
      success: false,
      message: "You are not authorized to unblock an employee."
    })
  }

  try{
    await db.query(`UPDATE users SET is_blocked = FALSE WHERE id = $1`, [user_id]);

     res.status(201).json({
      success: true,
      message: "User has been unblocked and can now access all features of the application."
     })

  }catch(err){
    console.log("Unblocked User:", err);
    res.status(500).json({
      success:false,
      message: "Error in unblock controller."
    })
  }
}
