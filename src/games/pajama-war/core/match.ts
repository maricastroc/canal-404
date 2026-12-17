import type { ArenaDef } from "../arenas";
import { BODY, ESCALATE, FOOT, FORT, GIFT, GLOAT, H, HP, PILLOW, REST_PAUSE, W } from "../config";
import { giftCenter, launchGift, moveTo, shove, type GiftEvent } from "../gifts";
import { firstTallHit, resolveBody, separateBodies, type Box } from "../nav";
import { SPECIAL, SpecialSpawner, type SpecialEvent } from "../special";
import { Brain, type BrainView } from "./brain";
import type { FighterCore, FighterHooks } from "./fighter";
import { clamp } from "./math";
import type { PillowCore } from "./pillow";
import { fortStage, type ArenaWorld } from "./world";

export type MatchMode = "attract" | "intro" | "play" | "over";

export type MatchRules = { hurtbox: number; end: "solo" | "last-human"; laugh: "host" | "sim" };

export const SOLO_RULES: MatchRules = { hurtbox: 1, end: "solo", laugh: "host" };

export const ONLINE_RULES: MatchRules = { hurtbox: 0.9, end: "last-human", laugh: "sim" };

export const LAUGH_DELAY = 450;

export const HIDE_MS = 8000;
export const KO_FLIGHT = 640;
export const CAMP = { reach: 90, ms: 3600, gap: 0.3 };
const PIN = { x: FOOT.rx + 12, y: FOOT.ry + 12 };

export type LandSource<P> = { kind: "pillow"; p: P } | { kind: "gift"; box: Box };

export type MatchEvent<F extends FighterCore, P extends PillowCore> =
  | { type: "clock" }
  | { type: "heat"; stage: 1 | 2 }
  | { type: "truce"; foes: F[] }
  | { type: "telegraph"; f: F; target: F }
  | { type: "throw"; f: F; p: P; special: boolean; angle: number }
  | { type: "regen"; f: F }
  | { type: "pillowDown"; p: P }
  | { type: "shoved"; f: F }
  | { type: "wave"; x: number; y: number; owner: F; victim: F | null; touchedPlayer: boolean }
  | { type: "specialLost"; f: F }
  | { type: "bounce"; p: P; index: number; x: number; y: number; side: number }
  | { type: "blocked"; p: P; box: Box; x: number; y: number }
  | { type: "blockedDone"; p: P; x: number; y: number }
  | { type: "ceiling"; p: P }
  | { type: "fortHit"; box: Box; dir: number; owner: F; sag: boolean }
  | { type: "caveIn"; box: Box; dir: number; x: number; y: number }
  | { type: "tripped"; f: F }
  | { type: "caveInDone"; by: F; tripped: F[]; playerTripped: boolean }
  | { type: "giftLaunch"; box: Box; p: P }
  | { type: "giftBump"; event: Extract<GiftEvent, { kind: "bump" }> }
  | { type: "giftBlocked"; box: Box }
  | { type: "giftStrike"; box: Box; f: F; owner: F; vx: number }
  | { type: "giftStruck"; f: F; owner: F }
  | { type: "miss"; p: P; final: boolean }
  | { type: "out"; p: P }
  | { type: "hit"; p: P; f: F }
  | { type: "hitDone"; p: P; f: F }
  | { type: "land"; owner: F; f: F; source: LandSource<P>; damage: number; ending: boolean }
  | { type: "landed"; owner: F; f: F }
  | { type: "dazed"; f: F }
  | { type: "ko"; f: F; by: F }
  | { type: "special"; event: NonNullable<SpecialEvent> }
  | { type: "end"; won: boolean; others: F[]; places: F[] }
  | { type: "laugh"; laughed: boolean };

export type PillowFate =
  | { kind: "bounce"; box: Box; side: number; x: number; y: number }
  | { kind: "blocked"; box: Box; x: number; y: number }
  | { kind: "ceiling" }
  | { kind: "out" };

