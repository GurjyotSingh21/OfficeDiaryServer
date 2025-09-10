const socket = io("http://localhost:5000");
const roomId = "test-room";
const userId = "user_" + Math.floor(Math.random() * 1000);

const messagesDiv = document.getElementById("messages");
const msgInput = document.getElementById("msgInput");
const sendBtn = document.getElementById("sendBtn");
const localVideo = document.getElementById("localVideo");

let localStream;
let peers = {}; // key: socketId, value: RTCPeerConnection

// ICE Servers from backend
async function getIceServers() {
  const res = await fetch("http://localhost:5000/ice-servers");
  const data = await res.json();
  return data.iceServers;
}

// Initialize local media
async function initLocalStream() {
  localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  localVideo.srcObject = localStream;
}

initLocalStream().then(() => {
  socket.emit("joinChatRoom", { roomId, userId });
});

// Chat
socket.on("chatHistory", (history) => {
  history.forEach(msg => addMessage(msg.userId, msg.message));
});

socket.on("chatMessage", (msg) => addMessage(msg.userId, msg.message));

sendBtn.addEventListener("click", () => {
  const message = msgInput.value;
  if (!message) return;
  socket.emit("chatMessage", { roomId, userId, message });
  msgInput.value = "";
});

function addMessage(user, message) {
  const el = document.createElement("div");
  el.textContent = `${user}: ${message}`;
  messagesDiv.appendChild(el);
}

// --- WebRTC Signaling ---
socket.on("USER_JOINED", async ({ userId: newUserId, socketId }) => {
  console.log(`New user joined: ${newUserId} (${socketId})`);
  await createOffer(socketId);
});

socket.on("OFFER", async ({ sdp, from }) => {
  const pc = createPeerConnection(from);
  await pc.setRemoteDescription(new RTCSessionDescription(sdp));
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  socket.emit("ANSWER", { target: from, sdp: pc.localDescription, from: userId });
});

socket.on("ANSWER", async ({ sdp, from }) => {
  const pc = peers[from];
  if (!pc) return;
  await pc.setRemoteDescription(new RTCSessionDescription(sdp));
});

socket.on("ICE_CANDIDATE", ({ candidate, from }) => {
  const pc = peers[from];
  if (pc && candidate) pc.addIceCandidate(new RTCIceCandidate(candidate));
});

// Create PeerConnection
function createPeerConnection(socketId) {
  if (peers[socketId]) return peers[socketId];

  const pc = new RTCPeerConnection({ iceServers: [] }); // STUN/TURN added later

  // Add local tracks
  localStream.getTracks().forEach(track => pc.addTrack(track, localStream));

  // Handle remote tracks
  pc.ontrack = (event) => {
    let remoteVideo = document.getElementById("remoteVideo_" + socketId);
    if (!remoteVideo) {
      remoteVideo = document.createElement("video");
      remoteVideo.id = "remoteVideo_" + socketId;
      remoteVideo.autoplay = true;
      document.getElementById("videos").appendChild(remoteVideo);
    }
    remoteVideo.srcObject = event.streams[0];
  };

  // ICE Candidate
  pc.onicecandidate = (event) => {
    if (event.candidate) {
      socket.emit("ICE_CANDIDATE", { target: socketId, candidate: event.candidate, from: userId });
    }
  };

  peers[socketId] = pc;
  return pc;
}

// Create Offer for new user
async function createOffer(socketId) {
  const pc = createPeerConnection(socketId);
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  socket.emit("OFFER", { target: socketId, sdp: pc.localDescription, from: userId });
}
