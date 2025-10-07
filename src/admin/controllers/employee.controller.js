import db from '../../config/db.js';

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
  const {name, id} = req.query;
  try{
    
    let query = `SELECT * FROM users WHERE 1 = 1 `;
    let values = [];
    let index =1;

    if(name){
      query += ` AND name ILIKE $${index}`;
      values.push(`%${name}%`);
      index++;
    }

    if(id){
      query += `AND id = $${index}`;
      values.push(id);
      index++;
    }

    const result = await db.query(query,values);

    res.json({
    success:true, message: 'Employee fetch successfully.', count: result.rowCount, result: result.rows  })
  }catch(err){
    console.error('Error searching employees by name:', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to search employees by name'
    });
  }
}

