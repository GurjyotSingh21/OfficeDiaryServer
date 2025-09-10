// chat/chat.service.js
// This is a stub, replace with actual DB code

export async function sendMessage({ meetingId, userId, message, time }) {
  try {
    // TODO: Replace this with actual DB save, e.g., Postgres or MongoDB
    console.log("Chat saved:", { meetingId, userId, message, time });

    return {
      id: Date.now().toString(36),   // temporary unique ID
      meetingId,
      userId,
      message,
      createdAt: time ? time.toISOString() : new Date().toISOString(),
    };
  } catch (err) {
    console.error("sendMessage error:", err);
    throw err;
  }
}

// Example: getMessages stub
export async function getMessages(meetingId, limit = 50) {
  try {
    // TODO: Replace this with DB query to get last N messages
    console.log(`Fetching last ${limit} messages for meeting ${meetingId}`);

    // Return dummy messages array
    const messages = [];
    for (let i = 0; i < limit; i++) {
      messages.push({
        id: (Date.now() + i).toString(36),
        meetingId,
        userId: `user${i}`,
        message: `Message ${i + 1}`,
        createdAt: new Date(Date.now() - i * 60000).toISOString(),
      });
    }
    return messages;
  } catch (err) {
    console.error("getMessages error:", err);
    return [];
  }
}
