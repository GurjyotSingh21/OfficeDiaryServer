// src/users/user.service.js
import { findUserByUsername, findParticipantsByMeeting } from "./user.model.js";

export async function getUserByUsername(username) {
  return await findUserByUsername(username);
}

export async function getParticipants(meetingId) {
  return await findParticipantsByMeeting(meetingId);
}
