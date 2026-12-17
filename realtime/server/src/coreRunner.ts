import { ARENAS } from "@/games/pajama-war/arenas";
import { KIDS, type KidId } from "@/games/pajama-war/config";
import { Match, ONLINE_RULES, prepareFighter } from "@/games/pajama-war/core/match";
import { OnlineControl, type AimIntent, type Intent } from "@/games/pajama-war/core/online";
import { PillowCore } from "@/games/pajama-war/core/pillow";
import { seeded } from "@/games/pajama-war/core/rng";
import { encodeEvent, snapshot, WireFighter, type WireEvent } from "@/games/pajama-war/core/wire";
import { ArenaWorld } from "@/games/pajama-war/core/world";
import type { MatchFactory } from "./match";

export const ONLINE_LEVEL = 0;
const TICK_MS = 1000 / 60;
const SNAPSHOT_EVERY = 2;
const MAX_STEPS = 8;

const finite = (value: unknown, fallback = 0) => (typeof value === "number" && Number.isFinite(value) ? value : fallback);
const isKid = (value: unknown): value is KidId => typeof value === "string" && (KIDS as string[]).includes(value);

function readAim(value: unknown): AimIntent {
  const aim = (value ?? {}) as Record<string, unknown>;
  if (aim.kind === "manual") return { kind: "manual", angle: finite(aim.angle) };
  if (aim.kind === "point") return { kind: "point", x: finite(aim.x), y: finite(aim.y) };
  if (aim.kind === "pick" && isKid(aim.kid)) return { kind: "pick", kid: aim.kid };
  return { kind: "assist", lock: isKid(aim.lock) ? aim.lock : null };
}

export function readIntent(payload: unknown): Intent | null {
  const p = (payload ?? {}) as Record<string, unknown>;
  if (p.t !== "in") return null;
  return {
    seq: Math.max(0, Math.floor(finite(p.seq))),
    mx: Math.max(-1, Math.min(1, finite(p.mx))),
    my: Math.max(-1, Math.min(1, finite(p.my))),
    hold: p.hold === true,
    press: Math.floor(finite(p.press)),
    tap: Math.floor(finite(p.tap)),
    shot: typeof p.shot === "number" && Number.isFinite(p.shot) ? p.shot : null,
    aim: readAim(p.aim),
    steer: typeof p.steer === "number" && Number.isFinite(p.steer) ? p.steer : null,
    lag: Math.max(0, Math.min(400, finite(p.lag))),
  };
}

export const createCoreRunner: MatchFactory = (output) => {
  let match: Match<WireFighter, PillowCore> | null = null;
  let control: OnlineControl<WireFighter, PillowCore> | null = null;
  let fighters: WireFighter[] = [];
  let last = 0;
  let steps = 0;
  let pending: WireEvent[] = [];
  const flush = () => {
    if (!pending.length) return;
    output.broadcast({ t: "e", e: pending });
    pending = [];
  };
  const sendSnapshot = () => {
    if (!match || !control) return;
    const ack: Record<number, number> = {};
    fighters.forEach((f, seat) => {
      if (f.isPlayer) ack[seat] = control!.ack(f);
    });
    output.broadcast(snapshot(match, last, ack));
  };
  return {
    start(seats, seed, now) {
      const world = new ArenaWorld(ARENAS[ONLINE_LEVEL]);
      fighters = seats.map((seat, index) => {
        const [x, y] = world.def.spawns[index];
        const f = new WireFighter(seat.kid, seat.human, x, y);
        prepareFighter(f, world.def, false);
        f.sink = (event) => pending.push(event);
        return f;
      });
      const created = new Match<WireFighter, PillowCore>({
        world,
        fighters,
        mode: "play",
        rng: seeded(seed),
        ai: world.def.ai,
        rules: ONLINE_RULES,
        makePillow: (owner, x, y, angle, speedMul, special) => new PillowCore(owner, x, y, angle, speedMul, special),
        emit: (event) => {
          const wire = encodeEvent(created, event);
          if (wire) pending.push(wire);
        },
      });
      match = created;
      control = new OnlineControl(created);
      created.engagedAt = 0;
      last = now;
      steps = 0;
      sendSnapshot();
    },
    input(seat, payload, now) {
      const f = fighters[seat];
      const intent = readIntent(payload);
      if (!f || !f.isPlayer || !intent || !control) return;
      control.set(f, intent, now);
    },
    presence(seat, present, now) {
      const f = fighters[seat];
      if (!f || present || !control) return;
      control.set(f, null, now);
    },
    tick(now) {
      if (!match || !control) return;
      const run = control;
      let guard = 0;
      while (now - last >= TICK_MS && guard < MAX_STEPS && match.mode !== "over") {
        last += TICK_MS;
        guard += 1;
        match.step(TICK_MS / 1000, (f, t) => run.control(f, t, now));
        steps += 1;
        flush();
        if (steps % SNAPSHOT_EVERY === 0) sendSnapshot();
      }
      if (guard === MAX_STEPS) last = now;
      if (match.mode === "over") {
        flush();
        sendSnapshot();
      }
    },
    over() {
      return match?.mode === "over";
    },
    places() {
      return match ? match.places.map((f) => fighters.indexOf(f)) : [];
    },
  };
};
