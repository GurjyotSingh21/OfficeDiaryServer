// // src/signaling/signaling.events.js
// export const SIGNALING_EVENTS = {
//   JOIN_MEETING: "JOIN_MEETING",
//   LEAVE_MEETING: "LEAVE_MEETING",
//   USER_JOINED: "USER_JOINED",
//   USER_LEFT: "USER_LEFT",
//   OFFER: "OFFER",
//   ANSWER: "ANSWER",
//   ICE_CANDIDATE: "ICE_CANDIDATE",
//   JOIN_CHAT: "JOIN_CHAT",
//   CHAT_MESSAGE: "CHAT_MESSAGE",
//   CHAT_HISTORY: "CHAT_HISTORY",
//   LEAVE_CHAT: "LEAVE_CHAT"
// };

export const SIGNALING_EVENTS = {
  // Meeting lifecycle
  JOIN_MEETING: "JOIN_MEETING",
  LEAVE_MEETING: "LEAVE_MEETING",
  USER_JOINED: "USER_JOINED",
  USER_LEFT: "USER_LEFT",
  EXISTING_PARTICIPANTS: "EXISTING_PARTICIPANTS", // ✅ send list of current users to new joiner

  // WebRTC signaling
  OFFER: "OFFER",
  ANSWER: "ANSWER",
  ICE_CANDIDATE: "ICE_CANDIDATE",

  // Chat
  JOIN_CHAT: "JOIN_CHAT",
  CHAT_MESSAGE: "CHAT_MESSAGE",
  CHAT_HISTORY: "CHAT_HISTORY",
  LEAVE_CHAT: "LEAVE_CHAT",

  // Media / screen share
  SCREEN_SHARE_STARTED: "SCREEN_SHARE_STARTED", // ✅ notify when screen share begins
  SCREEN_SHARE_STOPPED: "SCREEN_SHARE_STOPPED", // ✅ notify when screen share ends
};
