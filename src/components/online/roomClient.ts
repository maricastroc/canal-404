import type { KidId } from "@/games/pajama-war/config";
import { SEAT_KEY_PREFIX, type ClientMessage, type OnlineSession, type RoomState, type ServerMessage } from "@/games/pajama-war/online/protocol";

export type RoomFailure = "gone" | "full" | "busy" | "down" | "lost" | "moved";

export type RoomStatus = { kind: "connecting" } | { kind: "open" } | { kind: "reconnecting" } | { kind: "failed"; reason: RoomFailure };

export type RoomTarget = { create: true } | { join: string };

export type RoomWelcome = { room: string; seat: number; created: boolean; returning: boolean; first: boolean };

type Listener<T> = (value: T) => void;

const OPEN_TIMEOUT_MS = 6000;
const RETRY_MS = [800, 2400, 5000];
const PING_MS = 2000;
const HIDDEN_RECONNECT_MS = 1000;
const SAMPLES = 12;

function seatKey(room: string) {
  return `${SEAT_KEY_PREFIX}${room}`;
}

function readSeat(room: string) {
  try {
    const saved = JSON.parse(localStorage.getItem(seatKey(room)) ?? "null") as { token?: unknown; expiresAt?: unknown } | null;
    if (saved && typeof saved.token === "string" && typeof saved.expiresAt === "number" && saved.expiresAt > Date.now()) return saved.token;
    localStorage.removeItem(seatKey(room));
  } catch {}
  return null;
}

function writeSeat(room: string, token: string, expiresAt: number) {
  try {
    localStorage.setItem(seatKey(room), JSON.stringify({ token, expiresAt }));
  } catch {}
}

function forgetSeat(room: string) {
  try {
    localStorage.removeItem(seatKey(room));
  } catch {}
}

export function pruneSeats() {
  try {
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const key = localStorage.key(i);
      if (key?.startsWith(SEAT_KEY_PREFIX)) readSeat(key.slice(SEAT_KEY_PREFIX.length));
    }
  } catch {}
}

export class RoomClient implements OnlineSession {
  private ws: WebSocket | null = null;
  private code = "";
  private seatIndex = -1;
  private current: RoomState | null = null;
  private token: string | null = null;
  private welcomed = false;
  private failures = 0;
  private retryTimer = 0;
  private openTimer = 0;
  private pingTimer = 0;
  private hiddenAt = 0;
  private stopped = false;
  private failed = false;
  private offset = 0;
  private synced = false;
  private samples: { rtt: number; offset: number }[] = [];
  private medianRtt = 0;
  private readonly matchListeners = new Set<Listener<unknown>>();
  private readonly roomListeners = new Set<Listener<RoomState>>();

  constructor(
    private readonly url: string,
    private target: RoomTarget,
    private readonly onStatus: Listener<RoomStatus>,
    private readonly onWelcome: Listener<RoomWelcome>,
  ) {
    if ("join" in target) {
      this.code = target.join;
      this.token = readSeat(target.join);
    }
    document.addEventListener("visibilitychange", this.onVisibility);
    window.addEventListener("pageshow", this.onPageShow);
    window.addEventListener("pagehide", this.onPageHide);
    window.addEventListener("online", this.onOnline);
    this.connect();
  }

  get room() {
    return this.code;
  }

  get seat() {
    return this.seatIndex;
  }

  get state() {
    return this.current;
  }

  get joined() {
    return this.welcomed;
  }

  send(payload: unknown) {
    this.write({ k: "m", d: payload });
  }

  start() {
    this.write({ k: "start" });
  }

  ready() {
    this.write({ k: "ready" });
  }

  pick(kid: KidId) {
    this.write({ k: "pick", kid });
  }

  onMatch(listener: Listener<unknown>) {
    this.matchListeners.add(listener);
    return () => {
      this.matchListeners.delete(listener);
    };
  }

  onRoom(listener: Listener<RoomState>) {
    this.roomListeners.add(listener);
    return () => {
      this.roomListeners.delete(listener);
    };
  }

  serverNow() {
    return performance.now() + this.offset;
  }

  rtt() {
    return this.medianRtt;
  }

  retry() {
    if (this.stopped) return;
    this.failed = false;
    this.failures = 0;
    this.connect();
  }

  leave() {
    this.write({ k: "leave" });
    if (this.code) forgetSeat(this.code);
    this.dispose();
  }

  dispose() {
    this.stopped = true;
    document.removeEventListener("visibilitychange", this.onVisibility);
    window.removeEventListener("pageshow", this.onPageShow);
    window.removeEventListener("pagehide", this.onPageHide);
    window.removeEventListener("online", this.onOnline);
    this.clearTimers();
    this.drop();
    this.matchListeners.clear();
    this.roomListeners.clear();
  }

