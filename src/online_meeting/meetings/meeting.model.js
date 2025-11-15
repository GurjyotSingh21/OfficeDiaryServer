import db from "../config/db.js";
import { nanoid } from "nanoid"; // install with: npm i nanoid

export async function createMeetingRecord(hostId, title) {
  const code = nanoid(6); // e.g. "a1b2c3"
  const result = await db.query(
    "INSERT INTO meetings (host_id, title, code) VALUES ($1, $2, $3) RETURNING id, title, code",
    [hostId, title, code]
  );
  return result.rows[0];
}

export async function getMeetingByCode(code) {
  const result = await db.query(
    "SELECT * FROM meetings WHERE code = $1",
    [code]
  );
  return result.rows[0];
}

export async function addParticipant(meetingId, userId) {
  const result = await db.query(
    "INSERT INTO meeting_participants (meeting_id, user_id, joined_at) VALUES ($1, $2, NOW()) RETURNING *",
    [meetingId, userId]
  );
  return result.rows[0];
}

export async function getMeetingById(meetingId) {
  const result = await db.query(
    "SELECT * FROM meetings WHERE id = $1",
    [meetingId]
  );
  return result.rows[0];
}
