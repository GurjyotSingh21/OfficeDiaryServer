import {
  applyLeave,
  fetchedLeaveById,
  fetchedAllLeaves,
  changeLeaveStatus,
  removeLeave,
} from "../service/leave.service.js";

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
      reason,
    } = req.body;

    const documentInfo = req.file
      ? {
          buffer: req.file.buffer,
          name: req.file.originalname,
          mimetype: req.file.mimetype,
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

    res.status(201).json({ message: "Leave applied successfully", leave });
  } catch (error) {
    console.error("Error applying for leave:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get Leave By Id (Only the user who applied)
export const getLeaveByIdController = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { email } = req.query;
    const leave = await fetchedLeaveById(user_id, email);
    res.status(200).json({ leave });
  } catch (error) {
    console.error("Error fetching leave by ID:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get All Leaves (Only Admin)
export const getAllLeavesController = async (req, res) => {
  try {
    const user_role = req.user.role;
    if(user_role !== "admin"){
       res.status(403).json({
        success: false,
        message: " Your are not admin then you not authorized to see all leaves."
       })
    }
    const leaves = await fetchedAllLeaves();
    res.status(200).json({ leaves });
  } catch (error) {
    console.error("Error fetching all leaves:", error);
    res.status(500).json({ error: error.message });
  }
};



// Update Leave Status (Admin/Manager/HR/Team Lead)
export const updateLeaveStatusController = async (req, res) => {
  try {
    const { id } = req.params;
    const approverRole = req.user.role; // Logged-in user's role
    const  {status}  = req.body;

    if(approverRole !== "admin"){
      res.status(403).json({
        success:false,
        message: "You can't update the leave status."
      })
    }

    //Update leave status
    const updatedLeave = await changeLeaveStatus(id, status, { new: true });

    res.status(200).json({ message: "Leave status updated successfully", updatedLeave });
  } catch (error) {
    console.error("Error updating leave status:", error);
    res.status(500).json({ error: error.message });
  }
};

//Delete Leave (Only applied user or admin)
export const deleteLeaveController = async (req, res) => {
  try {
    const loggedInUserId = req.user.id;
    const {id} = req.params;
    const role = req.user.role; // 'user' or 'admin'

    if (role === "admin") {
        const deletedLeave = await removeLeave(id);
        return res
          .status(200)
          .json({ message: "Approved leave deleted by admin", deletedLeave });
    } else {
        return res
          .status(403)
          .json({ error: "Only admin can delete approved leave" });
      }

  } catch(error) {
    console.error("Error deleting leave:", error);
    res.status(500).json({ error: error.message });
  }
};
