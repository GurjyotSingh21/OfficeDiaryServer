// meeting.model.js
import db from "../config/db.js";

export async function createMeeting({ title, hostId }) {
  const result = await db.query(
    "INSERT INTO meetings (title, host_id, created_at) VALUES ($1, $2, NOW()) RETURNING *",
    [title, hostId]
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

export async function addParticipant(meetingId, userId) {
  await db.query(
    "INSERT INTO meeting_participants (meeting_id, user_id, joined_at) VALUES ($1, $2, NOW())",
    [meetingId, userId]
  );
}




// // Create meetings table if not exists
// const createTable = async () => {
//   await db.query(`
//     CREATE TABLE IF NOT EXISTS meetings (
//       id SERIAL PRIMARY KEY,
//       title VARCHAR(100) NOT NULL,
//       host_id INTEGER REFERENCES users(id),
//       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//     );
//   `);
// };
// createTable();

// // Create participants table if not exists
// const createParticipantsTable = async () => {
//   await db.query(`
//     CREATE TABLE IF NOT EXISTS meeting_participants (
//       id SERIAL PRIMARY KEY,
//       meeting_id INTEGER REFERENCES meetings(id) ON DELETE CASCADE,
//       user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
//       joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//     );
//   `);
// };
// createParticipantsTable();

// // Create a new meeting
// const createMeeting = async (title, host_id) => {
//   const res = await db.query(
//     'INSERT INTO meetings (title, host_id) VALUES ($1, $2) RETURNING *',
//     [title, host_id]
//   );
//   return res.rows[0];
// };

// // Get all meetings
// const getAllMeetings = async () => {
//   const res = await db.query('SELECT * FROM meetings');
//   return res.rows;
// };

// // Get meeting by ID
// const getMeetingById = async (id) => {
//   const res = await db.query('SELECT * FROM meetings WHERE id = $1', [id]);
//   return res.rows[0];
// };


// // Join a meeting
// const joinMeeting = async (meeting_id, user_id) => {
//   // Prevent duplicate join
//   const exists = await db.query(
//     'SELECT * FROM meeting_participants WHERE meeting_id = $1 AND user_id = $2',
//     [meeting_id, user_id]
//   );
//   if (exists.rows.length) return null;
//   const res = await db.query(
//     'INSERT INTO meeting_participants (meeting_id, user_id) VALUES ($1, $2) RETURNING *',
//     [meeting_id, user_id]
//   );
//   return res.rows[0];
// };

// // Leave a meeting
// const leaveMeeting = async (meeting_id, user_id) => {
//   const res = await db.query(
//     'DELETE FROM meeting_participants WHERE meeting_id = $1 AND user_id = $2 RETURNING *',
//     [meeting_id, user_id]
//   );
//   return res.rows[0];
// };

// // List participants in a meeting
// const listParticipants = async (meeting_id) => {
//   const res = await db.query(
//     `SELECT u.id, u.username FROM meeting_participants mp
//      JOIN users u ON mp.user_id = u.id
//      WHERE mp.meeting_id = $1`,
//     [meeting_id]
//   );
//   return res.rows;
// };

// module.exports = {
//   createMeeting,
//   getAllMeetings,
//   getMeetingById,
//   joinMeeting,
//   leaveMeeting,
//   listParticipants,
// };