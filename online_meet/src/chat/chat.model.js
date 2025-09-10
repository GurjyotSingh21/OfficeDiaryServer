// chat.model.js
import db from "../config/db.js";

export async function saveMessage({ meetingId, userId, message }) {
  const result = await db.query(
    "INSERT INTO chat_messages (meeting_id, user_id, message, created_at) VALUES ($1, $2, $3, NOW()) RETURNING *",
    [meetingId, userId, message]
  );
  return result.rows[0];
}

export async function getMessages(meetingId) {
  const result = await db.query(
    "SELECT * FROM chat_messages WHERE meeting_id = $1 ORDER BY created_at ASC",
    [meetingId]
  );
  return result.rows;
}



// const db = require('../config/db');

// // Create chat_messages table if not exists
// const createTable = async () => {
//   await db.query(`
//     CREATE TABLE IF NOT EXISTS chat_messages (
//       id SERIAL PRIMARY KEY,
//       room_id VARCHAR(100) NOT NULL,
//       username VARCHAR(50) NOT NULL,
//       message TEXT NOT NULL,
//       time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//     );
//   `);
// };
// createTable();

// // Save a chat message
// const saveMessage = async (roomId, username, message, time) => {
//   await db.query(
//     'INSERT INTO chat_messages (room_id, username, message, time) VALUES ($1, $2, $3, $4)',
//     [roomId, username, message, time]
//   );
// };

// // Get last N messages for a room
// const getMessages = async (roomId, limit = 50) => {
//   const res = await db.query(
//     'SELECT username, message, time FROM chat_messages WHERE room_id = $1 ORDER BY time DESC LIMIT $2',
//     [roomId, limit]
//   );
//   return res.rows.reverse(); // Oldest first
// };

// module.exports = { saveMessage, getMessages };