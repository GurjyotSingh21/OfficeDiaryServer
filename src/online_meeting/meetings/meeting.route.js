import express from "express";
import {
  createMeeting,
  joinMeeting,
  joinMeetingByCode,
  getMeetingDetails
} from "./meeting.controller.js";

const router = express.Router();

router.post("/create-meeting", createMeeting);
router.post("/:meetingId/join", joinMeeting);
router.post("/join-by-code/:code", joinMeetingByCode); // ✅ new route
router.get("/:meetingId", getMeetingDetails);

export default router;
