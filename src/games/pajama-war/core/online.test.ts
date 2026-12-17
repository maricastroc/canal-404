import { describe, expect, it } from "vitest";
import { ARENAS } from "../arenas";
import type { KidId } from "../config";
import { Match, ONLINE_RULES, prepareFighter } from "./match";
import { OnlineControl } from "./online";
import { PillowCore } from "./pillow";
import { seeded } from "./rng";
import { encodeEvent, WireFighter, type WireEvent } from "./wire";
import { ArenaWorld } from "./world";

const SEATS: { kid: KidId; human: boolean }[] = [
  { kid: "deco", human: true },
  { kid: "mila", human: true },
  { kid: "bruno", human: false },
];

function setup(seed: number) {
  const world = new ArenaWorld(ARENAS[0]);
  const log: WireEvent[] = [];
  const fighters = SEATS.map((seat, i) => {
    const [x, y] = world.def.spawns[i];
    const f = new WireFighter(seat.kid, seat.human, x, y);
    prepareFighter(f, world.def, false);
    f.sink = (event) => log.push(event);
    return f;
  });
  const match: Match<WireFighter, PillowCore> = new Match<WireFighter, PillowCore>({
    world,
    fighters,
    mode: "play",
    rng: seeded(seed),
    ai: world.def.ai,
    rules: ONLINE_RULES,
    makePillow: (owner, x, y, angle, speedMul, special) => new PillowCore(owner, x, y, angle, speedMul, special),
    emit: (event) => {
      const wire = encodeEvent(match, event);
      if (wire) log.push(wire);
    },
  });
  return { match, fighters, log };
}

function play(seed: number) {
  const { match, fighters, log } = setup(seed);
  const control = new OnlineControl<WireFighter>();
  for (let frame = 0; frame < 60 * 240 && match.mode !== "over"; frame += 1) {
    const now = frame * (1000 / 60);
    fighters.forEach((f, i) => {
      if (!f.isPlayer) return;
      const foe = fighters.find((o) => o !== f && o.alive);
      const aim = foe ? Math.atan2(foe.y - f.y, foe.x - f.x) : 0;
      const step = { seq: frame, mx: foe ? Math.sign(foe.x - f.x) * 0.6 : 0, my: Math.sin(frame / (40 + i * 7)), press: Math.floor(frame / (50 + i * 11)), aim, steer: null };
      control.set(f, { steps: [step], lag: 60 }, now);
    });
    match.step(1 / 60, (f, t) => control.control(f, t, now));
  }
  return { match, log };
}

describe("online match on the shared core", () => {
  it("replays the same match from the same seed", () => {
    const a = play(42);
    const b = play(42);
    expect(a.match.mode).toBe("over");
    expect(JSON.stringify(b.log)).toBe(JSON.stringify(a.log));
  });

  it("ends when no human stands and ranks every kid", () => {
    const { match, log } = play(7);
    expect(match.places).toHaveLength(3);
    const end = log.find((e) => e.e === "end");
    expect(end).toBeDefined();
    expect(log.some((e) => e.e === "windup")).toBe(true);
    expect(log.some((e) => e.e === "hurt")).toBe(true);
  });

  it("lets the game play the kid of someone who left", () => {
    const { match, fighters } = setup(3);
    const idle = () => ({ mx: 0, my: 0 });
    for (let frame = 0; frame < 30; frame += 1) match.step(1 / 60, idle);
    const [deco, mila] = fighters;
    const from = { x: mila.x, y: mila.y };
    match.autopilot(mila);
    for (let frame = 0; frame < 180; frame += 1) match.step(1 / 60, idle);
    expect(match.mode).toBe("play");
    expect(Math.hypot(mila.x - from.x, mila.y - from.y)).toBeGreaterThan(20);
    match.autopilot(deco);
    expect(match.mode).toBe("over");
  });
});
