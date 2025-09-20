import {
  createLeave,
  getLeaveById,
  getAllLeaves,
  updateLeaveStatus,
  deleteLeave,
} from "../model/leave.model.js";
import pool from "../../config/db.js";

// Apply Leave
export const applyLeave = async (
  user_id,
  user_name,
  email_id,
  role,
  leave_type,
  start_date,
  end_date,
  reason,
  document_path
) => {
  try {
    //validate all inputs are present
    if (
      !user_id ||
      !user_name ||
      !email_id ||
      !role ||
      !leave_type ||
      !start_date ||
      !end_date ||
      !reason
    ) {
      throw new Error("Something missing in required fields");
    }
    // Validate date format (YYYY-MM-DD) and logical order
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(start_date) || !dateRegex.test(end_date)) {
      throw new Error("Invalid date format. Use YYYY-MM-DD");
    }

    // Check if start_date is before or equal to end_date
    if (new Date(start_date) > new Date(end_date)) {
      throw new Error("Start date cannot be after end date");
    }

    // Create leave with default status 'pending'
    const leave = await createLeave(
      user_id,
      user_name,
      email_id,
      role,
      leave_type,
      start_date,
      end_date,
      reason,
      "pending",
      document_path
    );
    return leave;
  } catch (error) {
    console.log("Error in applyLeave service:", error);
    throw error;
  }
};

// Fetch Leave By Id (Only the user who applied)
export const fetchedLeaveById = async (user_id, email_id) => {
  try {
    //validate all inputes sre present
    if (!user_id || !email_id) {
      throw new Error("Leave user_id and email are required");
    }

    //fetch leave by id
    const leave = await getLeaveById(user_id, email_id);
    if (!leave) {
      throw new Error("Leave request not found");
    }

    // check if the user is the one who applied for the leave
    if (Number(leave.user_id) !== Number(user_id)) {
      throw new Error("You are not authorized to view this leave request");
    }

    return leave;
  } catch (error) {
    console.log("Error in fetchedLeaveById service:", error);
    throw error;
  }
};

// Fetch All Leaves (Only Admin)
export const fetchedAllLeaves = async (role) => {
  try {
    //validate role is admin
    if (role !== "admin") {
      throw new Error("Only admin can view all leave requests");
    }

    // fetch all leaves by admin only
    const leaves = await getAllLeaves();
    return leaves;
  } catch (error) {
    console.log("Error in fetchedAllLeaves service:", error);
    throw error;
  }
};

// Update Leave Status (Admin/Manager/HR/Team Lead)
export const changeLeaveStatus = async (id, status, role) => {
  try {
    if (!id || !status || !role) {
      throw new Error("Leave ID, status and role are required");
    }

    const allowedRoles = ["admin", "manager", "team_lead", "hr"];
    if (!allowedRoles.includes(role)) {
      throw new Error("You are not authorized to update leave status");
    }

    const updatedLeave = await updateLeaveStatus(status, id);
    if (!updatedLeave) {
      throw new Error("Leave request not found or status unchanged");
    }

    return updatedLeave;
  } catch (error) {
    console.log("Error in changeLeaveStatus service:", error);
    throw error;
  }
};

// Delete Leave (Only applied user or admin)
export const removeLeave = async (user_id, role) => {
  try {
    //validate all inputs are present
    if (!user_id || !role) {
      throw new Error("Leave User ID and role are required");
    }

    const { rows } = await pool.query(
      "SELECT * FROM leave_management WHERE user_id = $1 LIMIT 1",
      [user_id]
    );
    const leave = rows[0];

    // Only the user who applied or an admin can delete the leave
    if (
      role.toString() !== "admin" &&
      Number(leave.user_id) !== Number(user_id)
    ) {
      throw new Error("You are not authorized to delete this leave request");
    }

    //only delete leave  if admin or the user who applied
    const deletedLeave = await deleteLeave(user_id);
    return deletedLeave;
  } catch (error) {
    console.log("Error in removeLeave service:", error);
    throw error;
  }
};
