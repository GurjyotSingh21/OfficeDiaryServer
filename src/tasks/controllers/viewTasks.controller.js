import db from '../../config/db.js';

export const getTasksByRole = async (req, res) => {
  const userId = req.user.id;
  const userRole = req.user.role;

  try {
    let result;

    if (['CEO', 'admin'].includes(userRole)) {
      result = await db.query(`
        SELECT t.*, u.name AS assignedTo
        FROM tasks t
        JOIN users u ON t.assigned_to = u.id
      `);
    } else if (userRole === 'general manager') {
      result = await db.query(`
        SELECT t.*, u.name AS assignedTo
        FROM tasks t
        JOIN users u ON t.assigned_to = u.id
        WHERE t.project_id IN (
          SELECT id FROM projects WHERE general_manager_id = $1
        )
      `, [userId]);
    } else if (userRole === 'product manager') {
      result = await db.query(`
        SELECT t.*, u.name AS assignedTo
        FROM tasks t
        JOIN users u ON t.assigned_to = u.id
        WHERE t.project_id IN (
          SELECT id FROM projects WHERE product_manager_id = $1
        )
      `, [userId]);
    } else if (userRole === 'team leader') {
      result = await db.query(`
        SELECT t.*, u.name AS assignedTo
        FROM tasks t
        JOIN users u ON t.assigned_to = u.id
        WHERE t.project_id IN (
          SELECT id FROM projects WHERE team_leader_id = $1
        )
      `, [userId]);
    } else {
      // For developer, ui-ux, hr
      result = await db.query(`
        SELECT t.*, u.name AS assignedTo
        FROM tasks t
        JOIN users u ON t.assigned_to = u.id
        WHERE t.assigned_to = $1
      `, [userId]);
    }

    const tasks = result.rows;

    const grouped = {
      to_do: tasks.filter(t => t.status === 'to-do'),
      in_progress: tasks.filter(t => t.status === 'in-progress'),
      completed: tasks.filter(t => t.status === 'completed')
    };

    res.json({
      success: true,
      data: grouped
    });
  } catch (err) {
    console.error('Error fetching tasks:', err.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching tasks'
    });
  }
};
