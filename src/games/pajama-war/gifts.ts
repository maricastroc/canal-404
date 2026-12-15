import { FOOT, GIFT } from "./config";
import { segmentEntry, type Box, type Point, type Rect } from "./nav";

export type GiftBody = Point & { alive: boolean };
export type GiftEvent = { kind: "strike"; box: Box; body: GiftBody; vx: number; vy: number } | { kind: "bump"; box: Box; other: Box | null; speed: number } | { kind: "settle"; box: Box };
export type Slide = { x: number; y: number; length: number; body: GiftBody | null };

const TRAIL_GAP = 24;
const REST = 12;

const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

const touches = (box: Rect, body: Point) => body.x > box.x0 - FOOT.rx * GIFT.reach && body.x < box.x1 + FOOT.rx * GIFT.reach && body.y > box.y0 - FOOT.ry * GIFT.reach && body.y < box.y1 + FOOT.ry * GIFT.reach;

export const giftCenter = (box: Rect): Point => ({ x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2 });

export function giftReach(power: number) {
  return (GIFT.speed * power) ** 2 / (2 * GIFT.drag);
}

export function strikeReach(power: number) {
  return Math.max(0, ((GIFT.speed * power) ** 2 - GIFT.strike ** 2) / (2 * GIFT.drag));
}

export function floorOf(bounds: Rect): Rect {
  return { x0: bounds.x0 - GIFT.side, y0: bounds.y0 - GIFT.back, x1: bounds.x1 + GIFT.side, y1: bounds.y1 + GIFT.front };
}

function shift(box: Rect, dx: number, dy: number) {
  box.x0 += dx;
  box.x1 += dx;
  box.y0 += dy;
  box.y1 += dy;
}

export function moveTo(box: Rect, at: Point) {
  const c = giftCenter(box);
  shift(box, at.x - c.x, at.y - c.y);
}

export function launchGift(box: Box, dx: number, dy: number, by: object, force = 1) {
  const gift = box.gift!;
  const len = Math.hypot(dx, dy) || 1;
  const speed = GIFT.speed * gift.power * force;
  gift.vx = (dx / len) * speed;
  gift.vy = (dy / len) * speed;
  gift.by = by;
  gift.spent = false;
  gift.launches += 1;
  gift.trail.length = 0;
  gift.trail.push(giftCenter(box));
}

export const shove = (pillow: number) => 1 + (pillow - 1) * GIFT.momentum;

export function moving(box: Box) {
  return Boolean(box.gift && (box.gift.vx || box.gift.vy));
}

export class GiftFloor {
  readonly gifts: Box[];
  private readonly limits: Rect;

  constructor(
    private readonly solid: readonly Box[],
    bounds: Rect,
  ) {
    this.gifts = solid.filter((b) => b.gift);
    this.limits = floorOf(bounds);
  }

  get busy() {
    return this.gifts.some(moving);
  }

  private blocked(box: Box): Box | "edge" | null {
    const l = this.limits;
    if (box.x0 < l.x0 || box.x1 > l.x1 || box.y0 < l.y0 || box.y1 > l.y1) return "edge";
    for (const other of this.solid) if (other !== box && overlaps(box, other)) return other;
    return null;
  }

  private slide(box: Box, axis: "x" | "y", d: number, events: GiftEvent[]) {
    const gift = box.gift!;
    if (axis === "x") shift(box, d, 0);
    else shift(box, 0, d);
    const hit = this.blocked(box);
    if (!hit) return;
    if (axis === "x") shift(box, -d, 0);
    else shift(box, 0, -d);
    const speed = Math.hypot(gift.vx, gift.vy);
    const v = axis === "x" ? gift.vx : gift.vy;
    const other = hit === "edge" ? null : hit;
    const pass = v * GIFT.pass;
    if (other?.gift && Math.abs(pass) > REST) {
      const next = other.gift;
      if (!moving(other)) {
        next.trail.length = 0;
        next.trail.push(giftCenter(other));
        next.vx = 0;
        next.vy = 0;
      }
      if (axis === "x") next.vx = pass;
      else next.vy = pass;
      next.by = gift.by;
      next.spent = false;
      next.launches += 1;
    }
    const keep = other?.gift ? 0.12 : -GIFT.rebound;
    if (axis === "x") gift.vx = v * keep;
    else gift.vy = v * keep;
    events.push({ kind: "bump", box, other, speed });
  }

