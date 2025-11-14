// // src/signaling/signaling.gateway.js
// import { SIGNALING_EVENTS } from "./signaling.events.js";

// export function setupSignaling(io) {
//   io.on("connection", (socket) => {
//     console.log(`Socket connected: ${socket.id}`);

//     socket.on(SIGNALING_EVENTS.JOIN_MEETING, ({ meetingId, userId }) => {
//       socket.join(meetingId);
//       socket.to(meetingId).emit(SIGNALING_EVENTS.USER_JOINED, {
//         userId,
//         socketId: socket.id,
//       });
//     });
//     socket.on(SIGNALING_EVENTS.LEAVE_MEETING, ({ meetingId, userId }) => {
//       socket.join(meetingId);
//       socket.to(meetingId).emit(SIGNALING_EVENTS.USER_LEFT, {
//         userId,
//         socketId: socket.id,
//       });
//     });

//     socket.on(SIGNALING_EVENTS.OFFER, ({ target, sdp, from }) => {
//       io.to(target).emit(SIGNALING_EVENTS.OFFER, { sdp, from });
//     });

//     socket.on(SIGNALING_EVENTS.ANSWER, ({ target, sdp, from }) => {
//       io.to(target).emit(SIGNALING_EVENTS.ANSWER, { sdp, from });
//     });

//     socket.on(SIGNALING_EVENTS.ICE_CANDIDATE, ({ target, candidate, from }) => {
//       io.to(target).emit(SIGNALING_EVENTS.ICE_CANDIDATE, { candidate, from });
//     });

//     socket.on("disconnect", () => {
//       console.log(`User disconnected: ${socket.id}`);
//     });

//     socket.on(
//       "produce",
//       async ({ roomId, transportId, kind, rtpParameters }, callback) => {
//         try {
//           const producer = await produce(
//             roomId,
//             socket.id,
//             transportId,
//             kind,
//             rtpParameters
//           );

//           // Notify others if it's a screen share
//           if (kind === "video" && rtpParameters.appData?.type === "screen") {
//             socket.to(roomId).emit("SCREEN_SHARE_STARTED", {
//               producerId: producer.id,
//               socketId: socket.id,
//             });
//           }

//           callback({ id: producer.id });
//         } catch (err) {
//           console.error("Produce error:", err);
//           callback({ error: err.message });
//         }
//       }
//     );
//   });
// }

// // src/signaling/signaling.gateway.js
// import { SIGNALING_EVENTS } from "./signaling.events.js";

// export function setupSignaling(io) {
//   io.on("connection", (socket) => {
//     console.log(`✅ Socket connected: ${socket.id}`);

//     // 🟢 When user joins a meeting
//     socket.on(SIGNALING_EVENTS.JOIN_MEETING, ({ meetingId, userId, userName }) => {
//       socket.join(meetingId);
//       console.log(`📡 ${userId} joined meeting ${meetingId}`);

//       // ✅ Notify all users in the room, including the new one
//       io.to(meetingId).emit(SIGNALING_EVENTS.USER_JOINED, {
//         userId,
//         socketId: socket.id,
//         userName,
//       });
//     });

//     // 🔴 When user leaves a meeting
//     socket.on(SIGNALING_EVENTS.LEAVE_MEETING, ({ meetingId, userId }) => {
//       socket.leave(meetingId);
//       console.log(`🚪 ${userId} left meeting ${meetingId}`);

//       io.to(meetingId).emit(SIGNALING_EVENTS.USER_LEFT, {
//         userId,
//         socketId: socket.id,
//       });
//     });

//     // 🔄 WebRTC signaling
//     socket.on(SIGNALING_EVENTS.OFFER, ({ target, sdp, from }) => {
//       io.to(target).emit(SIGNALING_EVENTS.OFFER, { sdp, from });
//     });

//     socket.on(SIGNALING_EVENTS.ANSWER, ({ target, sdp, from }) => {
//       io.to(target).emit(SIGNALING_EVENTS.ANSWER, { sdp, from });
//     });

//     socket.on(SIGNALING_EVENTS.ICE_CANDIDATE, ({ target, candidate, from }) => {
//       io.to(target).emit(SIGNALING_EVENTS.ICE_CANDIDATE, { candidate, from });
//     });

//     // 👋 Handle disconnect
//     socket.on("disconnect", () => {
//       console.log(`❌ User disconnected: ${socket.id}`);
//     });

