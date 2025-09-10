// meeting.controller.js
import * as MeetingService from "./meeting.service.js";

export async function createMeeting(req, res, next) {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: "Title required" });
    const hostId = req.user?.id || "anonymous"; // replace with auth middleware
    const meeting = await MeetingService.createNewMeeting({ title, hostId });
    res.status(201).json({ success: true, data: meeting });
  } catch (err) {
    next(err);
  }
}

export async function joinMeeting(req, res, next) {
  try {
    const { meetingId } = req.params;
    const userId = req.user?.id || "anonymous";
    const meeting = await MeetingService.joinMeeting(meetingId, userId);
    res.json({ success: true, data: meeting });
  } catch (err) {
    next(err);
  }
}