export function pillowFate(world: ArenaWorld, p: PillowCore, px: number, py: number): PillowFate | null {
  if (!p.special) {
    const blk = firstTallHit(world.boxes, px, py, p.x, p.y);
    if (blk) {
      const x = px + (p.x - px) * blk.t;
      const y = py + (p.y - py) * blk.t;
      if (blk.box.bouncy && p.bounces < 1) return { kind: "bounce", box: blk.box, side: blk.side, x, y };
      return { kind: "blocked", box: blk.box, x, y };
    }
  }
  if (p.y < world.def.bounds.y0 - 70) return { kind: "ceiling" };
  if (p.x < 20 || p.x > W - 20 || p.y > H + 30) return { kind: "out" };
  return null;
}

export const aiWindupFor = (ai: number) => Math.round(130 + (1 - ai) * 240);

export function pillowOrigin(f: FighterCore, angle: number) {
  return { x: f.x + Math.cos(angle) * 34, y: f.y + 6 };
}

export function prepareFighter(f: FighterCore, def: ArenaDef, attract: boolean) {
  f.facing = f.x < W / 2 ? 1 : -1;
  const rest = Math.round(def.rest * (f.isPlayer ? f.stats.rest : 1));
  f.rest = attract ? 0 : f.isPlayer ? Math.max(rest, f.stats.windup + f.stats.cooldown + REST_PAUSE) : rest;
}

export type MatchControl<F> = (f: F, t: number) => { mx: number; my: number };

export type MatchOptions<F extends FighterCore, P extends PillowCore> = {
  world: ArenaWorld;
  fighters: F[];
  mode: MatchMode;
  rng: () => number;
  ai: number;
  makePillow: (owner: F, x: number, y: number, angle: number, speedMul: number, special: boolean) => P;
  emit: (event: MatchEvent<F, P>) => void;
  rules?: MatchRules;
};

export class Match<F extends FighterCore, P extends PillowCore> {
  readonly world: ArenaWorld;
  readonly fighters: F[];
  readonly player: F | null;
  readonly humans: F[];
  readonly rules: MatchRules;
  readonly brains = new Map<F, Brain>();
  private readonly ai: number;
  readonly targets = new Map<F, F | null>();
  readonly spawner: SpecialSpawner | null;
  readonly attract: boolean;
  readonly aiWindup: number;
  readonly aiSpeed: number;
  readonly aiGap: number;
  mode: MatchMode;
  pillows: P[] = [];
  t = 0;
  matchTime = 0;
  heatStage = 0;
  truce = false;
  camp = { x: 0, y: 0, since: 0 };
  readonly koOrder: F[] = [];
  places: F[] = [];
  private readonly safe = new Map<F, number>();
  private readonly engaged = new Map<F, number>();
  private laughAt = -1;
  private nextPillowId = 1;
  private readonly rng: () => number;
  private readonly makePillow: MatchOptions<F, P>["makePillow"];
  private readonly emit: MatchOptions<F, P>["emit"];
  private readonly giftEvents: GiftEvent[] = [];
  private readonly ids = new Map<P, number>();
  private readonly hooks = new Map<F, FighterHooks>();

  constructor(options: MatchOptions<F, P>) {
    const { world, fighters, mode } = options;
    this.world = world;
    this.fighters = fighters;
    this.mode = mode;
    this.attract = mode === "attract";
    this.rng = options.rng;
    this.makePillow = options.makePillow;
    this.emit = options.emit;
    const def = world.def;
    this.aiWindup = aiWindupFor(def.ai);
    this.aiSpeed = 0.86 + def.ai * 0.1;
    this.aiGap = Math.round(760 - def.ai * 400);
    this.rules = options.rules ?? SOLO_RULES;
    this.ai = options.ai;
    this.humans = fighters.filter((f) => f.isPlayer);
    this.player = this.humans.length === 1 ? this.humans[0] : null;
    this.spawner = !this.attract && def.specialSpots ? new SpecialSpawner(def.specialSpots) : null;
    for (const f of fighters) {
      if (!f.isPlayer) this.brains.set(f, new Brain(f, options.ai, world, this.rng));
      this.hooks.set(f, { release: (angle) => this.release(f, angle), regen: () => this.emit({ type: "regen", f }) });
    }
  }

