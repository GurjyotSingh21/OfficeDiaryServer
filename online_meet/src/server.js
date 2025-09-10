// server.js
import dotenv from "dotenv";
dotenv.config();
import './config/db.js';

import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import turnConfig from "./config/turn.config.js";

import turnRoutes from "./config/turn.routes.js";
import { initSignaling } from "./signaling/signaling.service.js";
import { createMeeting, joinMeeting } from "./meetings/meeting.controller.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/turn", turnRoutes);

app.get("/ice-servers", (req, res) => {
  res.json(turnConfig);
});

// minimal REST endpoints for meetings
app.post("/api/meetings", (req, res, next) => createMeeting(req, res, next));
app.post("/api/meetings/:meetingId/join", (req, res, next) => joinMeeting(req, res, next));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
  maxHttpBufferSize: 1e6
});

// initialize signaling (loads signaling.gateway)
initSignaling(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
