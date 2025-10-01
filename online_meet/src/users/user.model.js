// src/users/user.model.js
import db from "../config/db.js";

export async function findUserByUsername(username) {
  const result = await db.query(
    "SELECT id, username FROM users WHERE username = $1",
    [username]
  );
  return result.rows[0];
}

export async function findParticipantsByMeeting(meetingId) {
  const result = await db.query(
    `SELECT u.id, u.username
     FROM meeting_participants mp
     JOIN users u ON mp.user_id = u.id
     WHERE mp.meeting_id = $1`,
    [meetingId]
  );
  return result.rows;
}