  step(dt: number, control: MatchControl<F>) {
    const active = this.mode === "play" || this.mode === "attract" || this.mode === "over";
    if (active) this.t += dt * 1000;
    const t = this.t;
    if (this.mode === "play") {
      this.matchTime += dt * 1000;
      this.emit({ type: "clock" });
      this.escalate();
      if (this.laughAt >= 0 && this.t >= this.laughAt) {
        this.laughAt = -1;
        this.emit({ type: "laugh", laughed: this.laugh() });
      }
    }
    const heat = this.mode === "play" ? clamp((this.matchTime - ESCALATE.heat) / (ESCALATE.final - ESCALATE.heat), 0, 1) : 0;
    if (!active) return;
    const warm = this.mode === "play" ? clamp(this.matchTime / 15000, 0, 1) : 1;
    const safeAt = new Map(this.safe);
    const view: BrainView = { fighters: this.fighters, pillows: this.pillows, room: this.world, heat, warm, windup: this.attract ? PILLOW.windup : this.aiWindup, safeUntil: (body) => safeAt.get(body as F) ?? 0, targets: this.targets as Map<FighterCore, FighterCore | null>, hider: this.watchHiding(t), special: this.spawner?.spot ?? null, camper: this.watchCamping(t) };
    for (const f of this.fighters) {
      if (!f.alive) {
        f.update(t, dt, 0, 0);
        continue;
      }
      let mx = 0;
      let my = 0;
      if (f.isPlayer && !this.brains.has(f)) {
        if (this.mode === "play") {
          const input = control(f, t);
          mx = input.mx;
          my = input.my;
        }
      } else if (this.mode !== "over") {
        const brain = this.brains.get(f)!;
        const out = brain.think(t, view);
        mx = out.mx;
        my = out.my;
        const windup = (this.attract ? PILLOW.windup : this.aiWindup) + (f.special ? SPECIAL.windup : 0);
        const target = out.target as F | null;
        if (out.angle !== null && f.requestThrow(t, out.angle, windup) && target && target.isPlayer) {
          this.safe.set(target, t + this.aiWindup + this.aiGap * (view.camper ? CAMP.gap : 1));
          this.emit({ type: "telegraph", f, target });
        }
      }
      f.update(t, dt, mx, my, this.hooks.get(f));
      this.resolve(f);
    }
    this.updateGifts(t, dt);
    separateBodies(this.fighters.filter((f) => f.alive));
    for (const f of this.fighters) if (f.alive) this.resolve(f);
    this.updatePillows(t, dt);
    if (this.mode === "play") this.updateSpecial();
  }

  get playerSafeUntil() {
    return this.player ? (this.safe.get(this.player) ?? 0) : 0;
  }

  get engagedAt() {
    return this.player ? (this.engaged.get(this.player) ?? 0) : 0;
  }

  set engagedAt(t: number) {
    for (const f of this.humans) this.engaged.set(f, t);
  }

  safeUntil(f: F) {
    return this.safe.get(f) ?? 0;
  }

  pillowId(p: P) {
    return this.ids.get(p) ?? 0;
  }

  laugh() {
    if (this.mode !== "play") return false;
    let laughed = false;
    for (const f of this.fighters) if (!f.isPlayer && f.alive && f.gloat(this.t, GLOAT.laugh)) laughed = true;
    return laughed;
  }

  resolve(f: F) {
    resolveBody(f, this.world.def.bounds, this.world.solid);
  }

  private release(f: F, angle: number) {
    const { x: ox, y: oy } = pillowOrigin(f, angle);
    const special = f.special;
    const p = this.makePillow(f, ox, oy, angle, f.isPlayer ? 1 : this.aiSpeed, special);
    this.ids.set(p, this.nextPillowId++);
    this.pillows.push(p);
    if (special) {
      f.special = false;
      this.spawner?.used(this.matchTime);
    }
    this.emit({ type: "throw", f, p, special, angle });
  }

  private escalate() {
    if (this.heatStage === 0 && this.matchTime >= ESCALATE.heat) {
      this.heatStage = 1;
      for (const f of this.fighters) f.regenScale = 1.7;
      if (this.rules.laugh === "sim") this.laughAt = this.t + LAUGH_DELAY;
      this.emit({ type: "heat", stage: 1 });
    } else if (this.heatStage === 1 && this.matchTime >= ESCALATE.final) {
      this.heatStage = 2;
      for (const f of this.fighters) f.regenScale = 0;
      this.emit({ type: "heat", stage: 2 });
    }
  }

