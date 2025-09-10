import { SIGNALING_EVENTS } from "../signaling/signaling.events.js";
import * as chatService from "./chat.service.js";

export default function setupChat(io) {
  io.on("connection", (socket) => {
    console.log(`Chat connected: ${socket.id}`);

    // Join a chat room
    socket.on(SIGNALING_EVENTS.JOIN_CHAT, async ({ roomId, userId }) => {
      try {
        socket.join(roomId);

        // Send chat history (last 50 messages)
        const history = await chatService.getMessages(roomId, 50);
        socket.emit(SIGNALING_EVENTS.CHAT_HISTORY, history);

        // Notify others
        socket.to(roomId).emit(SIGNALING_EVENTS.CHAT_MESSAGE, {
          userId: "System",
          message: `User ${userId} joined the chat.`,
          time: new Date().toISOString(),
        });
      } catch (err) {
        console.error("Join chat error:", err);
      }
    });

    // Handle chat messages
    socket.on(SIGNALING_EVENTS.CHAT_MESSAGE, async ({ roomId, userId, message }) => {
      try {
        const time = new Date().toISOString();
        await chatService.sendMessage({ roomId, userId, message, time });

        io.to(roomId).emit(SIGNALING_EVENTS.CHAT_MESSAGE, {
          userId,
          message,
          time,
        });
      } catch (err) {
        console.error("Chat message error:", err);
      }
    });

    // Leave chat room
    socket.on(SIGNALING_EVENTS.LEAVE_CHAT, ({ roomId, userId }) => {
      socket.leave(roomId);
      socket.to(roomId).emit(SIGNALING_EVENTS.CHAT_MESSAGE, {
        userId: "System",
        message: `User ${userId} left the chat.`,
        time: new Date().toISOString(),
      });
    });
  });
}
