import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const serverDir = join(here, "../../realtime/server");
const require = createRequire(join(serverDir, "package.json"));
type Socket = { readyState: number; send(text: string): void; close(): void; on(event: string, listener: (...args: never[]) => void): void };
const WebSocket = require("ws") as { new (url: string, options: object): Socket; OPEN: number };

const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i += 2) args.set(process.argv[i].replace(/^--/, ""), process.argv[i + 1]);
const PORT = Number(args.get("port") ?? 8790);
const LAG = Number(args.get("lag") ?? 0);
const JITTER = Number(args.get("jitter") ?? 0);
const ROUNDS = Number(args.get("rounds") ?? 2);
const URL = `ws://127.0.0.1:${PORT}/ws`;
const KIDS = ["deco", "bruno", "mila"];

type Row = number[];
type Snapshot = { s: 1; at: number; w: number; mt: number; heat: number; mode: string; f: Row[]; ack: Record<string, number> };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const delay = () => LAG + Math.random() * JITTER;
function ordered() {
  let last = 0;
  return (run: () => void) => {
    const at = Math.max(last, performance.now() + delay());
    last = at;
    setTimeout(run, at - performance.now());
  };
}

class Bot {
  ws: Socket | null = null;
  seat = -1;
  token: string | null = null;
  room = "";
  phase = "";
  roomState = { round: 0, host: 0, places: [] as number[], seats: [] as { present: boolean; human: boolean; kid: string | null; ready: boolean }[] };
  snap: Snapshot | null = null;
  seq = 0;
  press = 0;
  bytes = 0;
  snapshots = 0;
  snapGaps: number[] = [];
  lastSnapAt = 0;
  events = new Map<string, number>();
  ends: unknown[] = [];
  welcomes = 0;
  acks: number[] = [];
  timer: NodeJS.Timeout | null = null;
  inbox = ordered();
  outbox = ordered();

  name: string;
  kid: string;

  constructor(name: string, kid: string) {
    this.name = name;
    this.kid = kid;
  }

  connect(first: object) {
    return new Promise<void>((resolve, reject) => {
      const ws = new WebSocket(URL, { headers: { origin: "http://localhost:7802" } });
      this.ws = ws;
      ws.on("open", () => {
        this.send(first);
      });
      ws.on("message", (raw: Buffer) => {
        const text = String(raw);
        this.inbox(() => {
          this.bytes += text.length;
          const msg = JSON.parse(text);
          if (msg.k === "welcome") {
            this.welcomes += 1;
            this.seat = msg.seat;
            this.token = msg.token;
            this.room = msg.room;
            resolve();
          } else if (msg.k === "room") {
            this.roomState = msg;
            this.phase = msg.phase;
          } else if (msg.k === "m") this.onMatch(msg.d);
          else if (msg.k === "full" || msg.k === "gone" || msg.k === "busy") reject(new Error(msg.k));
        });
      });
      ws.on("error", reject);
    });
  }

  send(message: object) {
    const text = JSON.stringify(message);
    this.outbox(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) this.ws.send(text);
    });
  }

  onMatch(raw: unknown) {
    const d = raw as Snapshot & { t?: string; e: { e: string }[] };
    if (d.s === 1) {
      const now = performance.now();
      if (this.lastSnapAt) this.snapGaps.push(now - this.lastSnapAt);
      this.lastSnapAt = now;
      this.snap = d;
      this.snapshots += 1;
      if (d.ack[this.seat] !== undefined) this.acks.push(this.seq - d.ack[this.seat]);
      return;
    }
    if (d.t === "e") {
      for (const e of d.e) {
        this.events.set(e.e, (this.events.get(e.e) ?? 0) + 1);
        if (e.e === "end") this.ends.push(e);
      }
    }
  }

  drive() {
    this.timer = setInterval(() => {
      if (this.phase !== "playing" || !this.snap) return;
      const me = this.snap.f.find((r) => r[0] === KIDS.indexOf(this.kid));
      if (!me) return;
      const foe = this.snap.f.filter((r) => r !== me && r[6] === 1).sort((a, b) => Math.abs(a[2] - me[2]) - Math.abs(b[2] - me[2]))[0];
      this.seq += 1;
      if (this.seq % 45 === 0) this.press += 1;
      const my = foe ? Math.max(-1, Math.min(1, (foe[2] - me[2]) / 80)) : 0;
      const mx = foe ? Math.sign(foe[1] - me[1]) * (Math.abs(foe[1] - me[1]) > 520 ? 0.7 : -0.2) : 0;
      const aim = foe ? Math.atan2(foe[2] - me[2], foe[1] - me[1]) : 0;
      this.send({ k: "m", d: { t: "in", s0: this.seq, st: [[mx, my, this.press, aim, null]], lag: LAG } });
    }, 1000 / 60);
  }

  close() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.ws?.close();
  }
}

async function until(check: () => boolean, ms: number, label: string) {
  const end = performance.now() + ms;
  while (!check()) {
    if (performance.now() > end) throw new Error(`timeout: ${label}`);
    await sleep(20);
  }
}

const server = spawn(process.execPath, [join(serverDir, "dist/server.mjs")], { env: { ...process.env, PORT: String(PORT), JOINS_PER_MINUTE: "100" }, stdio: ["ignore", "pipe", "pipe"] });
let serverLog = "";
server.stdout.on("data", (d) => (serverLog += d));
server.stderr.on("data", (d) => (serverLog += d));

const report: Record<string, unknown> = { lag: LAG, jitter: JITTER };
const checks: [string, boolean][] = [];
const check = (name: string, ok: boolean) => checks.push([name, ok]);