  private watchHiding(t: number) {
    const p = this.player;
    const foes = this.fighters.filter((f) => f.alive && !f.isPlayer);
    const hiding = this.mode === "play" && Boolean(p?.alive) && foes.length === 2 && t - (p ? (this.engaged.get(p) ?? 0) : 0) > HIDE_MS;
    if (hiding && !this.truce) this.emit({ type: "truce", foes });
    this.truce = hiding;
    return hiding ? p : null;
  }

  private watchCamping(t: number) {
    const p = this.player;
    if (!this.world.gifts || !p?.alive || this.mode !== "play") return null;
    if (Math.hypot(p.x - this.camp.x, p.y - this.camp.y) > CAMP.reach) this.camp = { x: p.x, y: p.y, since: t };
    return t - this.camp.since > CAMP.ms ? p : null;
  }

  private updateSpecial() {
    const spawner = this.spawner;
    if (!spawner) return;
    const event = spawner.update(this.matchTime, this.fighters);
    if (event) this.emit({ type: "special", event });
  }

  private wave(x: number, y: number, owner: F, victim: F | null) {
    const t = this.t;
    const { rx, ry } = SPECIAL.wave;
    let touchedPlayer = owner.isPlayer;
    for (const f of this.fighters) {
      if (!f.alive || f === owner || f === victim) continue;
      const dx = (f.x - x) / rx;
      const dy = (f.y - y) / ry;
      if (dx * dx + dy * dy > 1) continue;
      f.shove(t, f.x - x || 1, f.y - y);
      if (f.isPlayer) touchedPlayer = true;
      this.emit({ type: "shoved", f });
    }
    this.emit({ type: "wave", x, y, owner, victim, touchedPlayer });
  }

