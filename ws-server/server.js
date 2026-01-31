/**
 * Freelance Desk - Tiny WebSocket server (stateless broadcast rooms)
 *
 * - Keeps rooms in memory
 * - Broadcasts incoming chat messages to all clients in the same room
 * - Does NOT persist messages (app persists to SQLite)
 */

const http = require("http");
const WebSocket = require("ws");

const PORT = process.env.PORT ? Number(process.env.PORT) : 4001;

/** @type {Map<string, Set<WebSocket>>} */
const rooms = new Map();

function safeJsonParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function broadcast(roomId, payload) {
  const clients = rooms.get(roomId);
  if (!clients || clients.size === 0) return;
  const data = JSON.stringify(payload);
  for (const ws of clients) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(data);
    }
  }
}

function joinRoom(roomId, ws) {
  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  rooms.get(roomId).add(ws);
  ws.__rooms = ws.__rooms || new Set();
  ws.__rooms.add(roomId);
}

function leaveAllRooms(ws) {
  const set = ws.__rooms;
  if (!set) return;
  for (const roomId of set) {
    const clients = rooms.get(roomId);
    if (clients) {
      clients.delete(ws);
      if (clients.size === 0) rooms.delete(roomId);
    }
  }
  ws.__rooms.clear();
}

const server = http.createServer();
const wss = new WebSocket.Server({ server });

wss.on("connection", (ws) => {
  ws.__rooms = new Set();

  ws.on("message", (raw) => {
    const msg = safeJsonParse(raw.toString());
    if (!msg || typeof msg !== "object") return;

    if (msg.type === "join" && typeof msg.room === "string") {
      joinRoom(msg.room, ws);
      ws.send(JSON.stringify({ type: "joined", room: msg.room }));
      return;
    }

    if (msg.type === "leave" && typeof msg.room === "string") {
      const clients = rooms.get(msg.room);
      if (clients) {
        clients.delete(ws);
        if (clients.size === 0) rooms.delete(msg.room);
      }
      ws.__rooms.delete(msg.room);
      ws.send(JSON.stringify({ type: "left", room: msg.room }));
      return;
    }

    if (msg.type === "chat_message" && typeof msg.room === "string" && msg.message) {
      // Broadcast to room. Client controls message content; server is stateless.
      broadcast(msg.room, {
        type: "chat_message",
        room: msg.room,
        message: msg.message,
      });
      // Optional ACK for sender (useful for debugging)
      ws.send(JSON.stringify({ type: "ack", id: msg.message.id }));
      return;
    }
  });

  ws.on("close", () => {
    leaveAllRooms(ws);
  });
});

server.listen(PORT, () => {
  console.log(`[ws] server listening on ws://localhost:${PORT}`);
});

