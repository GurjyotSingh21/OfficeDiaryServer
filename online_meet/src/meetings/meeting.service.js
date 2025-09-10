// meeting.service.js
const meetings = new Map();

export async function createNewMeeting({ title, hostId }) {
  // simple UUID
  const id = (Date.now() + Math.floor(Math.random() * 10000)).toString(36);
  const meeting = { id, title, hostId, createdAt: new Date().toISOString(), participants: [hostId] };
  meetings.set(id, meeting);
  return meeting;
}

export async function joinMeeting(meetingId, userId) {
  const m = meetings.get(meetingId);
  if (!m) throw new Error("Meeting not found");
  if (!m.participants.includes(userId)) m.participants.push(userId);
  return m;
}

export async function getMeeting(meetingId) {
  return meetings.get(meetingId);
}
