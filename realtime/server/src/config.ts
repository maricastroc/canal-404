const number = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const env = process.env;

export const PORT = number(env.PORT, 8080);

export const TRUST_PROXY = env.TRUST_PROXY === "1";

export const ALLOWED_ORIGINS = (env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

export const LIMITS = {
  rooms: number(env.MAX_ROOMS, 200),
  sockets: number(env.MAX_SOCKETS, 600),
  socketsPerIp: number(env.MAX_SOCKETS_PER_IP, 8),
  roomsPerIp: number(env.MAX_ROOMS_PER_IP, 6),
  payload: 2048,
  messagesPerSecond: 90,
  joinsPerMinute: number(env.JOINS_PER_MINUTE, 20),
};

export const TIMING = {
  tickMs: 1000 / 60,
  heartbeatMs: 3000,
  claimAfterMs: 3000,
  seatHoldMs: number(env.SEAT_HOLD_MS, 60000),
  emptyRoomMs: number(env.EMPTY_ROOM_MS, 10 * 60000),
  maxRoomMs: number(env.MAX_ROOM_MS, 3 * 3600000),
  countdownMs: 3000,
};

export { HUMANS_PER_ROOM } from "@/games/pajama-war/online/protocol";
