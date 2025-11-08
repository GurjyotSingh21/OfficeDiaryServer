import db from '../../config/db.js';
export const ROLE_HIERARCHY = {
  admin: 7,
  ceo: 6,
  'general manager': 5,
  'product manager': 4,
  hr: 4,
  'team leader': 3,
  developer: 2,
  'ui-ux designer': 2
};

// Role comparison utility
export const canManage = (requesterRole, targetRole) => {
  const requesterRank = ROLE_HIERARCHY[requesterRole?.toLowerCase()] ?? 0;
  const targetRank = ROLE_HIERARCHY[targetRole?.toLowerCase()] ?? 0;
  return requesterRank > targetRank;
};

export const getEmployeeListWithStatus = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        u.id,
        u.name,
        u.role,
        u.profilepic,
        u.phonenumber AS "phoneNumber",
        u.is_blocked,
        CASE 
        WHEN u.is_blocked = true THEN 'Blocked'
        WHEN a.check_in IS NOT NULL AND a.check_out IS NULL THEN 'Active'
        ELSE 'Inactive'
        END AS status

      FROM users u
      LEFT JOIN (
        SELECT DISTINCT ON (user_id) *
        FROM attendance
        ORDER BY user_id, check_in DESC
      ) a ON u.id = a.user_id
      WHERE u.role != 'admin';
    `);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (err) {
    console.error('Error fetching employee list:', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employee list'
    });
  }
};

export const getEmployeeListByTeamWithStatus = async (req, res) => {
  try {
    const { teamId } = req.query;

    if (!teamId) {
      return res.status(400).json({ message: 'teamId is required' });
    }

    const query = `
      SELECT 
        u.id,
        u.name,
        u.role,
        u.profilepic,
        u.phonenumber AS "phoneNumber",
        u.is_blocked,
        t.team_name,
        CASE 
          WHEN u.is_blocked = true THEN 'Blocked'
          WHEN a.check_in IS NOT NULL AND a.check_out IS NULL THEN 'Active'
          ELSE 'Inactive'
        END AS status
      FROM team_members tm
      JOIN users u ON tm.user_id = u.id
      LEFT JOIN (
        SELECT DISTINCT ON (user_id) *
        FROM attendance
        ORDER BY user_id, check_in DESC
      ) a ON u.id = a.user_id
      LEFT JOIN teams t ON tm.team_id = t.id
      WHERE u.role != 'admin' AND tm.team_id = $1
    `;

    const { rows } = await db.query(query, [teamId]);

    res.json({
      success: true,
      data: rows
    });
  } catch (err) {
    console.error('Error fetching employee list by team:', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employee list'
    });
  }
};




export const getTeamList = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id AS team_id, team_name FROM teams ORDER BY team_name ASC`
    );

    res.json({
      success: true,
      teams: result.rows
    });
  } catch (err) {
    console.error('Fetch team list error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch team list'
    });
  }
};

// Search employees by name or id or both

export const createTeam = async (req, res) => {
  const {
    name,
    description,
    created_by,
    team_leader_id = null
  } = req.body;

  const requesterRole = req.user.role?.toLowerCase();
  const allowedRoles = ['admin', 'ceo', 'general manager', 'product manager'];

  if (!allowedRoles.includes(requesterRole)) {
    return res.status(403).json({
      success: false,
      message: 'Insufficient role to create team'
    });
  }

  if (!name || !created_by) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: name, created_by'
    });
  }

  try {
    await db.query('BEGIN');

    const result = await db.query(
      `INSERT INTO teams (
         team_name, description, team_leader_id, created_by,
         status, created_at, updated_at
       ) VALUES (
         $1, $2, $3, $4,
         'Active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
       ) RETURNING *`,
      [name, description, team_leader_id, created_by]
    );

    const team = result.rows[0];

    // ✅ Add creator to team_members
    await db.query(
      `INSERT INTO team_members (team_id, user_id, role, status)
       VALUES ($1, $2, 'member', 'active')`,
      [team.id, created_by]
    );

    // ✅ Add team leader if provided
    if (team_leader_id) {
      await db.query(
        `INSERT INTO team_members (team_id, user_id, role, status)
         VALUES ($1, $2, 'team leader', 'active')`,
        [team.id, team_leader_id]
      );
    }

    await db.query('COMMIT');

    res.json({
      success: true,
      message: 'Team created successfully',
      team
    });
  } catch (err) {
    await db.query('ROLLBACK');
    console.error('Create team error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to create team'
    });
  }
};




