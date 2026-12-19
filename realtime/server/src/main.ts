import { randomInt } from "node:crypto";
import { createServer, type IncomingMessage } from "node:http";
import type { Duplex } from "node:stream";
import { WebSocketServer, type RawData, type WebSocket } from "ws";
import { kidOf } from "@/games/pajama-war/config";
import { parseRoomCode, ROOM_ALPHABET, type ClientMessage, type ServerMessage } from "@/games/pajama-war/online/protocol";
import { ALLOWED_ORIGINS, LIMITS, PORT, TIMING, TRUST_PROXY } from "./config";
import { Room, type Peer } from "./room";
import { createCoreRunner } from "./coreRunner";

const started = performance.now();
const now = () => performance.now() - started;
const rooms = new Map<string, Room>();
const joins = new Map<string, { tokens: number; at: number }>();
const sockets = new Map<string, number>();
const owners = new Map<string, string>();
const TOKEN = /^[0-9a-f]{32}$/;
const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);

function originAllowed(origin: string | undefined) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.length) return ALLOWED_ORIGINS.includes(origin);
  try {
    return LOCAL.has(new URL(origin).hostname);
  } catch {
    return false;
  }
}

function clientIp(req: IncomingMessage) {
  const forwarded = TRUST_PROXY ? String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() : "";
  return forwarded || req.socket.remoteAddress || "unknown";
}

function takeJoin(ip: string) {
  const t = now();
  const perMs = LIMITS.joinsPerMinute / 60000;
  const bucket = joins.get(ip) ?? { tokens: LIMITS.joinsPerMinute, at: t };
  bucket.tokens = Math.min(LIMITS.joinsPerMinute, bucket.tokens + (t - bucket.at) * perMs);
  bucket.at = t;
  joins.set(ip, bucket);
  if (bucket.tokens < 1) return false;
  bucket.tokens -= 1;
  return true;
}

function roomsOf(ip: string) {
  let count = 0;
  for (const owner of owners.values()) if (owner === ip) count += 1;
  return count;
}

function releaseSocket(ip: string) {
  const left = (sockets.get(ip) ?? 1) - 1;
  if (left > 0) sockets.set(ip, left);
  else sockets.delete(ip);
}

function newCode() {
  for (;;) {
    let code = "";
    for (let i = 0; i < 5; i += 1) code += ROOM_ALPHABET[randomInt(ROOM_ALPHABET.length)];
    if (!rooms.has(code)) return code;
  }
}

const server = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size, sockets: wss.clients.size, region: process.env.REGION ?? "local" }));
    return;
  }
  res.writeHead(404).end();
});

const wss = new WebSocketServer({ noServer: true, maxPayload: LIMITS.payload });

function refuse(socket: Duplex, status: string) {
  socket.end(`HTTP/1.1 ${status}\r\nConnection: close\r\n\r\n`);
}

server.on("upgrade", (req, socket, head) => {
  if (new URL(req.url ?? "/", "http://realtime").pathname !== "/ws") {
    refuse(socket, "404 Not Found");
    return;
  }
  if (!originAllowed(req.headers.origin)) {
    refuse(socket, "403 Forbidden");
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => connect(ws, clientIp(req)));
});

function connect(ws: WebSocket, ip: string) {
  let room: Room | null = null;
  let alive = true;
  let windowStart = now();
  let count = 0;
  const peer: Peer = {
    send: (message: ServerMessage) => {
      if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(message));
    },
    close: (code, reason) => ws.close(code, reason),
  };
  const refuseWith = (message: ServerMessage, code: number, reason: string) => {
    peer.send(message);
    ws.close(code, reason);
  };
  if (wss.clients.size > LIMITS.sockets || (sockets.get(ip) ?? 0) >= LIMITS.socketsPerIp) {
    refuseWith({ k: "busy" }, 1013, "busy");
    return;
  }
  sockets.set(ip, (sockets.get(ip) ?? 0) + 1);
  ws.once("close", () => releaseSocket(ip));
  const beat = setInterval(() => {
    if (!alive) {
      ws.terminate();
      return;
    }
    alive = false;
    ws.ping();
  }, TIMING.heartbeatMs);
  ws.on("pong", () => {
    alive = true;
  });
  const enter = (target: Room, token: string | null) => {
    const seat = target.join(peer, token);
    if (seat === null) {
      refuseWith({ k: "full" }, 1000, "full");
      return;
    }
    room = target;
  };
  const handle = (raw: RawData) => {
    alive = true;
    const t = now();
    if (t - windowStart > 1000) {
      windowStart = t;
      count = 0;
    }
    count += 1;
    if (count > LIMITS.messagesPerSecond) {
      ws.close(1008, "rate");
      return;
    }
    let message: ClientMessage;
    try {
      message = JSON.parse(String(raw));
    } catch {
      return;
    }
    if (!message || typeof message !== "object") return;
    switch (message.k) {
      case "ping":
        peer.send({ k: "pong", t: Number(message.t) || 0, s: Math.round(now() * 10) / 10 });
        return;
      case "create": {
        if (room) return;
        if (!takeJoin(ip) || rooms.size >= LIMITS.rooms || roomsOf(ip) >= LIMITS.roomsPerIp) {
          refuseWith({ k: "busy" }, 1013, "busy");
          return;
        }
        const code = newCode();
        const created = new Room(code, now, createCoreRunner);
        rooms.set(code, created);
        owners.set(code, ip);
        enter(created, null);
        return;
      }
      case "join": {
        if (room) return;
        const code = parseRoomCode(typeof message.room === "string" ? message.room : null);
        if (!code) {
          refuseWith({ k: "gone" }, 1000, "gone");
          return;
        }
        if (!takeJoin(ip)) {
          refuseWith({ k: "busy" }, 1013, "busy");
          return;
        }
        const target = rooms.get(code);
        if (!target) {
          refuseWith({ k: "gone" }, 1000, "gone");
          return;
        }
        enter(target, typeof message.token === "string" && TOKEN.test(message.token) ? message.token : null);
        return;
      }
      case "start":
        room?.start(peer);
        return;
      case "ready":
        room?.ready(peer);
        return;
      case "pick": {
        const kid = kidOf(typeof message.kid === "string" ? message.kid : null);
        if (kid) room?.pick(peer, kid);
        return;
      }
      case "away":
        room?.away(peer, message.on === true);
        return;
      case "leave":
        room?.leave(peer);
        room = null;
        ws.close(1000, "leave");
        return;
      case "m":
        room?.input(peer, message.d);
        return;
      default:
        return;
    }
  };
  ws.on("message", handle);
  const done = () => {
    clearInterval(beat);
    room?.drop(peer);
    room = null;
  };
  ws.on("close", done);
  ws.on("error", done);
}

setInterval(() => {
  for (const [code, room] of rooms) {
    room.tick();
    if (room.expired()) {
      room.close();
      rooms.delete(code);
      owners.delete(code);
    }
  }
}, TIMING.tickMs);

setInterval(() => {
  const t = now();
  for (const [ip, bucket] of joins) if (t - bucket.at > 60000) joins.delete(ip);
}, 60000);

server.listen(PORT, "0.0.0.0", () => console.log(`realtime listening on ${PORT}`));
