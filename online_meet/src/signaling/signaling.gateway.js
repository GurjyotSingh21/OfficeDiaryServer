// signaling.gateway.js
import { SIGNALING_EVENTS } from "./signaling.events.js"; 
//import * as chatService from "../chat/chat.service.js";
import {
  setupMediasoupWorkers,
  getOrCreateRouter,
  createWebRtcTransport,
  connectTransport,
  produce,
  consume,
  cleanupSocket,
  maybeCloseRoom
} from "../media/sfu.service.js";

const meetings = new Map(); // meetingId -> Set(socketId)

export default async function signalingGateway(io) {
  await setupMediasoupWorkers();

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    // store user metadata if needed: socket.data.user = {...}
    socket.on(SIGNALING_EVENTS.JOIN_MEETING, async ({ meetingId, userId }) => {
      if (!meetings.has(meetingId)) meetings.set(meetingId, new Set());
      meetings.get(meetingId).add(socket.id);
      socket.join(meetingId);
      socket.data.meetingId = meetingId;
      socket.data.userId = userId;
      console.log(`${userId} joined meeting ${meetingId}`);

      // send existing participants to the new user
      const participants = [...(meetings.get(meetingId) || new Set())].filter(id => id !== socket.id);
      socket.emit(SIGNALING_EVENTS.MEETING_STATE, { participants });

      // notify others
      socket.to(meetingId).emit(SIGNALING_EVENTS.USER_JOINED, { userId, socketId: socket.id });
    });

    // --- Simple P2P relay events for fallback ---
    socket.on(SIGNALING_EVENTS.OFFER, ({ target, sdp, from }) => io.to(target).emit(SIGNALING_EVENTS.OFFER, { sdp, from }));
    socket.on(SIGNALING_EVENTS.ANSWER, ({ target, sdp, from }) => io.to(target).emit(SIGNALING_EVENTS.ANSWER, { sdp, from }));
    socket.on(SIGNALING_EVENTS.ICE_CANDIDATE, ({ target, candidate, from }) => io.to(target).emit(SIGNALING_EVENTS.ICE_CANDIDATE, { candidate, from }));

    // === mediasoup flow ===
    socket.on("getRouterRtpCapabilities", async (roomId, callback) => {
      try {
        const router = await getOrCreateRouter(roomId);
        callback({ rtpCapabilities: router.rtpCapabilities });
      } catch (err) {
        console.error(err);
        callback({ error: err.message });
      }
    });

    socket.on("createWebRtcTransport", async ({ roomId }, callback) => {
      try {
        const params = await createWebRtcTransport(roomId, socket.id);
        callback({ params });
      } catch (err) {
        console.error(err);
        callback({ error: err.message });
      }
    });

    socket.on("connectWebRtcTransport", async ({ roomId, transportId, dtlsParameters }, callback) => {
      try {
        await connectTransport(roomId, socket.id, transportId, dtlsParameters);
        callback({ connected: true });
      } catch (err) {
        console.error(err);
        callback({ error: err.message });
      }
    });

    socket.on("produce", async ({ roomId, transportId, kind, rtpParameters }, callback) => {
      try {
        const { id } = await produce(roomId, socket.id, transportId, kind, rtpParameters);
        // notify others about new producer
        socket.to(roomId).emit("newProducer", { producerId: id, socketId: socket.id, kind });
        callback({ id });
      } catch (err) {
        console.error(err);
        callback({ error: err.message });
      }
    });

    socket.on("consume", async ({ roomId, transportId, producerId, rtpCapabilities }, callback) => {
      try {
        const data = await consume(roomId, socket.id, transportId, producerId, rtpCapabilities);
        callback({ data });
      } catch (err) {
        console.error(err);
        callback({ error: err.message });
      }
    });

    // === chat saving channel (lazy import to avoid circular deps) ===
    socket.on(SIGNALING_EVENTS.CHAT_MESSAGE, async ({ meetingId, userId, message }) => {
      try {
        const { sendMessage } = await import("../chat/chat.service.js");
        await sendMessage({ meetingId, userId, message });
      } catch (err) {
        console.error("chat save failed", err);
      } finally {
        io.to(meetingId).emit(SIGNALING_EVENTS.CHAT_MESSAGE, {
          userId,
          message,
          time: new Date().toISOString()
        });
      }
    });

    // leave room
    socket.on(SIGNALING_EVENTS.LEAVE_MEETING, async ({ meetingId, userId }) => {
      socket.leave(meetingId);
      const set = meetings.get(meetingId);
      if (set) {
        set.delete(socket.id);
        socket.to(meetingId).emit(SIGNALING_EVENTS.USER_LEFT, { socketId: socket.id, userId });
      }
      await cleanupSocket(meetingId, socket.id);
      await maybeCloseRoom(meetingId);
    });

    socket.on("disconnect", async () => {
      console.log("disconnect:", socket.id);
      const meetingId = socket.data.meetingId;
      if (meetingId) {
        const set = meetings.get(meetingId);
        if (set) {
          set.delete(socket.id);
          socket.to(meetingId).emit(SIGNALING_EVENTS.USER_LEFT, { socketId: socket.id, userId: socket.data.userId });
        }
        await cleanupSocket(meetingId, socket.id);
        await maybeCloseRoom(meetingId);
      }
    });
  });
}
