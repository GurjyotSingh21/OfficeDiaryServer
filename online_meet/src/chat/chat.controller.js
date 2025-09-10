import * as ChatService from "./chat.service.js";

// POST /chat/:meetingId
export async function postMessage(req, res, next) {
  try {
    const { meetingId } = req.params;
    const { message } = req.body;
    const userId = req.user.id; // from auth middleware
    const time = new Date();

    const msg = await ChatService.sendMessage({ meetingId, userId, message, time });
    res.json({ success: true, data: msg });
  } catch (err) {
    console.error("postMessage error:", err);
    next(err);
  }
}

// GET /chat/:meetingId
export async function getChatHistory(req, res, next) {
  try {
    const { meetingId } = req.params;
    const messages = await ChatService.getMessages(meetingId, 50); // last 50 messages
    res.json({ success: true, data: messages });
  } catch (err) {
    console.error("getChatHistory error:", err);
    next(err);
  }
}
