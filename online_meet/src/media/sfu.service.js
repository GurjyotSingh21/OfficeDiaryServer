// src/media/sfu.service.js


export async function createWebRtcTransport(router) {
  const transportOptions = {
    listenIps: [{ ip: "0.0.0.0", announcedIp: process.env.PUBLIC_IP }],
    enableUdp: true,
    enableTcp: true,
    preferUdp: true,
    initialAvailableOutgoingBitrate: 1000000,
  };

  const transport = await router.createWebRtcTransport(transportOptions);

  await transport.setMaxIncomingBitrate(1500000);

  return {
    transport,
    params: {
      id: transport.id,
      iceParameters: transport.iceParameters,
      iceCandidates: transport.iceCandidates,
      dtlsParameters: transport.dtlsParameters,
    },
  };
}

export async function createProducer(transport, track, kind, rtpParameters) {
  const producer = await transport.produce({
    kind,
    rtpParameters,
    appData: { track, type: "screen" },
  });
  return producer;

  producer.on("close", () => {
      io.to(roomId).emit("SCREEN_SHARE_STOPPED", {
        socketId: socket.id,
      });
    });
}


export async function createConsumer(transport, producer, rtpCapabilities) {
  if (!router.canConsume({ producerId: producer.id, rtpCapabilities })) {
    throw new Error("Cannot consume this producer");
  }

  const consumer = await transport.consume({
    producerId: producer.id,
    rtpCapabilities,
    paused: false,
  });

  return {
    consumer,
    params: {
      id: consumer.id,
      producerId: producer.id,
      kind: consumer.kind,
      rtpParameters: consumer.rtpParameters,
    },
  };
}
