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
    const { role } = req.params;
    const leaves = await fetchedAllLeaves(role);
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
    const { status } = req.body;

    const leave = await leave_management.findById(id);
    if (!leave) {
      return res.status(404).json({ error: "Leave record not found" });
    }

    const applicant = await User.findById(leave.user_id);
    if (!applicant) {
      return res.status(404).json({ error: "Leave applicant not found" });
    }

    const applicantRole = applicant.role;

    const roleHierarchy = {
      employee: 1,
      team_lead: 2,
      manager: 3,
      hr: 4,
      admin: 5,
    };

    // Check if approver is higher than applicant
    if (roleHierarchy[approverRole] <= roleHierarchy[applicantRole]) {
      return res
        .status(403)
        .json({ error: "You are not authorized to update this leave status" });
    }

    //Update leave status
    const updatedLeave = await changeLeaveStatus(id, { status }, { new: true });

    res
      .status(200)
      .json({ message: "Leave status updated successfully", updatedLeave });
  } catch (error) {
    console.error("Error updating leave status:", error);
    res.status(500).json({ error: error.message });
  }
};

//Delete Leave (Only applied user or admin)
export const deleteLeaveController = async (req, res) => {
  try {
    const loggedInUserId = req.user.id;
    const role = req.user.role; // 'user' or 'admin'

    const leave = await getLeaveByUserId(loggedInUserId); // You need to implement this

    if (!leave) {
      return res
        .status(404)
        .json({ error: "No leave record found for this user" });
    }

    if (leave.status !== "approved") {
      const deletedLeave = await removeLeave(leave.id);
      return res
        .status(200)
        .json({ message: "Leave deleted successfully", deletedLeave });
    }

    //If leave is approved, only admin can delete
    if (leave.status === "approved") {
      if (role === "admin") {
        const deletedLeave = await removeLeave(leave.id);
        return res
          .status(200)
          .json({ message: "Approved leave deleted by admin", deletedLeave });
      } else {
        return res
          .status(403)
          .json({ error: "Only admin can delete approved leave" });
      }
    }
  } catch (error) {
    console.error("Error deleting leave:", error);
    res.status(500).json({ error: error.message });
  }
};