try {
  await sleep(400);
  const a = new Bot("a", "deco");
  const b = new Bot("b", "mila");
  const c = new Bot("c", "bruno");
  await a.connect({ k: "create", token: null });
  await b.connect({ k: "join", room: a.room, token: null });
  await c.connect({ k: "join", room: a.room, token: null });
  check("three players seated", a.seat === 0 && b.seat === 1 && c.seat === 2);
  const fourth = new Bot("d", "deco");
  check("a fourth player finds the room full", await fourth.connect({ k: "join", room: a.room, token: null }).then(() => false, (error: Error) => error.message === "full"));
  fourth.close();
  a.send({ k: "pick", kid: "deco" });
  b.send({ k: "pick", kid: "mila" });
  c.send({ k: "pick", kid: "bruno" });
  a.drive();
  b.drive();
  c.drive();
  await sleep(1000);
  check("picking alone does not start the match", a.phase === "lobby");
  a.send({ k: "start" });
  const startedAt = performance.now();
  await until(() => a.phase === "playing", 8000, "first round starts");
  report.countdownMs = Math.round(performance.now() - startedAt);
  await until(() => a.phase === "result", 240000, "first round ends");
  report.round1Ms = Math.round(performance.now() - startedAt);
  check("end event reached everyone", a.ends.length === 1 && b.ends.length === 1 && c.ends.length === 1);
  check("places rank all three kids", (a.roomState?.places ?? []).length === 3);
  report.places = a.roomState?.places;
  check("snapshots flow", a.snapshots > 100 && b.snapshots > 100);
  const gaps = a.snapGaps.slice().sort((x, y) => x - y);
  report.snapGapP50 = Math.round(gaps[Math.floor(gaps.length / 2)]);
  report.snapGapP95 = Math.round(gaps[Math.floor(gaps.length * 0.95)]);
  const acks = a.acks.slice().sort((x, y) => x - y);
  report.unackedP50 = acks[Math.floor(acks.length / 2)];
  report.unackedP95 = acks[Math.floor(acks.length * 0.95)];
  report.kbPerSecond = Math.round((a.bytes / ((performance.now() - startedAt) / 1000)) / 102.4) / 10;
  report.events = Object.fromEntries([...a.events.entries()].sort((x, y) => y[1] - x[1]));
  check("throws and hits happened", (a.events.get("throw") ?? 0) > 5 && (a.events.get("hurt") ?? 0) > 0);

  if (ROUNDS > 1) {
    await sleep(1500);
    check("the next round waits for everyone", a.phase === "result");
    a.send({ k: "ready" });
    await sleep(600);
    check("one ready player is not enough", a.phase === "result" && a.roomState.seats[0].ready);
    b.send({ k: "ready" });
    await sleep(600);
    check("two of three ready is not enough", a.phase === "result" && a.roomState.seats[1].ready && !a.roomState.seats[2].ready);
    c.send({ k: "ready" });
    await until(() => a.phase === "playing" && a.roomState.round === 2, 8000, "rematch starts");
    check("rematch starts when all three are ready", true);
    await sleep(3000);
    const before = b.welcomes;
    const token = b.token;
    b.close();
    await sleep(300);
    await until(() => a.roomState.seats[1].present === false, 3000, "drop seen");
    check("drop seen by the other player", true);
    const back = new Bot("b2", "mila");
    back.seq = b.seq;
    await back.connect({ k: "join", room: a.room, token });
    back.drive();
    check("reconnect keeps the seat", back.seat === 1 && before === 1);
    await until(() => back.snapshots > 10, 3000, "snapshots after reconnect");
    check("snapshots after reconnect", true);
    back.send({ k: "away", on: true });
    await until(() => a.roomState.seats[1].present === false, 3000, "away seen");
    back.send({ k: "away", on: false });
    await until(() => a.roomState.seats[1].present === true, 3000, "back seen");
    check("away and back", true);
    await until(() => a.phase === "result" && a.roomState.round === 2, 240000, "second round ends");
    check("second round ends", true);
    a.send({ k: "ready" });
    a.send({ k: "start" });
    await until(() => a.phase === "playing" && a.roomState.round === 3, 8000, "third round starts");
    check("the host can start without waiting", true);
    await sleep(1000);
    back.send({ k: "leave" });
    await until(() => a.roomState.seats[1].human === false, 3000, "leave seen");
    check("leaving frees the seat at once", a.phase === "playing");
    const row = () => a.snap?.f.find((r) => r[0] === KIDS.indexOf("mila"));
    const from = row();
    await sleep(2000);
    const to = row();
    report.leftKidMoved = from && to ? Math.round(Math.hypot(to[1] - from[1], to[2] - from[2])) : null;
    check("the game plays the kid that left", Boolean(from && to && (from[6] !== 1 || Math.hypot(to[1] - from[1], to[2] - from[2]) > 20)));
    a.send({ k: "leave" });
    await sleep(300);
    check("the round goes on while one player is left", c.phase === "playing" && c.roomState.host === c.seat);
    c.send({ k: "leave" });
    await sleep(400);
    const e = new Bot("e", "bruno");
    await e.connect({ k: "join", room: a.room, token: null });
    await sleep(300);
    check("an empty room goes back to the lobby", e.phase === "lobby");
    check("the newcomer hosts with no kid picked", e.roomState.host === e.seat && e.roomState.seats[e.seat].kid === null);
    e.close();
    c.close();
    back.close();
  }
  a.close();
} catch (error) {
  check(String((error as Error).message), false);
} finally {
  server.kill();
}

report.checks = Object.fromEntries(checks);
console.log(JSON.stringify(report, null, 2));
if (serverLog.trim()) console.log(serverLog.trim().split("\n").slice(-5).join("\n"));
process.exit(checks.every(([, ok]) => ok) ? 0 : 1);
