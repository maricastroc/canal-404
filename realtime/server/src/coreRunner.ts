import { ARENAS } from "@/games/pajama-war/arenas";
import { Match, ONLINE_RULES, prepareFighter } from "@/games/pajama-war/core/match";
import { ONLINE_LEVEL, OnlineControl, readIntent } from "@/games/pajama-war/core/online";
import { PillowCore } from "@/games/pajama-war/core/pillow";
import { seeded } from "@/games/pajama-war/core/rng";
import { encodeEvent, roundWire, snapshot, WireFighter, type WireEvent } from "@/games/pajama-war/core/wire";
import { ArenaWorld } from "@/games/pajama-war/core/world";
import type { MatchFactory } from "./match";

const TICK_MS = 1000 / 60;
const SNAPSHOT_EVERY = 2;
const MAX_STEPS = 8;
export const END_HOLD = 2600;

export const createCoreRunner: MatchFactory = (output) => {
  let match: Match<WireFighter, PillowCore> | null = null;
  let control: OnlineControl<WireFighter> | null = null;
  let fighters: WireFighter[] = [];
  let last = 0;
  let steps = 0;
  let pending: WireEvent[] = [];
  let endedAt = -1;
  let clock = 0;
  const flush = () => {
    if (!pending.length) return;
    output.broadcast(roundWire({ t: "e", at: match!.t, e: pending }));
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
      control = new OnlineControl<WireFighter>();
      created.engagedAt = 0;
      last = now;
      clock = now;
      steps = 0;
      endedAt = -1;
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
    release(seat) {
      const f = fighters[seat];
      if (f && match) match.autopilot(f);
    },
    tick(now) {
      if (!match || !control) return;
      const run = control;
      clock = now;
      let guard = 0;
      while (now - last >= TICK_MS && guard < MAX_STEPS && (endedAt < 0 || now - endedAt < END_HOLD)) {
        last += TICK_MS;
        guard += 1;
        match.step(TICK_MS / 1000, (f, t) => run.control(f, t, now));
        steps += 1;
        if (endedAt < 0 && match.mode === "over") endedAt = now;
        flush();
        if (steps % SNAPSHOT_EVERY === 0) sendSnapshot();
      }
      if (guard === MAX_STEPS) last = now;
    },
    over() {
      return endedAt >= 0 && clock - endedAt >= END_HOLD;
    },
    places() {
      return match ? match.places.map((f) => fighters.indexOf(f)) : [];
    },
  };
};
