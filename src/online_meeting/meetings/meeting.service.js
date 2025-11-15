import {
  createMeetingRecord,
  addParticipant,
  getMeetingById,
  getMeetingByCode
} from "./meeting.model.js";

export async function createMeeting(hostId, title) {
  const meeting = await createMeetingRecord(hostId, title);
  return {
    meetingId: meeting.id,
    title: meeting.title,
    code: meeting.code
  };
}

export async function joinMeeting(meetingId, userId) {
  const result = await addParticipant(meetingId, userId);
  return result;
}

export async function joinMeetingByCode(code, userId) {
  const meeting = await getMeetingByCode(code);
  if (!meeting) return null;
  const result = await addParticipant(meeting.id, userId);
  return { meeting, participant: result };
}

export async function getMeetingDetails(meetingId) {
  const meeting = await getMeetingById(meetingId);
  return meeting;
}
