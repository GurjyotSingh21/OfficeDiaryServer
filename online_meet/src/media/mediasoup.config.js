import os from "os";

export const mediasoupConfig = {
  numWorkers: Number(process.env.MEDIASOUP_WORKERS) || Math.max(1, os.cpus().length - 1),
  worker: {
    rtcMinPort: Number(process.env.MEDIASOUP_MIN_PORT) || 40000,
    rtcMaxPort: Number(process.env.MEDIASOUP_MAX_PORT) || 49999,
    logLevel: process.env.NODE_ENV === "production" ? "warn" : "debug",
    logTags: ["info", "ice", "dtls", "rtp", "srtp", "rtcp"]
  },
  // Router codecs
  router: {
    mediaCodecs: [
      {
        kind: "audio",
        mimeType: "audio/opus",
        clockRate: 48000,
        channels: 2
      },
      {
        kind: "video",
        mimeType: "video/VP8",
        clockRate: 90000,
        parameters: {}
      },
      // H264 fallback for Safari
      {
        kind: "video",
        mimeType: "video/H264",
        clockRate: 90000,
        parameters: { "level-asymmetry-allowed": 1, "packetization-mode": 1 }
      }
    ]
  },
  webRtcTransport: {
    listenIps: [
      // Use 0.0.0.0 and set announcedIp to your public IP (env)
      { ip: "0.0.0.0", announcedIp: process.env.PUBLIC_IP || null }
    ],
    enableUdp: true,
    enableTcp: true,
    preferUdp: true,
    initialAvailableOutgoingBitrate: 800000
  }
};
