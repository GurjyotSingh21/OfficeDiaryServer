import { applyLeave, fetchedLeaveById, fetchedAllLeaves, changeLeaveStatus, removeLeave } from '../service/leave.service.js';


export const applyForLeave = async (req, res) => {
  try {
    const {
      user_id,
      user_name,
      email_id,
      role,
      leave_type,
      start_date,
      end_date,
      reason
    } = req.body;

    const documentInfo = req.file
      ? {
          buffer: req.file.buffer,
          name: req.file.originalname,
          mimetype: req.file.mimetype
        }
      : null;

    const leave = await applyLeave(
      user_id,
      user_name,
      email_id,
      role,
      leave_type,
      start_date,
      end_date,
      reason,
      documentInfo
    );

    res.status(201).json({ message: 'Leave applied successfully', leave });
  } catch (error) {
    console.error('Error applying for leave:', error);
    res.status(500).json({ error: error.message });
  }
};


// Get Leave By Id (Only the user who applied)
export const getLeaveByIdController = async (req, res) => {
  try { 
    const  { user_id }  = req.params;
    const  {email}  = req.query;
    const leave = await fetchedLeaveById(user_id, email);
    res.status(200).json({ leave });
  } catch (error) {
    console.error('Error fetching leave by ID:', error);
    res.status(500).json({ error: error.message });
  }
};


// Get All Leaves (Only Admin)
export const getAllLeavesController = async (req, res) => {
  try {
    const { role } = req.body; 
    const leaves = await fetchedAllLeaves(role);
    res.status(200).json({ leaves });
  }
  catch (error) {
    console.error('Error fetching all leaves:', error);
    res.status(500).json({ error: error.message });
  }

};



// Update Leave Status (Admin/Manager/HR/Team Lead)
export const updateLeaveStatusController = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, role } = req.body;
    const updatedLeave = await changeLeaveStatus(id, status, role);
    res.status(200).json({ message: 'Leave status updated successfully', updatedLeave });
  } catch (error) {
    console.error('Error updating leave status:', error);
    res.status(500).json({ error: error.message });
  }
};

// Delete Leave (Only applied user or admin)  
export const deleteLeaveController = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { role } = req.body;
    
    const deletedLeave = await removeLeave( user_id, role);
    if (deletedLeave === 0) {
    return res.status(404).json({ error: 'No leave records found for this user' });
  }
    res.status(200).json({ message: 'Leave deleted successfully', deletedLeave });
  } catch (error) {
    console.error('Error deleting leave:', error);
    res.status(500).json({ error: error.message });
  }
};