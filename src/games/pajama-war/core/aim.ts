import { BODY, PILLOW } from "../config";
import { giftReach, moving, shove } from "../gifts";
import { FLOOR_Y, traceReaches, traceShot } from "../nav";
import type { FighterCore } from "./fighter";
import { wrapAngle } from "./math";
import type { ArenaWorld } from "./world";

export type Aim<F extends FighterCore = FighterCore> = { angle: number; target: F | null; x: number; y: number; free: boolean };

export function angleTo(p: FighterCore, x: number, y: number) {
  return Math.atan2((y - p.y) / 0.86, x - p.x);
}

export function led(p: FighterCore, o: FighterCore) {
  const k = (Math.hypot(o.x - p.x, o.y - p.y) / (PILLOW.speed * p.stats.pillow)) * 0.55;
  return { x: o.x + o.vx * k, y: o.y + o.vy * k };
}

export function bankAim<F extends FighterCore>(world: ArenaWorld, fighters: readonly F[], p: F, angle: number): Aim<F> | null {
  if (p.special) return null;
  const ox = p.x + Math.cos(angle) * 34;
  const oy = p.y + 6;
  const trace = traceShot(ox, oy, angle, world.boxes, world.def.bounds, { range: PILLOW.range });
  const bounce = trace.bounce;
  if (!bounce) return null;
  let best: F | null = null;
  let bestD = Infinity;
  for (const o of fighters) {
    if (o === p || !o.alive || !traceReaches(trace, o.x, o.y, BODY.rx, BODY.ry, bounce.at)) continue;
    const d = Math.hypot(o.x - bounce.x, o.y - bounce.y);
    if (d < bestD) {
      bestD = d;
      best = o;
    }
  }
  if (!best) return null;
  const reach = PILLOW.range * 0.92;
  return { angle, target: best, x: ox + Math.cos(angle) * reach, y: oy + Math.sin(angle) * reach * FLOOR_Y, free: false };
}

export function giftAim<F extends FighterCore>(world: ArenaWorld, fighters: readonly F[], p: F, angle: number): Aim<F> | null {
  const floor = world.gifts;
  if (!floor) return null;
  const ox = p.x + Math.cos(angle) * 34;
  const oy = p.y + 6;
  const trace = traceShot(ox, oy, angle, world.boxes, world.def.bounds, { range: PILLOW.range });
  if (!trace.box?.gift || moving(trace.box)) return null;
  const foe = floor.predict(trace.box, Math.cos(angle), Math.sin(angle) * FLOOR_Y, fighters, p, giftReach(trace.box.gift!.power * shove(p.stats.pillow))).body as F | null;
  if (!foe) return null;
  const direct = traceShot(p.x, oy, angleTo(p, foe.x, foe.y), world.boxes, world.def.bounds, { range: Math.hypot(foe.x - p.x, foe.y - p.y) });
  if (direct.end !== "block") return null;
  const reach = PILLOW.range * 0.92;
  return { angle, target: foe, x: ox + Math.cos(angle) * reach, y: oy + Math.sin(angle) * reach * FLOOR_Y, free: false };
}

export function manualAim<F extends FighterCore>(world: ArenaWorld, fighters: readonly F[], p: F, angle: number): Aim<F> {
  const bank = bankAim(world, fighters, p, angle) ?? giftAim(world, fighters, p, angle);
  if (bank) return bank;
  let best: F | null = null;
  let bestDiff = 0.2;
  for (const o of fighters) {
    if (o === p || !o.alive || Math.hypot(o.x - p.x, o.y - p.y) > PILLOW.range * 1.02) continue;
    const diff = Math.abs(wrapAngle(angleTo(p, o.x, o.y) - angle));
    if (diff < bestDiff) {
      bestDiff = diff;
      best = o;
    }
  }
  if (best) {
    const q = led(p, best);
    return { angle: angleTo(p, q.x, q.y), target: best, x: best.x, y: best.y, free: false };
  }
  const reach = PILLOW.range * 0.92;
  return { angle, target: null, x: p.x + Math.cos(angle) * reach, y: p.y + Math.sin(angle) * reach * 0.86, free: true };
}

export function pickedAim<F extends FighterCore>(p: F, picked: F, lead: boolean): Aim<F> | null {
  if (Math.hypot(picked.x - p.x, picked.y - p.y) >= PILLOW.range * 1.05) return null;
  const q = lead ? led(p, picked) : picked;
  return { angle: angleTo(p, q.x, q.y), target: picked, x: picked.x, y: picked.y, free: false };
}

export function pointerAim<F extends FighterCore>(world: ArenaWorld, fighters: readonly F[], p: F, aimX: number, aimY: number, lead: boolean): Aim<F> {
  const gx = aimX;
  const gy = aimY + PILLOW.lift;
  const raw = angleTo(p, gx, gy);
  const bank = bankAim(world, fighters, p, raw) ?? giftAim(world, fighters, p, raw);
  if (bank) return bank;
  let best: F | null = null;
  let bestScore = Infinity;
  for (const o of fighters) {
    if (o === p || !o.alive || Math.hypot(o.x - p.x, o.y - p.y) > PILLOW.range * 1.02) continue;
    const cursor = Math.hypot(aimX - o.x, aimY - (o.y - 100));
    const diff = Math.abs(wrapAngle(angleTo(p, o.x, o.y) - raw));
    if (cursor > 130 && diff > 0.2) continue;
    const score = cursor + diff * 400;
    if (score < bestScore) {
      bestScore = score;
      best = o;
    }
  }
  if (best) {
    const q = lead ? led(p, best) : best;
    return { angle: angleTo(p, q.x, q.y), target: best, x: best.x, y: best.y, free: false };
  }
  return { angle: raw, target: null, x: gx, y: gy, free: true };
}

export function assistTarget<F extends FighterCore>(fighters: readonly F[], p: F, mx: number, my: number) {
  let best: F | null = null;
  let bestScore = Infinity;
  const scores = new Map<F, number>();
  let fx = mx;
  let fy = my;
  if (!fx && !fy) {
    fx = p.facing;
    fy = 0;
  }
  const fa = Math.atan2(fy, fx);
  for (const o of fighters) {
    if (o === p || !o.alive) continue;
    const d = Math.hypot(o.x - p.x, o.y - p.y);
    if (d > PILLOW.range * 1.05) continue;
    const diff = Math.abs(wrapAngle(Math.atan2(o.y - p.y, o.x - p.x) - fa));
    const score = d * (1 + diff * 0.55) * (d > PILLOW.range * 0.85 ? 1.6 : 1);
    scores.set(o, score);
    if (score < bestScore) {
      bestScore = score;
      best = o;
    }
  }
  return { best, score: bestScore, scores };
}

export function assistAim<F extends FighterCore>(fighters: readonly F[], p: F, mx: number, my: number, lock: F | null, lead: boolean): Aim<F> {
  const found = assistTarget(fighters, p, mx, my);
  let target = found.best;
  const keep = lock && lock.alive && Math.hypot(lock.x - p.x, lock.y - p.y) < PILLOW.range * 1.05 ? lock : null;
  if (keep && target && keep !== target && (found.scores.get(keep) ?? Infinity) < found.score * 1.3) target = keep;
  if (target) {
    const q = lead ? led(p, target) : target;
    return { angle: angleTo(p, q.x, q.y), target, x: target.x, y: target.y, free: false };
  }
  const angle = mx || my ? Math.atan2(my, mx) : p.facing > 0 ? 0 : Math.PI;
  return { angle, target: null, x: p.x + Math.cos(angle) * 400, y: p.y + Math.sin(angle) * 400 * 0.86, free: true };
}
