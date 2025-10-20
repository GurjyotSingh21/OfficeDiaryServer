import db from '../../config/db.js';
import { esClient } from '../../utils/elasticsearch.js';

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


// Search employees by name or id or both

export const searchEmployees = async (req, res) => {
  const { name, id } = req.query;

  try {
    const query = {
      bool: {
        must: [],
      }
    };

    if (name) {
      query.bool.must.push({
        match: { name }
      });
    }

    if (id) {
      query.bool.must.push({
        match: { id }
      });
    }

    const result = await esClient.search({
      index: 'users',
      query
    });

    res.json({
      success: true,
      message: 'Employee search successful.',
      count: result.hits.total.value,
      result: result.hits.hits.map(hit => hit._source)
    });
  } catch (err) {
    console.error('Elasticsearch error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to search employees'
    });
  }
};

export const addTeamMember = async (req, res) => {
  const { team_id } = req.params;
  const { user_id, role } = req.body;

  try {
    const result = await db.query(
      `INSERT INTO team_members (team_id, user_id, role) VALUES ($1, $2, $3) RETURNING *`,
      [team_id, user_id, role]
    );

    res.json({ success: true, message: 'Member added successfully', member: result.rows[0] });
  } catch (err) {
    console.error('Add member error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to add member' });
  }
};

// Assign or update role
export const assignTeamRole = async (req, res) => {
  const { team_id } = req.params;
  const { user_id, role } = req.body;

  try {
    await db.query(
      `UPDATE team_members SET role = $1 WHERE team_id = $2 AND user_id = $3`,
      [role, team_id, user_id]
    );

    res.json({ success: true, message: 'Role updated successfully' });
  } catch (err) {
    console.error('Assign role error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to assign role' });
  }
};

// Remove member from team
export const removeTeamMember = async (req, res) => {
  const { team_id } = req.params;
  const { user_id } = req.body;

  try {
    await db.query(
      `DELETE FROM team_members WHERE team_id = $1 AND user_id = $2`,
      [team_id, user_id]
    );

    res.json({ success: true, message: 'Member removed successfully' });
  } catch (err) {
    console.error('Remove member error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to remove member' });
  }
};

// Block member in team
export const blockTeamMember = async (req, res) => {
  const { team_id } = req.params;
  const { user_id } = req.body;

  try {
    await db.query(
      `UPDATE team_members SET status = 'blocked' WHERE team_id = $1 AND user_id = $2`,
      [team_id, user_id]
    );

    res.json({ success: true, message: 'Member blocked successfully' });
  } catch (err) {
    console.error('Block member error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to block member' });
  }
};

// Get all members with name and profile
export const getTeamMembers = async (req, res) => {
  const { team_id } = req.params;

  try {
    const result = await db.query(
      `SELECT tm.*, u.name, u.profile_pic
       FROM team_members tm
       JOIN users u ON tm.user_id = u.id
       WHERE tm.team_id = $1`,
      [team_id]
    );

    res.json({ success: true, members: result.rows });
  } catch (err) {
    console.error('Fetch members error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch team members' });
  }
};