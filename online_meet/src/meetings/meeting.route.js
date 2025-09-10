import { Router } from "express";
import * as meetingController from "./meeting.controller.js";

const router = Router();

router.post("/create", meetingController.createMeeting);
router.post("/join", meetingController.joinMeeting);

export default router;