  private updatePillows(t: number, dt: number) {
    const arena = this.world.def;
    for (const p of this.pillows) {
      if (!p.alive || !p.flying) continue;
      const px = p.x;
      const py = p.y;
      p.update(dt);
      if (!p.flying) {
        this.emit({ type: "pillowDown", p });
        if (p.special && !this.attract) this.wave(p.x, p.y, p.owner as F, null);
        this.missed(p, true);
        continue;
      }
      let hit = false;
      const hx = BODY.rx * (p.special ? SPECIAL.hit : 1);
      const hy = BODY.ry * (p.special ? SPECIAL.hit : 1);
      for (const f of this.mode === "over" ? [] : this.fighters) {
        if (!f.alive || f === p.owner || p.z < 8) continue;
        const k = f.isPlayer ? this.rules.hurtbox : 1;
        const dx = (p.x - f.x) / (hx * k);
        const dy = (p.y - f.y) / (hy * k);
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) {
          const relevant = f.isPlayer || p.owner.isPlayer;
          const nx = (p.x - f.x) / (hx * 1.5);
          const ny = (p.y - f.y) / (hy * 2.8);
          if (relevant && nx * nx + ny * ny < 1) {
            if (f.isPlayer) {
              p.nearPlayer = true;
              p.nearHuman = f;
            } else p.nearFoe = f;
          } else if (relevant && (f.isPlayer ? p.nearHuman === f : p.nearFoe === f)) {
            this.missed(p, false);
            p.nearPlayer = false;
            p.nearHuman = null;
            p.nearFoe = null;
          }
          continue;
        }
        if (t < f.invulnUntil) continue;
        const held = f.special;
        if (f.hurt(t, p.vx, p.vy, p.owner, p.special ? SPECIAL.knock : 1)) {
          if (held && !f.alive) {
            this.spawner?.lost(this.matchTime);
            this.emit({ type: "specialLost", f });
          }
          this.onHit(p, f);
          hit = true;
          break;
        }
      }
      if (hit) continue;
      const fate = pillowFate(this.world, p, px, py);
      if (!fate) continue;
      if (fate.kind === "bounce") {
        p.bounce(fate.side, fate.x, fate.y);
        this.emit({ type: "bounce", p, index: fate.box.index, x: fate.x, y: fate.y, side: fate.side });
        continue;
      }
      if (fate.kind === "blocked") {
        this.emit({ type: "blocked", p, box: fate.box, x: fate.x, y: fate.y });
        if (fate.box.fort) this.hitFort(fate.box, p);
        if (fate.box.gift) this.hitGift(fate.box, p);
        this.emit({ type: "blockedDone", p, x: fate.x, y: fate.y });
        p.stop(fate.x, fate.y, p.z);
        this.missed(p, true);
        continue;
      }
      if (fate.kind === "ceiling") {
        this.emit({ type: "ceiling", p });
        if (p.special && !this.attract) this.wave(p.x, arena.bounds.y0, p.owner as F, null);
        p.stop(p.x, p.y, p.z);
        this.missed(p, true);
        continue;
      }
      this.missed(p, true);
      p.kill();
      this.emit({ type: "out", p });
    }
    this.pillows = this.pillows.filter((p) => p.alive);
  }

  private missed(p: P, final: boolean) {
    if (p.owner.isPlayer && p.nearFoe) this.engaged.set(p.owner as F, this.t);
    this.emit({ type: "miss", p, final });
  }

  private hitGift(box: Box, p: P) {
    launchGift(box, p.vx, p.vy, p.owner, shove(p.owner.stats.pillow));
    if (p.owner.isPlayer) this.engaged.set(p.owner as F, this.t);
    this.emit({ type: "giftLaunch", box, p });
  }

  private clearFallen(t: number) {
    for (const f of this.fighters) if (!f.alive && t - f.koAt > KO_FLIGHT) this.resolve(f);
  }

  private updateGifts(t: number, dt: number) {
    const floor = this.world.gifts;
    if (!floor) return;
    this.clearFallen(t);
    if (!floor.busy) return;
    const events = this.giftEvents;
    events.length = 0;
    floor.step(dt, this.fighters, events);
    for (const event of events) {
      if (event.kind === "strike") this.strike(t, event.box, event.body as F, event.vx, event.vy);
      else if (event.kind === "bump") this.emit({ type: "giftBump", event });
      else this.settleGift(event.box);
    }
  }

  private settleGift(box: Box) {
    const nav = this.world.nav;
    const stuck = () => {
      nav.refresh();
      return this.fighters.filter((f) => f.alive && !nav.reachable(f.x, f.y));
    };
    const now = stuck();
    const origin = box.gift?.trail[0];
    if (!this.world.gifts || !origin || !now.length) return;
    const settled = giftCenter(box);
    moveTo(box, origin);
    const before = stuck();
    moveTo(box, settled);
    const pinned = (f: F) => f.x > box.x0 - PIN.x && f.x < box.x1 + PIN.x && f.y > box.y0 - PIN.y && f.y < box.y1 + PIN.y;
    const trapped = (list: F[]) => list.some((f) => pinned(f) || !before.includes(f));
    if (trapped(now)) this.world.gifts.retreat(box, () => !trapped(stuck()));
    nav.refresh();
  }

  private strike(t: number, box: Box, f: F, vx: number, vy: number) {
    const gift = box.gift!;
    const owner = gift.by as F;
    const before = f.hp;
    if (this.mode === "over" || t < f.invulnUntil || !f.hurt(t, vx, vy, owner, GIFT.knock, GIFT.damage)) {
      gift.vx *= 0.3;
      gift.vy *= 0.3;
      gift.spent = true;
      this.emit({ type: "giftBlocked", box });
      return;
    }
    gift.spent = true;
    gift.vx *= 0.22;
    gift.vy *= 0.22;
    f.bowl(t, GIFT.stun);
    this.emit({ type: "giftStrike", box, f, owner, vx });
    owner.hits += 1;
    if (owner.isPlayer) this.engaged.set(owner, this.t);
    this.land(owner, f, { kind: "gift", box }, Math.min(GIFT.damage, before));
    this.emit({ type: "giftStruck", f, owner });
    if (!f.alive) this.onKo(f, owner);
  }

  private hitFort(box: Box, p: P) {
    const fort = box.fort!;
    if (this.attract || fort.hp <= 0) return;
    const before = fortStage(fort);
    fort.hp -= 1;
    if (p.owner.isPlayer) this.engaged.set(p.owner as F, this.t);
    const dir = Math.sign(p.vx) || 1;
    if (fort.hp <= 0) this.caveIn(box, dir, p.owner as F);
    else this.emit({ type: "fortHit", box, dir, owner: p.owner as F, sag: fortStage(fort) !== before });
  }

  private caveIn(box: Box, dir: number, by: F) {
    box.tall = false;
    const cx = (box.x0 + box.x1) / 2;
    const cy = box.y1;
    this.emit({ type: "caveIn", box, dir, x: cx, y: cy });
    let playerTripped = false;
    const tripped: F[] = [];
    for (const f of this.fighters) {
      if (!f.alive) continue;
      const dx = Math.max(box.x0 - f.x, 0, f.x - box.x1) / FORT.reachX;
      const dy = Math.max(box.y0 - f.y, 0, f.y - box.y1) / FORT.reachY;
      if (dx * dx + dy * dy > 1) continue;
      if (!f.trip(this.t, FORT.trip)) continue;
      tripped.push(f);
      this.emit({ type: "tripped", f });
      if (f.isPlayer) playerTripped = true;
    }
    this.emit({ type: "caveInDone", by, tripped, playerTripped });
    if (tripped.length && this.mode === "play") {
      const near = (f: F) => Math.hypot(f.x - cx, f.y - cy);
      const laugher = this.fighters.filter((f) => f.alive && !f.isPlayer && !tripped.includes(f) && near(f) < GLOAT.reach).sort((a, b) => near(a) - near(b))[0];
      laugher?.gloat(this.t, GLOAT.laugh);
    }
  }

  private onHit(p: P, f: F) {
    const owner = p.owner as F;
    owner.hits += 1;
    if (owner.isPlayer) this.engaged.set(owner, this.t);
    this.emit({ type: "hit", p, f });
    p.hitSomeone = true;
    this.land(owner, f, { kind: "pillow", p }, 1);
    p.stop(p.x, p.y, p.z);
    this.emit({ type: "hitDone", p, f });
    if (p.special) {
      this.wave(f.x, f.y, owner, f);
      if (f.alive && !this.attract) {
        f.daze(this.t, SPECIAL.daze);
        this.emit({ type: "dazed", f });
      }
    }
    if (!this.attract && !f.alive) this.onKo(f, owner);
  }

  private land(owner: F, f: F, source: LandSource<P>, damage: number) {
    if (f.isPlayer) this.safe.set(f, Math.max(this.safe.get(f) ?? 0, this.t + 1000));
    const ending = !this.attract && this.mode === "play" && !f.alive && (f.isPlayer || this.fighters.every((o) => o === f || o.isPlayer || !o.alive));
    this.emit({ type: "land", owner, f, source, damage, ending });
    if (!this.attract && this.mode === "play" && !owner.isPlayer && owner.alive && owner !== f && this.rng() < GLOAT.chance[owner.kid] + (f.alive ? 0 : 0.35)) owner.gloat(this.t, GLOAT.ms);
    if (this.attract) {
      if (f.hp < 4) f.hp = HP;
      return;
    }
    this.emit({ type: "landed", owner, f });
  }

  autopilot(f: F) {
    if (!f.isPlayer || this.brains.has(f)) return;
    this.brains.set(f, new Brain(f, this.ai, this.world, this.rng));
    this.checkEnd();
  }

  private onKo(f: F, by: F) {
    by.kos += 1;
    this.koOrder.push(f);
    this.emit({ type: "ko", f, by });
    this.checkEnd();
  }

  private checkEnd() {
    if (this.mode !== "play") return;
    if (this.rules.end === "last-human") {
      const alive = this.fighters.filter((f) => f.alive);
      if (alive.length > 1 && alive.some((f) => f.isPlayer && !this.brains.has(f))) return;
      this.end(false, alive);
      return;
    }
    const p = this.player!;
    const others = this.fighters.filter((f) => f !== p && f.alive);
    if (!p.alive) this.end(false, others);
    else if (others.length === 0) this.end(true, []);
  }

  private end(won: boolean, others: F[]) {
    this.mode = "over";
    for (const f of this.fighters) {
      f.vx = 0;
      f.vy = 0;
      f.cancelThrow();
    }
    const alive = this.fighters.filter((f) => f.alive);
    this.places = [...alive.sort((a, b) => b.hp - a.hp), ...[...this.koOrder].reverse()];
    this.emit({ type: "end", won, others, places: this.places });
  }
}
