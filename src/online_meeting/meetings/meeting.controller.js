import * as MeetingService from "./meeting.service.js";

export async function createMeeting(req, res, next) {
  try {
    const hostId = req.body.hostId || `user_${Date.now()}`;
    const title = req.body.title || "Untitled Meeting";

    const meeting = await MeetingService.createMeeting(hostId, title);
    res.json({
      meetingLink: `http://localhost:5500/frontend/?room=${meeting.code}`,
      meetingId: meeting.meetingId,
      title: meeting.title,
      code: meeting.code
    });
  } catch (err) {
    next(err);
  }
}

export async function joinMeeting(req, res, next) {
  try {
    const { meetingId } = req.params;
    const { userId } = req.body;
    const result = await MeetingService.joinMeeting(meetingId, userId);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function joinMeetingByCode(req, res, next) {
  try {
    const { code } = req.params;
    const { userId } = req.body;

    const result = await MeetingService.joinMeetingByCode(code, userId);
    if (!result) return res.status(404).json({ error: "Meeting not found" });

    res.json({
      success: true,
      meetingId: result.meeting.id,
      title: result.meeting.title,
      code: result.meeting.code,
      participant: result.participant
    });
  } catch (err) {
    next(err);
  }
}

export async function getMeetingDetails(req, res, next) {
  try {
    const { meetingId } = req.params;
    const meeting = await MeetingService.getMeetingDetails(meetingId);
    res.json({ success: true, data: meeting });
  } catch (err) {
    next(err);
  }
}
