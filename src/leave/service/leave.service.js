import {
  createLeave,
  getLeaveById,
  getAllLeaves,
  updateLeaveStatus,
  deleteLeave,
} from "../model/leave.model.js";
import { uploadImage } from "../../utils/uploadImage.js";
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
    const leave = await getLeaveById(user_id);
    if (!leave) {
      throw new Error("Leave request not found");
    }

    return leave;
  } catch (error) {
    console.log("Error in fetchedLeaveById service:", error);
    throw error;
  }
};

// Fetch All Leaves (Only Admin)
export const fetchedAllLeaves = async () => {
  try {

    const leaves = await getAllLeaves();
    return leaves;
  } catch (error) {
    console.log("Error in fetchedAllLeaves service:", error);
    throw new Error("Error in Fetch all leaves by admin.");
  }
};

// Update Leave Status (Admin/Manager/HR/Team Lead)
export const changeLeaveStatus = async (id, status) => {
  try {
    if (!id || !status) {
      throw new Error("Leave ID, status are required");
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

export const removeLeave = async (id) => {
  try {
    if (!id) {
      throw new Error("User ID and role are required");
    }
    const deleted = await deleteLeave(id);
    if (!deleted) {
      throw new Error("Leave not found or already deleted");
    }
    // No need to access result.rows[0] after deletion
    return { message: "Leave deleted successfully" };
  } catch (error) {
    console.error("Error in removeLeaveByUser service:", error.message);
    throw error;
  }
};