export const addTeamMember = async (req, res) => {
  const { team_id } = req.params;
  const { user_id } = req.body;

  try {
    // Check if member already exists in the team
    const existing = await db.query(
      `SELECT 1 FROM team_members WHERE team_id = $1 AND user_id = $2`,
      [team_id, user_id]
    );

    if (existing.rowCount > 0) {
      return res.status(409).json({
        success: false,
        message: 'Member already exists in this team'
      });
    }

    // Fetch role from users table
    const { rows } = await db.query(
      `SELECT role FROM users WHERE id = $1`,
      [user_id]
    );

    const role = rows[0]?.role;
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'User not found or role missing'
      });
    }

    // Insert into team_members
    const result = await db.query(
      `INSERT INTO team_members (team_id, user_id, role, status, added_at)
       VALUES ($1, $2, $3, 'active', NOW())
       RETURNING *`,
      [team_id, user_id, role]
    );

    res.json({
      success: true,
      message: 'Member added successfully',
      member: result.rows[0]
    });
  } catch (err) {
    console.error('Add member error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to add member'
    });
  }
};



export const getAllTeams = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT
         t.id,
         t.team_name AS name,
         t.description,
         t.team_leader_id,
         u.name AS team_leader_name,
         u.role AS team_leader_role,
         t.created_by,
         created_by_user.name AS created_by_name,
         t.created_at,
         COALESCE(member_stats.count, 0) AS member_count
       FROM teams t
       LEFT JOIN users u ON t.team_leader_id = u.id
       LEFT JOIN users created_by_user ON t.created_by::int = created_by_user.id
       LEFT JOIN LATERAL (
         SELECT COUNT(*) FROM team_members tm WHERE tm.team_id = t.id
       ) AS member_stats ON true
       ORDER BY t.created_at DESC`
    );

    res.json({
      success: true,
      teams: result.rows
    });
  } catch (err) {
    console.error('Fetch teams error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch teams'
    });
  }
};



export const getMyTeams = async (req, res) => {
  const user_id = req.user.id;

  try {
    const result = await db.query(
      `SELECT
         t.id,
         t.team_name AS name,
         t.description,
         t.team_leader_id,
         u.name AS team_leader_name,
         t.created_by,
         t.created_at
       FROM team_members tm
       JOIN teams t ON tm.team_id = t.id
       LEFT JOIN users u ON t.team_leader_id = u.id
       WHERE tm.user_id = $1 AND tm.status = 'active'
       ORDER BY t.created_at DESC`,
      [user_id]
    );

    res.json({
      success: true,
      count: result.rowCount,
      teams: result.rows
    });
  } catch (err) {
    console.error('Fetch my teams error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your teams'
    });
  }
};



// Assign or update role
export const assignTeamRole = async (req, res) => {
  const { team_id } = req.params;
  const { user_id, role } = req.body;
  const requesterRole = req.user.role;

  if (!canManage(requesterRole, role)) {
    return res.status(403).json({ success: false, message: 'Insufficient role to assign this role' });
  }

  try {
    await db.query(
      `UPDATE team_members SET role = $1 WHERE team_id = $2 AND user_id = $3`,
      [role, team_id, user_id]
    );

    res.json({ success: true, message: 'Role updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to assign role' });
  }
};

export const deleteTeam = async (req, res) => {
  const { team_id } = req.params;
  const requesterRole = req.user.role;

  console.log('[Checkpoint 1] Received request to delete team:', team_id, 'by role:', requesterRole);

  try {
    const allowedRoles = ['admin', 'ceo', 'general manager', 'product manager'];
    if (!allowedRoles.includes(requesterRole?.toLowerCase())) {
      console.log('[Checkpoint 2] Permission denied for role:', requesterRole);
      return res.status(403).json({ success: false, message: 'Only admin, CEO, general manager, or product manager can delete teams' });
    }

    const check = await db.query(
      `SELECT 1 FROM teams WHERE id = $1`,
      [team_id]
    );
    console.log('[Checkpoint 3] Team existence check:', check.rowCount);

    if (check.rowCount === 0) {
      console.log('[Checkpoint 4] Team not found');
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    await db.query(
      `DELETE FROM teams WHERE id = $1`,
      [team_id]
    );
    console.log('[Checkpoint 5] Team deleted successfully');

    res.json({ success: true, message: 'Team deleted successfully' });
  } catch (err) {
    console.error('[Checkpoint 6] Internal server error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete team' });
  }
};



// Remove member from team
export const removeTeamMember = async (req, res) => {
  const { team_id } = req.params;
  const { user_id } = req.body;
  const requesterRole = req.user.role;

  console.log('[Checkpoint 1] Received request to remove user:', user_id, 'from team:', team_id);

  try {
    const roleResult = await db.query(
      `SELECT role FROM users WHERE id = $1`,
      [user_id]
    );
    console.log('[Checkpoint 2] Fetched target user role:', roleResult.rows);

    const targetRole = roleResult.rows[0]?.role;
    if (!targetRole) {
      console.log('[Checkpoint 3] Target user not found or role missing');
      return res.status(404).json({ success: false, message: 'User not found or role missing' });
    }

    if (!canManage(requesterRole, targetRole)) {
      console.log('[Checkpoint 4] Permission denied for role:', requesterRole, 'to manage:', targetRole);
      return res.status(403).json({ success: false, message: 'Insufficient role to remove this member' });
    }

    const check = await db.query(
      `SELECT 1 FROM team_members WHERE team_id = $1 AND user_id = $2`,
      [team_id, user_id]
    );
    console.log('[Checkpoint 5] Member existence check:', check.rowCount);

    if (check.rowCount === 0) {
      console.log('[Checkpoint 6] Member not found in team');
      return res.status(404).json({ success: false, message: 'Member not found in team' });
    }

    await db.query(
      `DELETE FROM team_members WHERE team_id = $1 AND user_id = $2`,
      [team_id, user_id]
    );
    console.log('[Checkpoint 7] Member removed successfully');

    res.json({ success: true, message: 'Member removed successfully' });
  } catch (err) {
    console.error('[Checkpoint 8] Internal server error:', err);
    res.status(500).json({ success: false, message: 'Failed to remove member' });
  }
};

export const blockTeamMember = async (req, res) => {
  const { team_id } = req.params;
  const { user_id } = req.body;
  const requesterRole = req.user.role;

  console.log('[Checkpoint 1] Received request to block user:', user_id, 'from team:', team_id);

  try {
    const roleResult = await db.query(
      `SELECT role FROM users WHERE id = $1`,
      [user_id]
    );
    console.log('[Checkpoint 2] Fetched target user role:', roleResult.rows);

    const targetRole = roleResult.rows[0]?.role;
    if (!targetRole) {
      console.log('[Checkpoint 3] Target user not found or role missing');
      return res.status(404).json({ success: false, message: 'User not found or role missing' });
    }

    if (!canManage(requesterRole, targetRole)) {
      console.log('[Checkpoint 4] Permission denied for role:', requesterRole, 'to manage:', targetRole);
      return res.status(403).json({ success: false, message: 'Insufficient role to block this member' });
    }

    const check = await db.query(
      `SELECT 1 FROM team_members WHERE team_id = $1 AND user_id = $2`,
      [team_id, user_id]
    );
    console.log('[Checkpoint 5] Member existence check:', check.rowCount);

    if (check.rowCount === 0) {
      console.log('[Checkpoint 6] Member not found in team');
      return res.status(404).json({ success: false, message: 'Member not found in team' });
    }

    await db.query(
      `UPDATE team_members SET status = 'blocked' WHERE team_id = $1 AND user_id = $2`,
      [team_id, user_id]
    );
    console.log('[Checkpoint 7] Member blocked successfully');

    res.json({ success: true, message: 'Member blocked successfully' });
  } catch (err) {
    console.error('[Checkpoint 8] Internal server error:', err);
    res.status(500).json({ success: false, message: 'Failed to block member' });
  }
};



// Get all members with name and profile
export const getTeamMembers = async (req, res) => {
  const { team_id } = req.params;

  try {
    const result = await db.query(
      `SELECT
         tm.id,
         tm.team_id,
         tm.user_id,
         tm.role,
         tm.status,
         tm.added_at,
         u.name AS user_name,
         u.profilepic AS profile_pic
       FROM team_members tm
       JOIN users u ON tm.user_id = u.id
       WHERE tm.team_id = $1
       ORDER BY tm.added_at ASC`,
      [team_id]
    );

    res.json({
      success: true,
      count: result.rowCount,
      members: result.rows
    });
  } catch (err) {
    console.error('Fetch team members error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch team members'
    });
  }
};

export const getAllProjects = async (req, res) => {
  console.log('[Checkpoint 1] Received request to fetch all projects');

  try {
    const result = await db.query(
      `SELECT
         p.id,
         p.project_name,
         p.description,
         p.start_date,
         p.created_by,
         u.name AS created_by_name,
         p.priority,
         p.category,
         p.team_id,
         t.team_name,
         p.status,
         p.created_at,
         p.updated_at
       FROM projects p
       JOIN teams t ON p.team_id = t.id
       JOIN users u ON p.created_by = u.id
       ORDER BY p.created_at DESC`
    );

    console.log('[Checkpoint 2] Projects fetched:', result.rowCount);
    res.json({ success: true, projects: result.rows });
  } catch (err) {
    console.error('[Checkpoint 3] Internal server error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch projects' });
  }
};

export const getMyProjects = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await db.query(
      `SELECT
         p.id,
         p.project_name,
         p.description,
         p.start_date,
         p.created_by,
         u.name AS created_by_name,
         p.priority,
         p.category,
         p.team_id,
         t.team_name,
         p.status,
         p.created_at,
         p.updated_at
       FROM projects p
       JOIN teams t ON p.team_id = t.id
       JOIN users u ON p.created_by = u.id
       WHERE p.team_id IN (
         SELECT team_id FROM team_members
         WHERE user_id = $1 AND status = 'active'
       )
       ORDER BY p.created_at DESC`,
      [userId]
    );

    res.json({ success: true, projects: result.rows });
  } catch (err) {
    console.error('getMyProjects error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch projects' });
  }
};



export const createProjectByAdmin = async (req, res) => {
  const {
    project_name,
    description,
    start_date = new Date(),
    created_by,
    priority,
    category,
    team_id,
    status = 'Active'
  } = req.body;

  const requesterRole = req.user.role;
  const allowedRoles = ['admin', 'ceo', 'generalManager', 'productManager'];

  if (!allowedRoles.includes(requesterRole)) {
    return res.status(403).json({ success: false, message: 'Insufficient role to create project' });
  }

  if (!project_name || !created_by || !team_id || !priority || !category) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    const result = await db.query(
      `INSERT INTO projects (
         project_name, description, start_date,
         created_by, priority, category, team_id,
         status, created_at, updated_at
       ) VALUES (
         $1, $2, $3,
         $4, $5, $6, $7,
         $8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
       ) RETURNING *`,
      [
        project_name, description, start_date,
        created_by, priority, category, team_id,
        status
      ]
    );

    res.json({ success: true, message: 'Project created successfully', project: result.rows[0] });
  } catch (err) {
    console.error('Project creation error:', err);
    res.status(500).json({ success: false, message: 'Failed to create project' });
  }
};

export const deleteProject = async (req, res) => {
  const { id } = req.params;
  const requesterRole = req.user.role;
  const allowedRoles = ['admin', 'ceo', 'generalManager', 'productManager'];

  if (!allowedRoles.includes(requesterRole)) {
    return res.status(403).json({ success: false, message: 'Insufficient role to delete project' });
  }

  try {
    const result = await db.query(`DELETE FROM projects WHERE id = $1 RETURNING *`, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    res.json({ success: true, message: 'Project deleted successfully', deletedProject: result.rows[0] });
  } catch (err) {
    console.error('Project deletion error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete project' });
  }
};