  step(dt: number, bodies: readonly GiftBody[], events: GiftEvent[]) {
    for (const box of this.gifts) {
      const gift = box.gift!;
      if (!gift.vx && !gift.vy) continue;
      const speed = Math.hypot(gift.vx, gift.vy);
      const parts = Math.max(1, Math.ceil((speed * dt) / GIFT.step));
      const h = dt / parts;
      for (let i = 0; i < parts; i += 1) {
        if (gift.vx) this.slide(box, "x", gift.vx * h, events);
        if (gift.vy) this.slide(box, "y", gift.vy * h, events);
        this.strike(box, bodies, events);
      }
      const at = giftCenter(box);
      const last = gift.trail[gift.trail.length - 1];
      if (!last || Math.hypot(at.x - last.x, at.y - last.y) >= TRAIL_GAP) gift.trail.push(at);
      const now = Math.hypot(gift.vx, gift.vy);
      const next = now - GIFT.drag * dt;
      if (next > REST) {
        gift.vx *= next / now;
        gift.vy *= next / now;
        continue;
      }
      gift.vx = 0;
      gift.vy = 0;
      events.push({ kind: "settle", box });
    }
  }

  private strike(box: Box, bodies: readonly GiftBody[], events: GiftEvent[]) {
    const gift = box.gift!;
    if (gift.spent || Math.hypot(gift.vx, gift.vy) < GIFT.strike) return;
    const c = giftCenter(box);
    for (const body of bodies) {
      if (!body.alive || body === gift.by || !touches(box, body)) continue;
      if ((body.x - c.x) * gift.vx + (body.y - c.y) * gift.vy <= 0) continue;
      events.push({ kind: "strike", box, body, vx: gift.vx, vy: gift.vy });
      return;
    }
  }

  retreat(box: Box, free: () => boolean) {
    const trail = box.gift!.trail;
    const settled = giftCenter(box);
    while (trail.length) {
      moveTo(box, trail.pop()!);
      if (!this.blocked(box) && free()) return true;
    }
    moveTo(box, settled);
    return false;
  }

  predict(box: Box, dx: number, dy: number, bodies: readonly GiftBody[], by: object | null, reach = giftReach(box.gift!.power)): Slide {
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const c = giftCenter(box);
    const hw = (box.x1 - box.x0) / 2;
    const hh = (box.y1 - box.y0) / 2;
    const ex = c.x + ux * reach;
    const ey = c.y + uy * reach;
    const l = this.limits;
    let k = 1;
    if (ex < l.x0 + hw) k = Math.min(k, (l.x0 + hw - c.x) / (ex - c.x));
    if (ex > l.x1 - hw) k = Math.min(k, (l.x1 - hw - c.x) / (ex - c.x));
    if (ey < l.y0 + hh) k = Math.min(k, (l.y0 + hh - c.y) / (ey - c.y));
    if (ey > l.y1 - hh) k = Math.min(k, (l.y1 - hh - c.y) / (ey - c.y));
    for (const other of this.solid) {
      if (other === box) continue;
      const t = segmentEntry(c.x, c.y, ex, ey, other.x0 - hw, other.y0 - hh, other.x1 + hw, other.y1 + hh);
      if (t >= 0) k = Math.min(k, t);
    }
    k = Math.max(0, k);
    let body: GiftBody | null = null;
    let at = k;
    const most = Math.min(k, 1 - GIFT.strike ** 2 / (2 * GIFT.drag) / reach);
    for (const b of bodies) {
      if (!b.alive || b === by || (b.x - c.x) * ux + (b.y - c.y) * uy <= 0) continue;
      const w = hw + FOOT.rx * GIFT.reach;
      const h = hh + FOOT.ry * GIFT.reach;
      const inside = Math.abs(b.x - c.x) < w && Math.abs(b.y - c.y) < h;
      const t = inside ? 0 : segmentEntry(c.x, c.y, ex, ey, b.x - w, b.y - h, b.x + w, b.y + h);
      if (t < 0 || t > most || t > at) continue;
      at = t;
      body = b;
    }
    return { x: c.x + ux * reach * at, y: c.y + uy * reach * at, length: reach * at, body };
  }
}