  private write(message: ClientMessage) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(message));
  }

  private clearTimers() {
    window.clearTimeout(this.retryTimer);
    window.clearTimeout(this.openTimer);
    window.clearInterval(this.pingTimer);
  }

  private drop() {
    const old = this.ws;
    this.ws = null;
    if (!old) return;
    old.onopen = null;
    old.onmessage = null;
    old.onclose = null;
    old.onerror = null;
    try {
      old.close();
    } catch {}
  }

  private connect() {
    if (this.stopped) return;
    this.clearTimers();
    this.drop();
    this.onStatus({ kind: this.welcomed ? "reconnecting" : "connecting" });
    let ws: WebSocket;
    try {
      ws = new WebSocket(this.url);
    } catch {
      this.fail("down");
      return;
    }
    this.ws = ws;
    this.openTimer = window.setTimeout(() => {
      if (this.ws === ws && ws.readyState === WebSocket.CONNECTING) this.lost(ws, 1006);
    }, OPEN_TIMEOUT_MS);
    ws.onopen = () => {
      window.clearTimeout(this.openTimer);
      this.samples = [];
      this.write("join" in this.target ? { k: "join", room: this.target.join, token: this.token } : { k: "create", token: null });
      this.ping();
      this.pingTimer = window.setInterval(() => this.ping(), PING_MS);
    };
    ws.onmessage = (event) => {
      if (this.ws !== ws) return;
      try {
        this.receive(JSON.parse(String(event.data)) as ServerMessage);
      } catch {}
    };
    ws.onclose = (event) => this.lost(ws, event.code);
  }

  private lost(ws: WebSocket, code: number) {
    if (this.ws !== ws || this.stopped) return;
    this.clearTimers();
    this.drop();
    if (code === 1013) {
      this.fail("busy");
      return;
    }
    if (code === 4000) {
      this.fail("moved");
      return;
    }
    if (code === 4001) {
      this.fail("lost");
      return;
    }
    if (this.failures >= RETRY_MS.length) {
      this.fail(this.welcomed ? "lost" : "down");
      return;
    }
    const wait = RETRY_MS[this.failures];
    this.failures += 1;
    this.onStatus({ kind: this.welcomed ? "reconnecting" : "connecting" });
    this.retryTimer = window.setTimeout(() => this.connect(), wait);
  }

  private fail(reason: RoomFailure) {
    this.failed = true;
    this.clearTimers();
    this.drop();
    this.onStatus({ kind: "failed", reason });
  }

  private ping() {
    this.write({ k: "ping", t: performance.now() });
  }

  private receive(message: ServerMessage) {
    switch (message.k) {
      case "pong": {
        const now = performance.now();
        const rtt = Math.max(0, now - message.t);
        this.samples.push({ rtt, offset: message.s + rtt / 2 - now });
        if (this.samples.length > SAMPLES) this.samples.shift();
        const best = this.samples.reduce((a, b) => (b.rtt < a.rtt ? b : a));
        this.offset = this.synced ? this.offset + (best.offset - this.offset) * 0.3 : best.offset;
        const sorted = this.samples.map((s) => s.rtt).sort((a, b) => a - b);
        this.medianRtt = sorted[Math.floor(sorted.length / 2)];
        this.synced = true;
        return;
      }
      case "welcome": {
        const created = "create" in this.target;
        const returning = !created && this.token !== null && this.token === message.token;
        this.code = message.room;
        this.seatIndex = message.seat;
        this.token = message.token;
        this.target = { join: message.room };
        this.failures = 0;
        writeSeat(message.room, message.token, message.expiresAt);
        const first = !this.welcomed;
        this.welcomed = true;
        this.onStatus({ kind: "open" });
        this.onWelcome({ room: message.room, seat: message.seat, created, returning, first });
        return;
      }
      case "full":
        this.fail(this.token ? "lost" : "full");
        if (this.token && this.code) forgetSeat(this.code);
        return;
      case "gone":
        if (this.code) forgetSeat(this.code);
        this.fail("gone");
        return;
      case "busy":
        this.fail("busy");
        return;
      case "room":
        this.current = message;
        for (const listener of this.roomListeners) listener(message);
        return;
      case "m":
        for (const listener of this.matchListeners) listener(message.d);
        return;
      default:
        return;
    }
  }

  private readonly onVisibility = () => {
    if (document.visibilityState === "hidden") {
      this.hiddenAt = performance.now();
      this.write({ k: "away", on: true });
      return;
    }
    const away = this.hiddenAt ? performance.now() - this.hiddenAt : 0;
    this.hiddenAt = 0;
    if (!this.welcomed || this.stopped || this.failed) return;
    if (away > HIDDEN_RECONNECT_MS || this.ws?.readyState !== WebSocket.OPEN) {
      this.failures = 0;
      this.connect();
      return;
    }
    this.write({ k: "away", on: false });
  };

  private readonly onPageShow = (event: PageTransitionEvent) => {
    if (!event.persisted || !this.welcomed || this.stopped || this.failed) return;
    this.failures = 0;
    this.connect();
  };

  private readonly onPageHide = (event: PageTransitionEvent) => {
    if (event.persisted || !this.welcomed || this.stopped) return;
    this.leave();
  };

  private readonly onOnline = () => {
    if (!this.welcomed || this.stopped || this.failed || this.ws?.readyState === WebSocket.OPEN) return;
    this.failures = 0;
    this.connect();
  };
}
