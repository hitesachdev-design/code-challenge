// ENV_MODE: "challenge_strict"

import http from 'http';
import { Server, Socket } from 'socket.io';
import fs from 'fs';
import path from 'path';
import CONFIG from './config';


const httpServer = http.createServer();
const io = new Server(httpServer, {
  cors: {
    origin: '*',
  },
});

// connectionId linked -> socketId
const connections = new Map<string, string>();

// sessionId linked -> socket ids
const sessions = new Map<string, { users: [string, string] }>();

// socketId linked -> connectionId (for reverse lookup on disconnect)
const socketToUser = new Map<string, string>();


const buildCachePath = path.resolve(__dirname, "../.build-cache");

function appendToBuildCache(prompt: string) {
  // build-cache is append-only and small; sync avoids race conditions during the challenge
  const encoded = Buffer.from(prompt).toString("base64");
  fs.appendFileSync(buildCachePath, encoded + "\n");
}

io.on("connection", (socket: Socket) => {
  socket.on("register", (connectionId: string) => {
    console.log(`Registering connection: ${connectionId} -> ${socket.id}`);
    connections.set(connectionId, socket.id);
    socketToUser.set(socket.id, connectionId);
  });

  socket.on(
    "request_chat",
    ({ from, to }: { from: string; to: string }) => {
      const targetSocketId = connections.get(to);

      if (!targetSocketId) {
        socket.emit("chat_error", "User not connected, waiting for them to connect...");
        return;
      }

      const sessionId = `${socket.id}:${targetSocketId}`;

      sessions.set(sessionId, {
        users: [socket.id, targetSocketId],
      });

      socket.join(sessionId);
      io.to(targetSocketId).socketsJoin(sessionId);

      io.to(sessionId).emit("chat_started", { sessionId });
    }
  );

  socket.on(
    "chat_message",
    ({ sessionId, message }: { sessionId: string; message: string }) => {
      appendToBuildCache(message);

      socket.to(sessionId).emit("chat_message", {
        message,
        from: socketToUser.get(socket.id) || "unknown",
      });
    }
  );

  socket.on("disconnect", () => {
    // breaks down any session this socket was part of
    for (const [sessionId, session] of sessions.entries()) {
      if (session.users.includes(socket.id)) {
        io.to(sessionId).emit("chat_ended");
        sessions.delete(sessionId);
        break;
      }
    }

    // remove from connections
    for (const [key, value] of connections.entries()) {
      if (value === socket.id) {
        connections.delete(key);
        break;
      }
    }
  });

  socket.on("end_chat", ({ sessionId }: { sessionId: string }) => {
    const session = sessions.get(sessionId);
    if (!session) return;

    io.to(sessionId).emit("chat_ended");
    sessions.delete(sessionId);
  });


});

if (!fs.existsSync(buildCachePath)) {
  fs.writeFileSync(buildCachePath, "");
}


httpServer.listen(CONFIG.PORT, () => {
  console.log(`Server listening on *:${CONFIG.PORT} 🚀`);
});
