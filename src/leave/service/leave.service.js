import {
  createLeave,
  getLeaveById,
  getAllLeaves,
  updateLeaveStatus,
  deleteLeave,
} from "../model/leave.model.js";
import {uploadImage} from '../../utils/uploadImage.js'
import pool from "../../config/db.js";

 

export const applyLeave = async (
  user_id,
  user_name,
  email_id,
  role,
  leave_type,
  start_date,
  end_date,
  reason,
  documentInfo
) => {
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
    throw new Error("Missing required fields");
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(start_date) || !dateRegex.test(end_date)) {
    throw new Error("Invalid date format. Use YYYY-MM-DD");
  }

  if (new Date(start_date) > new Date(end_date)) {
    throw new Error("Start date cannot be after end date");
  }
  let document_path = null;
  if (documentInfo?.buffer) {
    document_path = await uploadImage({
      buffer: documentInfo.buffer,
      filename: documentInfo.name,
      mimetype: documentInfo.mimetype,
    });
  }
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
    if (!user_id || !role) {
      throw new Error("User ID and role are required");
    }

    // Step 1: Fetch the leave entry for the user
    const { rows } = await pool.query(
      "SELECT id, user_id FROM leave_management WHERE user_id = $1 LIMIT 1",
      [user_id]
    );
    const leave = rows[0];

    if (!leave) {
      throw new Error("No leave request found for this user");
    }

    // Step 2: Authorization check
    if (
      role.toLowerCase() !== "admin" &&
      Number(leave.user_id) !== Number(user_id)
    ) {
      throw new Error("You are not authorized to delete this leave request");
    }

    // Step 3: Delete using leave ID
    const { rows: deletedRows } = await pool.query(
      "DELETE FROM leave_management WHERE id = $1 RETURNING *",
      [leave.id]
    );

    return deletedRows[0];
  } catch (error) {
    console.error("Error in removeLeaveByUser service:", error.message);
    throw error;
  }
};