//     // 🎥 Media production
//     socket.on(
//       "produce",
//       async ({ roomId, transportId, kind, rtpParameters }, callback) => {
//         try {
//           const producer = await produce(
//             roomId,
//             socket.id,
//             transportId,
//             kind,
//             rtpParameters
//           );

//           // Notify others if it's a screen share
//           if (kind === "video" && rtpParameters.appData?.type === "screen") {
//             socket.to(roomId).emit("SCREEN_SHARE_STARTED", {
//               producerId: producer.id,
//               socketId: socket.id,
//             });
//           }

//           callback({ id: producer.id });
//         } catch (err) {
//           console.error("❌ Produce error:", err);
//           callback({ error: err.message });
//         }
//       }
//     );
//   });
// }

import { SIGNALING_EVENTS } from "./signaling.events.js";

export function setupSignaling(io) {
  io.on("connection", (socket) => {
    console.log(`✅ Socket connected: ${socket.id}`);

    // 🟢 When user joins a meeting
    socket.on(SIGNALING_EVENTS.JOIN_MEETING, ({ meetingId, userId, userName }) => {
      socket.join(meetingId);
      console.log(`📡 ${userId} joined meeting ${meetingId}`);

      // Store meeting/user info on socket for later cleanup
      socket.data.meetingId = meetingId;
      socket.data.userId = userId;
      socket.data.userName = userName;

      // ✅ Notify all users in the room (including the new one)
      io.to(meetingId).emit(SIGNALING_EVENTS.USER_JOINED, {
        userId,
        socketId: socket.id,
        userName,
      });

      // ✅ Send existing participants to the new joiner
      const existingParticipants = [];
      const clients = io.sockets.adapter.rooms.get(meetingId);

      if (clients) {
        for (const clientId of clients) {
          if (clientId !== socket.id) {
            const clientSocket = io.sockets.sockets.get(clientId);
            if (clientSocket?.data?.userId) {
              existingParticipants.push({
                userId: clientSocket.data.userId,
                socketId: clientId,
                userName: clientSocket.data.userName,
              });
            }
          }
        }
      }

      socket.emit("EXISTING_PARTICIPANTS", existingParticipants);
    });

    // 🔴 When user leaves a meeting explicitly
    socket.on(SIGNALING_EVENTS.LEAVE_MEETING, ({ meetingId, userId, userName }) => {
      socket.leave(meetingId);
      console.log(`🚪 ${userName} left meeting ${meetingId}`);

      io.to(meetingId).emit(SIGNALING_EVENTS.USER_LEFT, {
        userId,
        userName,
        socketId: socket.id,
      });
    });

    // 🔄 WebRTC signaling
    socket.on(SIGNALING_EVENTS.OFFER, ({ target, sdp, from }) => {
      io.to(target).emit(SIGNALING_EVENTS.OFFER, { sdp, from });
    });

    socket.on(SIGNALING_EVENTS.ANSWER, ({ target, sdp, from }) => {
      io.to(target).emit(SIGNALING_EVENTS.ANSWER, { sdp, from });
    });

    socket.on(SIGNALING_EVENTS.ICE_CANDIDATE, ({ target, candidate, from }) => {
      io.to(target).emit(SIGNALING_EVENTS.ICE_CANDIDATE, { candidate, from });
    });

    // 👋 Handle disconnect (implicit leave)
    socket.on("disconnect", () => {
      console.log(`❌ User disconnected: ${socket.id}`);

      if (socket.data?.meetingId && socket.data?.userId) {
        io.to(socket.data.meetingId).emit(SIGNALING_EVENTS.USER_LEFT, {
          userId: socket.data.userId,
          socketId: socket.id,
        });
      }
    });

    // 🎥 Media production
    socket.on(
      "produce",
      async ({ roomId, transportId, kind, rtpParameters }, callback) => {
        try {
          const producer = await produce(
            roomId,
            socket.id,
            transportId,
            kind,
            rtpParameters
          );

          // Notify others if it's a screen share
          if (kind === "video" && rtpParameters.appData?.type === "screen") {
            socket.to(roomId).emit("SCREEN_SHARE_STARTED", {
              producerId: producer.id,
              socketId: socket.id,
            });
          }

          callback({ id: producer.id });
        } catch (err) {
          console.error("❌ Produce error:", err);
          callback({ error: err.message });
        }
      }
    );
  });
}
