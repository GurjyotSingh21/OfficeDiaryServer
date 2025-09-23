import db from '../../config/db.js';

export const getEmployeeListWithStatus = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        u.id,
        u.name,
        u.role,
        u.profilepic,
        CASE 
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


// Admin create the project and assign the employee to the project 
export const createProjectByAdmin = async (req,res)=>{
     const { project_name, description, document_path, start_date, department_id, duration, created_by, priority, category, team_id, status } = req.body;

     try{
       const result = await db.query(
        `INSERT INTO projects (project_name, description, document_path, start_date, department_id, duration, created_by, priority, category, team_id, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8,$9, $10, $11) RETURNING *`, [project_name, description, document_path, start_date, department_id, duration, created_by, priority, category, team_id, status]
       );

       res.json({
        success:true,
        message:" Project created successfully",
        project: result.rows[0]
       });

     }catch(err){
      console.error("Error creating project:", err.message);
      res.json({
        success:false,
        message: "Failed to create project"
      });
     }
}


// Admin create the team and assign the employees to the team 
export const creatTeamByAdmin = async(req, res) => {
  let {team_name, description, department_id, lead_id, team_members, status} = req.body;

  try{
    const leadResult = await db.query(`SELECT id FROM users WHERE id = $1`,[lead_id]);
    const deptResult = await db.query(`SELECT id FROM departments WHERE id = $1`,[department_id]);

    lead_id  = leadResult.rows[0]?.id;
    department_id  = deptResult.rows[0]?.id;

   if(lead_id.rowCount === 0 || department_id.rowcount === 0){
    return res.status(400).json({
      success:false,
      message: "Invalid team lead ID"
    });
   }

    team_members = JSON.stringify(team_members);

   const result = await db.query(
    `INSERT INTO teams (team_name, description, department_id, lead_id, team_members, status) VALUES ($1, $2, $3, $4, $5::JSONB, $6) RETURNING *`,[team_name, description, department_id, lead_id, team_members, status]
   )

    res.json({
      success:true,
      messaage: "Team created successfully",
      team: result.rows[0]
    });

  }catch(err){
    console.log("Error creating team:", err.message);
    res.json({
      success:false,
      message: "Failed to create team"
    });
  }
}

