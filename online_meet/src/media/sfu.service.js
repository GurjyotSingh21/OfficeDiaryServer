// sfu.service.js
import mediasoup from "mediasoup";
import { mediasoupConfig } from "./mediasoup.config.js";

const workers = [];
const routers = new Map(); 
const transports = new Map(); 
const producers = new Map(); // roomId -> Map(socketId -> Set(producer))
const consumers = new Map(); // roomId -> Map(socketId -> Set(consumer))

export async function setupMediasoupWorkers() {
  if (workers.length) return workers;
  for (let i = 0; i < mediasoupConfig.numWorkers; ++i) {
    const worker = await mediasoup.createWorker({
      rtcMinPort: mediasoupConfig.worker.rtcMinPort,
      rtcMaxPort: mediasoupConfig.worker.rtcMaxPort,
      logLevel: mediasoupConfig.worker.logLevel,
      logTags: mediasoupConfig.worker.logTags
    });
    worker.on("died", () => {
      console.error("mediasoup worker died, exiting in 2 seconds... (restart manager)", worker.pid);
      setTimeout(() => process.exit(1), 2000);
    });
    workers.push(worker);
  }
  return workers;
}

function getWorkerRoundRobin() {
  // simple round-robin
  const idx = Math.floor(Math.random() * workers.length);
  return workers[idx];
}

export async function getOrCreateRouter(roomId) {
  if (routers.has(roomId)) return routers.get(roomId);
  const worker = getWorkerRoundRobin();
  const router = await worker.createRouter({ mediaCodecs: mediasoupConfig.router.mediaCodecs });
  routers.set(roomId, router);
  // initialize maps for this room
  transports.set(roomId, new Map());
  producers.set(roomId, new Map());
  consumers.set(roomId, new Map());
  return router;
}

// helper to ensure nested containers
function ensureMapFor(map, roomId, socketId) {
  if (!map.has(roomId)) map.set(roomId, new Map());
  const roomMap = map.get(roomId);
  if (!roomMap.has(socketId)) roomMap.set(socketId, new Set());
  return roomMap.get(socketId);
}

// create a WebRtcTransport and save it
export async function createWebRtcTransport(roomId, socketId) {
  const router = await getOrCreateRouter(roomId);
  const transport = await router.createWebRtcTransport({
    ...mediasoupConfig.webRtcTransport,
    // small timeout so server-side is more responsive
    enableSctp: false
  });
  // save
  const tSet = ensureMapFor(transports, roomId, socketId);
  tSet.add(transport);
  // cleanup on close
  transport.on("dtlsstatechange", (dtlsState) => {
    if (dtlsState === "closed") transport.close();
  });
  transport.on("close", () => {
    tSet.delete(transport);
  });
  return {
    id: transport.id,
    iceParameters: transport.iceParameters,
    iceCandidates: transport.iceCandidates,
    dtlsParameters: transport.dtlsParameters,
    tcpCandidates: transport.tcpCandidates || []
  };
}

export async function connectTransport(roomId, socketId, transportId, dtlsParameters) {
  const tSet = ensureMapFor(transports, roomId, socketId);
  const transport = [...tSet].find((t) => t.id === transportId);
  if (!transport) throw new Error("Transport not found");
  await transport.connect({ dtlsParameters });
  return true;
}

export async function produce(roomId, socketId, transportId, kind, rtpParameters) {
  const tSet = ensureMapFor(transports, roomId, socketId);
  const transport = [...tSet].find((t) => t.id === transportId);
  if (!transport) throw new Error("Transport not found");
  const producer = await transport.produce({ kind, rtpParameters });
  ensureMapFor(producers, roomId, socketId).add(producer);

  // notify close cleanup
  producer.on("close", () => {
    ensureMapFor(producers, roomId, socketId).delete(producer);
  });

  return { id: producer.id, kind: producer.kind };
}

export async function consume(roomId, socketId, transportId, producerId, rtpCapabilities) {
  const router = routers.get(roomId);
  if (!router) throw new Error("Router not found");
  if (!router.canConsume({ producerId, rtpCapabilities })) throw new Error("Cannot consume");

  const tSet = ensureMapFor(transports, roomId, socketId);
  const transport = [...tSet].find((t) => t.id === transportId);
  if (!transport) throw new Error("Transport not found");

  const consumer = await transport.consume({
    producerId,
    rtpCapabilities,
    paused: false
  });

  ensureMapFor(consumers, roomId, socketId).add(consumer);
  consumer.on("close", () => ensureMapFor(consumers, roomId, socketId).delete(consumer));
  return {
    id: consumer.id,
    producerId,
    kind: consumer.kind,
    rtpParameters: consumer.rtpParameters
  };
}

// cleanup all resources belonging to a socketId in a room
export async function cleanupSocket(roomId, socketId) {
  const closeSet = (map, id) => {
    if (!map.has(roomId)) return;
    const m = map.get(roomId);
    if (!m.has(id)) return;
    for (const item of m.get(id)) {
      try { item.close(); } catch (e) {}
    }
    m.delete(id);
  };
  closeSet(consumers, socketId);
  closeSet(producers, socketId);
  closeSet(transports, socketId);
}

// optional: clean empty room (destroy router)
export async function maybeCloseRoom(roomId) {
  const tMap = transports.get(roomId);
  const pMap = producers.get(roomId);
  const cMap = consumers.get(roomId);
  const hasAny = [tMap, pMap, cMap].some((m) => m && [...m.values()].some((s) => s.size > 0));
  if (!hasAny) {
    const router = routers.get(roomId);
    if (router) {
      try { await router.close(); } catch (e) {}
      routers.delete(roomId);
      transports.delete(roomId);
      producers.delete(roomId);
      consumers.delete(roomId);
    }
  }
}
