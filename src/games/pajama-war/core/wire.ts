import { KIDS, type KidId } from "../config";
import type { Box } from "../nav";
import { FighterCore } from "./fighter";
import type { Match, MatchEvent } from "./match";
import type { PillowCore } from "./pillow";

export type FighterRow = [k: number, x: number, y: number, vx: number, vy: number, hp: number, alive: 0 | 1, facing: number, windupUntil: number, stunUntil: number, gloatUntil: number, throwPoseUntil: number, invulnUntil: number, readyAt: number, aim: number, special: 0 | 1, koAt: number, windupMs: number];

export type WireSnapshot = { s: 1; at: number; w: number; mt: number; heat: number; mode: string; f: FighterRow[]; ack: Record<number, number> };

export type WireEvent =
  | { e: "windup"; k: number; at: number; angle: number; ms: number }
  | { e: "steer"; k: number; angle: number }
  | { e: "gloat"; k: number; at: number; ms: number }
  | { e: "hurt"; k: number; at: number; dx: number; dy: number; by: number; power: number; damage: number; hp: number }
  | { e: "shove"; k: number; at: number; dx: number; dy: number }
  | { e: "trip"; k: number; at: number; ms: number }
  | { e: "bowl"; k: number; at: number; ms: number }
  | { e: "daze"; k: number; at: number; ms: number }
  | { e: "heat"; stage: 1 | 2 }
  | { e: "truce"; ks: number[] }
  | { e: "telegraph"; k: number; target: number }
  | { e: "throw"; id: number; k: number; at: number; x: number; y: number; vx: number; vy: number; angle: number; special: 0 | 1 }
  | { e: "regen"; k: number; hp: number }
  | { e: "down"; id: number; x: number; y: number }
  | { e: "shoved"; k: number }
  | { e: "wave"; x: number; y: number; owner: number; victim: number }
  | { e: "specialLost"; k: number }
  | { e: "bounce"; id: number; box: number; side: number; x: number; y: number; vx: number; vy: number; range: number; bounces: number }
  | { e: "blocked"; id: number; box: number; x: number; y: number }
  | { e: "blockedDone"; id: number; x: number; y: number }
  | { e: "ceiling"; id: number; x: number; y: number; z: number }
  | { e: "fortHit"; box: number; dir: number; owner: number; sag: 0 | 1 }
  | { e: "caveIn"; box: number; dir: number; x: number; y: number }
  | { e: "tripped"; k: number }
  | { e: "caveInDone"; by: number; ks: number[] }
  | { e: "giftLaunch"; box: number; id: number }
  | { e: "giftBump"; box: number; other: number; speed: number }
  | { e: "giftBlocked"; box: number }
  | { e: "giftStrike"; box: number; k: number; owner: number; vx: number }
  | { e: "giftStruck"; k: number; owner: number }
  | { e: "miss"; id: number; final: 0 | 1; near: number; foe: number; hit: 0 | 1 }
  | { e: "out"; id: number }
  | { e: "hit"; id: number; k: number; x: number; y: number; z: number }
  | { e: "hitDone"; id: number; k: number; x: number; y: number; z: number }
  | { e: "land"; owner: number; k: number; id: number; box: number; damage: number; ending: 0 | 1 }
  | { e: "landed"; owner: number; k: number; hp: number }
  | { e: "dazed"; k: number }
  | { e: "ko"; k: number; by: number }
  | { e: "special"; kind: "spawn" | "expire" | "grab"; x: number; y: number; by: number }
  | { e: "end"; places: number[] }
  | { e: "laugh"; laughed: 0 | 1 };

export type WireBatch = { t: "e"; at: number; e: WireEvent[] };

export const kidOfIndex = (k: number): KidId | null => KIDS[k] ?? null;
const ki = (f: FighterCore | null | undefined) => (f ? KIDS.indexOf(f.kid) : -1);

export function roundWire<T>(value: T): T {
  if (typeof value === "number") return (Number.isInteger(value) ? value : Math.round(value * 1000) / 1000) as T;
  if (Array.isArray(value)) return value.map(roundWire) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value)) out[key] = roundWire(v);
    return out as T;
  }
  return value;
}

export class WireFighter extends FighterCore {
  sink: ((event: WireEvent) => void) | null = null;

  private send(event: WireEvent) {
    this.sink?.(event);
  }

  private get k() {
    return KIDS.indexOf(this.kid);
  }

  requestThrow(t: number, angle: number, windup?: number) {
    if (!super.requestThrow(t, angle, windup)) return false;
    this.send({ e: "windup", k: this.k, at: t, angle: this.aim, ms: this.windupMs });
    return true;
  }

  steer(angle: number) {
    if (!this.windupUntil) return;
    const before = this.aim;
    super.steer(angle);
    if (before !== this.aim) this.send({ e: "steer", k: this.k, angle: this.aim });
  }

  gloat(t: number, ms: number) {
    if (!super.gloat(t, ms)) return false;
    this.send({ e: "gloat", k: this.k, at: t, ms });
    return true;
  }

  hurt(t: number, dirX: number, dirY: number, by: FighterCore | null, power = 1, damage = 1) {
    if (!super.hurt(t, dirX, dirY, by, power, damage)) return false;
    this.send({ e: "hurt", k: this.k, at: t, dx: dirX, dy: dirY, by: ki(by), power, damage, hp: this.hp });
    return true;
  }

  shove(t: number, dirX: number, dirY: number) {
    if (!this.alive) return;
    super.shove(t, dirX, dirY);
    this.send({ e: "shove", k: this.k, at: t, dx: dirX, dy: dirY });
  }

  trip(t: number, ms: number) {
    if (!super.trip(t, ms)) return false;
    this.send({ e: "trip", k: this.k, at: t, ms });
    return true;
  }

  bowl(t: number, ms: number) {
    if (!this.alive) return;
    super.bowl(t, ms);
    this.send({ e: "bowl", k: this.k, at: t, ms });
  }

  daze(t: number, ms: number) {
    if (!this.alive) return;
    super.daze(t, ms);
    this.send({ e: "daze", k: this.k, at: t, ms });
  }
}

export function fighterRow(f: FighterCore): FighterRow {
  return [ki(f), f.x, f.y, f.vx, f.vy, f.hp, f.alive ? 1 : 0, f.facing, f.windupUntil, f.stunUntil, f.gloatUntil, f.throwPoseUntil, f.invulnUntil, f.readyAt, f.aim, f.special ? 1 : 0, f.koAt, f.windupMs];
}

export function snapshot<F extends FighterCore, P extends PillowCore>(match: Match<F, P>, wall: number, ack: Record<number, number>): WireSnapshot {
  return roundWire({ s: 1 as const, at: match.t, w: wall, mt: match.matchTime, heat: match.heatStage, mode: match.mode, f: match.fighters.map(fighterRow), ack });
}

export function encodeEvent<F extends FighterCore, P extends PillowCore>(match: Match<F, P>, event: MatchEvent<F, P>): WireEvent | null {
  const box = (b: Box | null | undefined) => (b ? match.world.boxes.indexOf(b) : -1);
  const id = (p: P) => match.pillowId(p);
  switch (event.type) {
    case "clock":
      return null;
    case "regen":
      return { e: "regen", k: ki(event.f), hp: event.f.hp };
    case "heat":
      return { e: "heat", stage: event.stage };
    case "truce":
      return { e: "truce", ks: event.foes.map(ki) };
    case "telegraph":
      return { e: "telegraph", k: ki(event.f), target: ki(event.target) };
    case "throw": {
      const p = event.p;
      return { e: "throw", id: id(p), k: ki(event.f), at: match.t, x: p.x, y: p.y, vx: p.vx, vy: p.vy, angle: event.angle, special: event.special ? 1 : 0 };
    }
    case "pillowDown":
      return { e: "down", id: id(event.p), x: event.p.x, y: event.p.y };
    case "shoved":
      return { e: "shoved", k: ki(event.f) };
    case "wave":
      return { e: "wave", x: event.x, y: event.y, owner: ki(event.owner), victim: ki(event.victim) };
    case "specialLost":
      return { e: "specialLost", k: ki(event.f) };
    case "bounce": {
      const p = event.p;
      return { e: "bounce", id: id(p), box: event.index, side: event.side, x: event.x, y: event.y, vx: p.vx, vy: p.vy, range: p.range, bounces: p.bounces };
    }
    case "blocked":
      return { e: "blocked", id: id(event.p), box: box(event.box), x: event.x, y: event.y };
    case "blockedDone":
      return { e: "blockedDone", id: id(event.p), x: event.x, y: event.y };
    case "ceiling":
      return { e: "ceiling", id: id(event.p), x: event.p.x, y: event.p.y, z: event.p.z };
    case "fortHit":
      return { e: "fortHit", box: box(event.box), dir: event.dir, owner: ki(event.owner), sag: event.sag ? 1 : 0 };
    case "caveIn":
      return { e: "caveIn", box: box(event.box), dir: event.dir, x: event.x, y: event.y };
    case "tripped":
      return { e: "tripped", k: ki(event.f) };
    case "caveInDone":
      return { e: "caveInDone", by: ki(event.by), ks: event.tripped.map(ki) };
    case "giftLaunch":
      return { e: "giftLaunch", box: box(event.box), id: id(event.p) };
    case "giftBump":
      return { e: "giftBump", box: box(event.event.box), other: box(event.event.other), speed: event.event.speed };
    case "giftBlocked":
      return { e: "giftBlocked", box: box(event.box) };
    case "giftStrike":
      return { e: "giftStrike", box: box(event.box), k: ki(event.f), owner: ki(event.owner), vx: event.vx };
    case "giftStruck":
      return { e: "giftStruck", k: ki(event.f), owner: ki(event.owner) };
    case "miss": {
      const p = event.p;
      return { e: "miss", id: id(p), final: event.final ? 1 : 0, near: ki(p.nearHuman), foe: ki(p.nearFoe), hit: p.hitSomeone ? 1 : 0 };
    }
    case "out":
      return { e: "out", id: id(event.p) };
    case "hit":
      return { e: "hit", id: id(event.p), k: ki(event.f), x: event.p.x, y: event.p.y, z: event.p.z };
    case "land": {
      const source = event.source;
      return { e: "land", owner: ki(event.owner), k: ki(event.f), id: source.kind === "pillow" ? id(source.p) : -1, box: source.kind === "gift" ? box(source.box) : -1, damage: event.damage, ending: event.ending ? 1 : 0 };
    }
    case "landed":
      return { e: "landed", owner: ki(event.owner), k: ki(event.f), hp: event.f.hp };
    case "hitDone":
      return { e: "hitDone", id: id(event.p), k: ki(event.f), x: event.p.x, y: event.p.y, z: event.p.z };
    case "dazed":
      return { e: "dazed", k: ki(event.f) };
    case "ko":
      return { e: "ko", k: ki(event.f), by: ki(event.by) };
    case "special": {
      const ev = event.event;
      return { e: "special", kind: ev.kind, x: ev.at.x, y: ev.at.y, by: ev.kind === "grab" ? ki(ev.by as FighterCore) : -1 };
    }
    case "end":
      return { e: "end", places: event.places.map(ki) };
    case "laugh":
      return { e: "laugh", laughed: event.laughed ? 1 : 0 };
  }
}
