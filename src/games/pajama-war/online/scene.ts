import * as Phaser from "phaser";
import { CSS } from "@/games/kit/colors";
import { ARENAS } from "../arenas";
import { KID_INFO, KIDS } from "../config";
import { manualAim } from "../core/aim";
import { FighterCore } from "../core/fighter";
import { aiWindupFor, pillowFate, pillowOrigin, prepareFighter, type MatchEvent, type MatchMode } from "../core/match";
import { ONLINE_LEVEL, ONLINE_STEP, packIntent, type InputStep } from "../core/online";
import type { FighterRow, WireBatch, WireEvent, WireSnapshot } from "../core/wire";
import { resolveBody } from "../nav";
import { SPECIAL } from "../special";
import { loadArenaArt } from "../scenes/BootScene";
import type { Fighter } from "../scenes/fighter";
import { Pillow } from "../scenes/pillows";
import type { PresenterState } from "../view/presenter";
import { StageScene, type StageSeat } from "../view/stage";
import type { OnlineSession, RoomState } from "./protocol";

export const ONLINE_SCENE = "online";

const MAX_STEPS = 30;
const SMOOTH = 16;
const ERROR_DECAY = 12;
const SNAP_PX = 160;
const AHEAD_MAX = 0.15;
const CATCH_UP_MAX = 0.25;
const CLOCK_SNAP = 250;
const WATCH = { holdMs: 1500, cardMs: 700, cardFor: 1900, stayMs: 600000 };

type Net = { x: number; y: number; vx: number; vy: number; at: number };
type Pending = { at: number; confirmed: boolean; releasedAt: number };
type Ev = MatchEvent<Fighter, Pillow>;

export class OnlineArenaScene extends StageScene {
  private session!: OnlineSession;
  private seat = 0;
  private phase: MatchMode = "intro";
  private clockBase = Number.NaN;
  private renderT = 0;
  private batchAt = 0;
  private clockAt = { mt: 0, at: 0 };
  private heatStage = 0;
  private aiWindup = 0;
  private nets = new Map<Fighter, Net>();
  private ghost: FighterCore | null = null;
  private err = { x: 0, y: 0 };
  private history: InputStep[] = [];
  private outbox: InputStep[] = [];
  private seq = 0;
  private press = 0;
  private gt = 0;
  private acc = 0;
  private prev = { x: 0, y: 0 };
  private pending: Pending | null = null;
  private lastFrame = 0;
  private byId = new Map<number, Pillow>();
  private flying: Pillow[] = [];
  private settled = new WeakSet<Pillow>();
  private local: { p: Pillow; at: number }[] = [];
  private shoved = new Set<Fighter>();
  private hpSynced = false;
  private away = new Set<string>();
  private shout: { shout: string | null; color: string } = { shout: null, color: CSS.screen };
  private watching = false;
  private camHold = false;
  private unsubscribe: (() => void)[] = [];

  constructor() {
    super(ONLINE_SCENE);
  }

  protected get mode() {
    return this.phase;
  }

  protected get t() {
    return this.renderT;
  }

  init() {
    this.resetStage();
    this.phase = "intro";
    this.clockBase = Number.NaN;
    this.renderT = 0;
    this.batchAt = 0;
    this.clockAt = { mt: 0, at: 0 };
    this.heatStage = 0;
    this.nets = new Map();
    this.away = new Set();
    this.ghost = null;
    this.err = { x: 0, y: 0 };
    this.history = [];
    this.outbox = [];
    this.seq = 0;
    this.press = 0;
    this.gt = 0;
    this.acc = 0;
    this.prev = { x: 0, y: 0 };
    this.pending = null;
    this.lastFrame = 0;
    this.byId = new Map();
    this.flying = [];
    this.settled = new WeakSet();
    this.local = [];
    this.shoved = new Set();
    this.hpSynced = false;
    this.shout = { shout: null, color: CSS.screen };
    this.watching = false;
    this.camHold = false;
    this.unsubscribe = [];
  }

  preload() {
    loadArenaArt(this, ONLINE_LEVEL);
  }

  create() {
    this.session = this.registry.get("session") as OnlineSession;
    const state = this.session.state!;
    this.seat = this.session.seat;
    const arena = ARENAS[ONLINE_LEVEL];
    this.aiWindup = aiWindupFor(arena.ai);
    this.setupStage(ONLINE_LEVEL);
    const mine = state.seats[this.seat];
    const playing = Boolean(mine && mine.human && !mine.waiting);
    const seats: StageSeat[] = state.seats.map((s, i) => ({ kid: s.kid ?? KIDS[i], isPlayer: playing && i === this.seat }));
    this.addFighters(seats, false);
    const rows = [...seats.filter((s) => s.isPlayer), ...seats.filter((s) => !s.isPlayer)];
    this.buildViews(rows);
    this.finishStage();
    if (this.player) {
      const g = new FighterCore(this.player.kid, true, this.player.x, this.player.y);
      prepareFighter(g, arena, false);
      g.facing = this.player.facing;
      this.ghost = g;
      this.prev = { x: g.x, y: g.y };
    }
    this.markAway(state);
    this.unsubscribe.push(this.session.onMatch((payload) => this.receive(payload)));
    this.unsubscribe.push(this.session.onRoom((next) => this.markAway(next)));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const off of this.unsubscribe) off();
      this.unsubscribe = [];
    });
    if (state.phase === "countdown") this.countdown();
  }

  protected presenterState(): PresenterState {
    return { t: this.renderT, matchTime: this.matchTime(), aiWindup: this.aiWindup, spawner: null };
  }

  protected takeShout() {
    const shout = this.shout;
    this.shout = { shout: null, color: CSS.screen };
    return shout;
  }

  protected clockOf(f: Fighter, t: number) {
    return f === this.player && this.ghost ? this.gt : t;
  }

  private matchTime() {
    return this.phase === "play" ? this.clockAt.mt + Math.max(0, this.renderT - this.clockAt.at) : this.clockAt.mt;
  }

  private countdown() {
    const arena = ARENAS[ONLINE_LEVEL];
    this.presenter.readyCard(700);
    this.effects.sfx("beep", 0.8);
    const p = this.player;
    if (p) this.ctx.onEvent({ type: "announce", message: this.text.intro(arena.title[this.locale], p.kid) });
    const hud = this.hud;
    if (hud && p && !this.registry.get("onlineHinted")) {
      this.registry.set("onlineHinted", true);
      this.time.delayedCall(700, () => hud.hint({ body: hud.hasTouch ? this.text.controlsTouch : this.text.controlsKeys }, 4200));
    }
  }

  private go() {
    this.phase = "play";
    this.presenter.goCard();
    this.presenter.showYou();
  }

  private markAway(state: RoomState) {
    const hud = this.hud;
    if (!hud) return;
    state.seats.forEach((seat, i) => {
      const f = this.fighters[i];
      if (!f) return;
      const away = seat.human && !seat.present;
      if (away === this.away.has(f.kid)) return;
      hud.setAway(f.kid, away);
      if (away) this.away.add(f.kid);
      else this.away.delete(f.kid);
    });
  }

  private fighterAt(k: number) {
    const kid = KIDS[k];
    return kid ? (this.fighters.find((f) => f.kid === kid) ?? null) : null;
  }

  private atOf(f: Fighter, at: number) {
    return f === this.player && this.ghost ? this.gt : at;
  }

  private holder(f: Fighter): FighterCore {
    return f === this.player && this.ghost ? this.ghost : f;
  }

  private receive(payload: unknown) {
    const msg = payload as Partial<WireSnapshot & WireBatch> | null;
    if (!msg) return;
    if (msg.s === 1) this.onSnapshot(msg as WireSnapshot);
    else if (msg.t === "e" && Array.isArray(msg.e) && !Number.isNaN(this.clockBase)) {
      this.batchAt = msg.at ?? this.renderT;
      for (const event of msg.e) this.onWire(event);
    }
  }

  private onSnapshot(s: WireSnapshot) {
    const first = Number.isNaN(this.clockBase);
    this.clockBase = s.at - s.w;
    if (first) {
      this.renderT = this.session.serverNow() + this.clockBase;
      this.gt = s.at;
    }
    this.clockAt = { mt: s.mt, at: s.at };
    this.heatStage = s.heat;
    if (s.mode === "play" && this.phase === "intro") this.go();
    for (const row of s.f) {
      const f = this.fighterAt(row[0]);
      if (!f) continue;
      if (f === this.player) this.reconcile(row, s);
      else this.track(f, row, s.at);
    }
    if (!this.hpSynced) {
      this.hpSynced = true;
      for (const f of this.fighters) this.hud?.setHp(f.kid, f === this.player && this.ghost ? this.ghost.hp : f.hp, null);
    }
  }

  private track(f: Fighter, row: FighterRow, at: number) {
    const [, x, y, vx, vy, hp, alive, facing, windupUntil, stunUntil, gloatUntil, throwPoseUntil, invulnUntil, readyAt, aim, special, koAt, windupMs] = row;
    this.nets.set(f, { x, y, vx, vy, at });
    f.hp = hp;
    if (f.alive && !alive) {
      f.alive = false;
      f.koAt = koAt;
      f.playHurt(this.renderT, 1);
      return;
    }
    if (!f.alive) return;
    if (!f.locked) f.facing = facing;
    f.windupUntil = windupUntil;
    f.stunUntil = stunUntil;
    f.gloatUntil = gloatUntil;
    f.throwPoseUntil = throwPoseUntil;
    f.invulnUntil = invulnUntil;
    f.readyAt = readyAt;
    f.aim = aim;
    f.special = special === 1;
    f.windupMs = windupMs;
  }

  private reconcile(row: FighterRow, s: WireSnapshot) {
    const g = this.ghost!;
    const [, x, y, vx, vy, hp, alive, facing, windupUntil, stunUntil, gloatUntil, throwPoseUntil, invulnUntil, readyAt, aim, special, koAt, windupMs] = row;
    const ack = s.ack[this.seat] ?? 0;
    const was = { x: g.x, y: g.y };
    g.hp = hp;
    g.stunUntil = stunUntil;
    g.gloatUntil = gloatUntil;
    g.invulnUntil = invulnUntil;
    g.koAt = koAt;
    if (g.alive && !alive) {
      g.alive = false;
      return;
    }
    if (!g.alive) return;
    g.special = special === 1;
    const pend = this.pending;
    if (pend && pend.releasedAt >= 0 && s.at >= pend.releasedAt + 40) this.pending = null;
    if (!this.pending) {
      g.windupUntil = windupUntil;
      g.throwPoseUntil = throwPoseUntil;
      g.readyAt = readyAt;
      g.aim = aim;
      g.windupMs = windupMs;
      g.facing = facing;
    }
    g.x = x;
    g.y = y;
    g.vx = vx;
    g.vy = vy;
    this.history = this.history.filter((h) => h.seq > ack);
    const bounds = this.world.def.bounds;
    let tt = s.at;
    for (const h of this.history) {
      tt += ONLINE_STEP;
      if (h.steer !== null && g.windupUntil) g.steer(h.steer);
      g.moveBody(tt, ONLINE_STEP / 1000, h.mx, h.my);
      resolveBody(g, bounds, this.world.solid);
    }
    this.gt = tt;
    const dx = g.x - was.x;
    const dy = g.y - was.y;
    this.prev.x += dx;
    this.prev.y += dy;
    this.err.x -= dx;
    this.err.y -= dy;
    if (Math.hypot(this.err.x, this.err.y) > SNAP_PX) this.err = { x: 0, y: 0 };
  }

  update(time: number) {
    this.hud?.tick(this.time.now);
    if (time < this.freezeUntil) return;
    const now = performance.now();
    const dt = this.lastFrame ? Math.min(now - this.lastFrame, 250) / 1000 : 1 / 60;
    this.lastFrame = now;
    this.advanceClock(dt);
    const t = this.renderT;
    if (this.phase === "play") this.presenter.apply({ type: "clock" });
    this.driveMe(t, dt);
    this.driveOthers(dt);
    this.flyPillows(dt);
    this.expireLocal();
    if ((this.phase === "play" || this.phase === "intro") && !this.camHold) this.cam.frameCamera(dt);
    this.room.update(t, dt, this.fighters.filter((f) => f.alive), (n, v) => this.effects.sfx(n, v, 120));
    for (const f of this.fighters) f.present(this.clockOf(f, t), dt);
    this.presentFrame(t);
  }

  private advanceClock(dt: number) {
    if (Number.isNaN(this.clockBase)) return;
    const target = this.session.serverNow() + this.clockBase;
    const gap = target - this.renderT;
    if (Math.abs(gap) > CLOCK_SNAP) this.renderT = target;
    else this.renderT += Math.max(dt * 500, dt * 1000 + gap * 0.1);
  }



  private driveMe(t: number, dt: number) {
    const f = this.player;
    const g = this.ghost;
    if (!f || !g) return;
    if (this.phase === "play" && g.alive) {
      const { mx, my, touch } = this.readSticks(f, t);
      const steer = touch && touch.aim !== null && this.hud?.aiming ? manualAim(this.world, this.fighters, f, touch.aim).angle : null;
      const wish = this.throwWish();
      this.acc += dt * 1000;
      let n = 0;
      while (this.acc >= ONLINE_STEP && n < MAX_STEPS) {
        this.acc -= ONLINE_STEP;
        n += 1;
        this.stepMe(mx, my, steer, n === 1 && wish.wants ? wish : null, touch ?? null);
      }
      if (n === MAX_STEPS) this.acc = 0;
      if (this.outbox.length) {
        this.session.send(packIntent(this.outbox, this.session.rtt() / 2));
        this.outbox = [];
      }
      const pend = this.pending;
      if (pend && !pend.confirmed && pend.releasedAt < 0 && this.gt - pend.at > g.windupMs + this.session.rtt() + 300) {
        g.windupUntil = 0;
        this.pending = null;
      }
    } else this.acc = 0;
    const k = Math.exp(-dt * ERROR_DECAY);
    this.err.x *= k;
    this.err.y *= k;
    if (g.alive) {
      const alpha = Math.min(1, this.acc / ONLINE_STEP);
      f.x = this.prev.x + (g.x - this.prev.x) * alpha + this.err.x;
      f.y = this.prev.y + (g.y - this.prev.y) * alpha + this.err.y;
    }
    f.vx = g.vx;
    f.vy = g.vy;
    f.hp = g.hp;
    f.alive = g.alive;
    f.koAt = g.koAt;
    if (!g.alive) return;
    if (!f.locked) f.facing = g.facing;
    f.windupUntil = g.windupUntil;
    f.stunUntil = g.stunUntil;
    f.gloatUntil = g.gloatUntil;
    f.throwPoseUntil = g.throwPoseUntil;
    f.invulnUntil = g.invulnUntil;
    f.readyAt = g.readyAt;
    f.aim = g.aim;
    f.special = g.special;
    f.windupMs = g.windupMs;
  }

  private stepMe(mx: number, my: number, steer: number | null, wish: { tapped: boolean; queued: boolean } | null, touch: { tapAt: number; shot: number | null } | null) {
    const f = this.player!;
    const g = this.ghost!;
    this.gt += ONLINE_STEP;
    this.prev = { x: g.x, y: g.y };
    if (steer !== null && g.windupUntil) {
      g.steer(steer);
      f.playSteer(g.aim);
    }
    if (wish && !this.pending && g.canThrow(this.gt)) {
      const manual = touch && wish.tapped && touch.shot !== null ? manualAim(this.world, this.fighters, f, touch.shot).angle : null;
      const angle = manual ?? this.aimAngle(f, wish.queued);
      const windup = f.stats.windup + (g.special ? SPECIAL.windup : 0);
      g.startWindup(this.gt, angle, windup);
      f.playWindup(angle, windup);
      this.pending = { at: this.gt, confirmed: false, releasedAt: -1 };
      this.press += 1;
      this.throwQueued = -99999;
      if (touch) {
        touch.tapAt = -99999;
        touch.shot = null;
      }
    }
    if (g.windupUntil && this.gt >= g.windupUntil) this.releaseMine(this.gt);
    g.moveBody(this.gt, ONLINE_STEP / 1000, mx, my);
    resolveBody(g, this.world.def.bounds, this.world.solid);
    this.seq += 1;
    const step: InputStep = { seq: this.seq, mx, my, press: this.press, aim: g.aim, steer: steer !== null && g.windupUntil ? g.aim : null };
    this.history.push(step);
    this.outbox.push(step);
  }

  private releaseMine(t: number) {
    const f = this.player!;
    const g = this.ghost!;
    const angle = g.aim;
    const special = g.special;
    g.finishThrow(t);
    if (special) g.special = false;
    const { x, y } = pillowOrigin(f, angle);
    const p = new Pillow(this, f, x, y, angle, this.ctx.reducedMotion, 1, special);
    this.flying.push(p);
    this.local.push({ p, at: t });
    if (this.pending) this.pending.releasedAt = t;
    f.special = false;
    this.presenter.apply({ type: "throw", f, p, special, angle });
    f.playRelease();
  }

  private expireLocal() {
    const limit = this.session.rtt() + 500;
    while (this.local.length && this.gt - this.local[0].at > limit) {
      const { p } = this.local.shift()!;
      p.kill();
    }
  }

  private driveOthers(dt: number) {
    const k = 1 - Math.exp(-dt * SMOOTH);
    for (const f of this.fighters) {
      if (f === this.player || !f.alive) continue;
      const net = this.nets.get(f);
      if (!net) continue;
      const ahead = Phaser.Math.Clamp((this.renderT - net.at) / 1000, 0, AHEAD_MAX);
      const tx = net.x + net.vx * ahead;
      const ty = net.y + net.vy * ahead;
      if (Math.hypot(tx - f.x, ty - f.y) > SNAP_PX) {
        f.x = tx;
        f.y = ty;
      } else {
        f.x += (tx - f.x) * k;
        f.y += (ty - f.y) * k;
      }
      f.vx = net.vx;
      f.vy = net.vy;
      if (f.locked) {
        f.vx = 0;
        f.vy = 0;
      }
    }
  }

  private settle(p: Pillow) {
    this.settled.add(p);
  }

  private flyPillows(dt: number) {
    for (const p of this.flying) {
      if (!p.alive || !p.flying) continue;
      const px = p.x;
      const py = p.y;
      p.update(dt);
      if (!p.flying) {
        this.settle(p);
        this.presenter.apply({ type: "pillowDown", p });
        continue;
      }
      const fate = pillowFate(this.world, p, px, py);
      if (!fate) continue;
      if (fate.kind === "bounce") {
        p.bounce(fate.side, fate.x, fate.y);
        this.presenter.apply({ type: "bounce", p, index: fate.box.index, x: fate.x, y: fate.y, side: fate.side });
        continue;
      }
      this.settle(p);
      if (fate.kind === "blocked") {
        this.presenter.apply({ type: "blocked", p, box: fate.box, x: fate.x, y: fate.y });
        this.presenter.apply({ type: "blockedDone", p, x: fate.x, y: fate.y });
        p.stop(fate.x, fate.y, p.z);
        continue;
      }
      if (fate.kind === "ceiling") {
        this.presenter.apply({ type: "ceiling", p });
        p.stop(p.x, p.y, p.z);
        continue;
      }
      p.kill();
    }
    this.flying = this.flying.filter((p) => p.alive && p.flying);
  }

  private catchUp(p: Pillow) {
    const ahead = Phaser.Math.Clamp((this.renderT - this.batchAt) / 1000, 0, CATCH_UP_MAX);
    if (ahead > 0 && p.flying) p.update(ahead);
  }

  private place(p: Pillow, x: number, y: number, z: number) {
    p.x = x;
    p.y = y;
    p.z = z;
    p.img.setPosition(x, y - z);
    p.shadow.setPosition(x, y + 2);
  }

  private apply(event: Ev) {
    this.presenter.apply(event);
  }

  private onWire(ev: WireEvent) {
    switch (ev.e) {
      case "windup": {
        const f = this.fighterAt(ev.k);
        if (!f) return;
        if (f === this.player) {
          if (this.pending) this.pending.confirmed = true;
          return;
        }
        f.startWindup(ev.at, ev.angle, ev.ms);
        f.playWindup(ev.angle, ev.ms);
        return;
      }
      case "steer": {
        const f = this.fighterAt(ev.k);
        if (f && f !== this.player) f.steer(ev.angle);
        return;
      }
      case "gloat": {
        const f = this.fighterAt(ev.k);
        if (!f) return;
        this.holder(f).startGloat(this.atOf(f, ev.at), ev.ms);
        f.gloatUntil = this.holder(f).gloatUntil;
        f.playGloat(ev.ms);
        return;
      }
      case "hurt": {
        const f = this.fighterAt(ev.k);
        if (!f) return;
        const h = this.holder(f);
        const at = this.atOf(f, ev.at);
        h.hp = ev.hp + ev.damage;
        h.takeHit(at, ev.dx, ev.dy, this.fighterAt(ev.by), ev.power, ev.damage);
        if (f === this.player) {
          this.pending = null;
          f.hp = h.hp;
          f.alive = h.alive;
        }
        f.playHurt(at, ev.dx);
        return;
      }
      case "shove": {
        const f = this.fighterAt(ev.k);
        if (!f) return;
        if (f === this.player) {
          this.ghost!.shove(this.gt, ev.dx, ev.dy);
          this.pending = null;
          f.playShove();
        } else f.shove(ev.at, ev.dx, ev.dy);
        return;
      }
      case "trip": {
        const f = this.fighterAt(ev.k);
        if (!f) return;
        this.holder(f).stumble(this.atOf(f, ev.at), ev.ms);
        if (f === this.player) this.pending = null;
        f.playTrip(ev.ms);
        return;
      }
      case "bowl": {
        const f = this.fighterAt(ev.k);
        if (!f) return;
        if (f === this.player) {
          this.ghost!.bowl(this.gt, ev.ms);
          f.playBowl(ev.ms);
        } else f.bowl(ev.at, ev.ms);
        return;
      }
      case "daze": {
        const f = this.fighterAt(ev.k);
        if (!f) return;
        if (f === this.player) {
          this.ghost!.daze(this.gt, ev.ms);
          f.playDaze();
        } else f.daze(ev.at, ev.ms);
        return;
      }
      case "heat":
        this.heatStage = ev.stage;
        this.apply({ type: "heat", stage: ev.stage });
        return;
      case "truce":
        this.apply({ type: "truce", foes: ev.ks.map((k) => this.fighterAt(k)).filter((f): f is Fighter => Boolean(f)) });
        return;
      case "telegraph": {
        const f = this.fighterAt(ev.k);
        const target = this.fighterAt(ev.target);
        if (f && target) this.apply({ type: "telegraph", f, target });
        return;
      }
      case "throw":
        this.onThrow(ev);
        return;
      case "regen": {
        const f = this.fighterAt(ev.k);
        if (!f) return;
        this.holder(f).hp = ev.hp;
        f.hp = ev.hp;
        this.apply({ type: "regen", f });
        return;
      }
      case "down": {
        const p = this.byId.get(ev.id);
        if (!p || this.settled.has(p)) return;
        this.settle(p);
        if (p.flying) {
          p.x = ev.x;
          p.y = ev.y;
          p.land();
        }
        this.apply({ type: "pillowDown", p });
        return;
      }
      case "shoved": {
        const f = this.fighterAt(ev.k);
        if (!f) return;
        this.shoved.add(f);
        this.apply({ type: "shoved", f });
        return;
      }
      case "wave": {
        const owner = this.fighterAt(ev.owner);
        if (!owner) return;
        const touchedPlayer = Boolean(this.player && this.shoved.has(this.player));
        this.shoved.clear();
        this.apply({ type: "wave", x: ev.x, y: ev.y, owner, victim: this.fighterAt(ev.victim), touchedPlayer });
        return;
      }
      case "specialLost": {
        const f = this.fighterAt(ev.k);
        if (f) this.apply({ type: "specialLost", f });
        return;
      }
      case "bounce": {
        const p = this.byId.get(ev.id);
        if (!p || p.bounces >= ev.bounces) return;
        p.bounce(ev.side, ev.x, ev.y);
        p.vx = ev.vx;
        p.vy = ev.vy;
        p.range = ev.range;
        this.apply({ type: "bounce", p, index: ev.box, x: ev.x, y: ev.y, side: ev.side });
        this.catchUp(p);
        return;
      }
      case "blocked": {
        const p = this.byId.get(ev.id);
        const box = this.world.boxes[ev.box];
        if (!p || !box || this.settled.has(p)) return;
        this.apply({ type: "blocked", p, box, x: ev.x, y: ev.y });
        return;
      }
      case "blockedDone": {
        const p = this.byId.get(ev.id);
        if (!p || this.settled.has(p)) return;
        this.settle(p);
        this.apply({ type: "blockedDone", p, x: ev.x, y: ev.y });
        p.stop(ev.x, ev.y, p.z);
        return;
      }
      case "ceiling": {
        const p = this.byId.get(ev.id);
        if (!p || this.settled.has(p)) return;
        this.settle(p);
        this.place(p, ev.x, ev.y, ev.z);
        this.apply({ type: "ceiling", p });
        p.stop(ev.x, ev.y, ev.z);
        return;
      }
      case "fortHit": {
        const box = this.world.boxes[ev.box];
        const owner = this.fighterAt(ev.owner);
        if (box && owner) this.apply({ type: "fortHit", box, dir: ev.dir, owner, sag: ev.sag === 1 });
        return;
      }
      case "caveIn": {
        const box = this.world.boxes[ev.box];
        if (box) this.apply({ type: "caveIn", box, dir: ev.dir, x: ev.x, y: ev.y });
        return;
      }
      case "tripped": {
        const f = this.fighterAt(ev.k);
        if (f) this.apply({ type: "tripped", f });
        return;
      }
      case "caveInDone": {
        const by = this.fighterAt(ev.by);
        const tripped = ev.ks.map((k) => this.fighterAt(k)).filter((f): f is Fighter => Boolean(f));
        if (by) this.apply({ type: "caveInDone", by, tripped, playerTripped: Boolean(this.player && tripped.includes(this.player)) });
        return;
      }
      case "giftLaunch": {
        const box = this.world.boxes[ev.box];
        const p = this.byId.get(ev.id);
        if (box && p) this.apply({ type: "giftLaunch", box, p });
        return;
      }
      case "giftBlocked": {
        const box = this.world.boxes[ev.box];
        if (box) this.apply({ type: "giftBlocked", box });
        return;
      }
      case "giftBump": {
        const box = this.world.boxes[ev.box];
        if (box) this.apply({ type: "giftBump", event: { kind: "bump", box, other: this.world.boxes[ev.other] ?? null, speed: ev.speed } });
        return;
      }
      case "giftStrike": {
        const box = this.world.boxes[ev.box];
        const f = this.fighterAt(ev.k);
        const owner = this.fighterAt(ev.owner);
        if (!box || !f || !owner) return;
        this.shout = { shout: this.text.giftHit, color: CSS.sun };
        this.apply({ type: "giftStrike", box, f, owner, vx: ev.vx });
        return;
      }
      case "giftStruck": {
        const f = this.fighterAt(ev.k);
        const owner = this.fighterAt(ev.owner);
        if (f && owner) this.apply({ type: "giftStruck", f, owner });
        return;
      }
      case "miss": {
        const p = this.byId.get(ev.id);
        if (!p) return;
        const mine = Boolean(this.player) && p.owner === this.player;
        const near = this.fighterAt(ev.near);
        const foe = this.fighterAt(ev.foe);
        p.nearPlayer = Boolean(near && near === this.player);
        p.nearFoe = mine ? (foe ?? (near && near !== this.player ? near : null)) : null;
        p.hitSomeone = ev.hit === 1;
        this.apply({ type: "miss", p, final: ev.final === 1 });
        return;
      }
      case "out": {
        const p = this.byId.get(ev.id);
        if (!p) return;
        this.settle(p);
        p.kill();
        this.byId.delete(ev.id);
        return;
      }
      case "hit": {
        const p = this.byId.get(ev.id);
        const f = this.fighterAt(ev.k);
        if (!p || !f) return;
        this.settle(p);
        p.hitSomeone = true;
        this.place(p, ev.x, ev.y, ev.z);
        const banked = Boolean(this.player) && p.owner === this.player && p.bounces > 0;
        this.shout = { shout: banked ? this.text.bankHit : null, color: CSS.screen };
        this.apply({ type: "hit", p, f });
        return;
      }
      case "land": {
        const owner = this.fighterAt(ev.owner);
        const f = this.fighterAt(ev.k);
        if (!owner || !f) return;
        const p = ev.id >= 0 ? this.byId.get(ev.id) : null;
        const box = ev.box >= 0 ? this.world.boxes[ev.box] : null;
        const source = p ? { kind: "pillow" as const, p } : box ? { kind: "gift" as const, box } : null;
        if (source) this.apply({ type: "land", owner, f, source, damage: ev.damage, ending: ev.ending === 1 });
        return;
      }
      case "landed": {
        const owner = this.fighterAt(ev.owner);
        const f = this.fighterAt(ev.k);
        if (!owner || !f) return;
        this.holder(f).hp = ev.hp;
        f.hp = ev.hp;
        this.apply({ type: "landed", owner, f });
        return;
      }
      case "hitDone": {
        const p = this.byId.get(ev.id);
        const f = this.fighterAt(ev.k);
        if (!p || !f) return;
        p.stop(ev.x, ev.y, ev.z);
        this.apply({ type: "hitDone", p, f });
        return;
      }
      case "dazed": {
        const f = this.fighterAt(ev.k);
        if (f) this.apply({ type: "dazed", f });
        return;
      }
      case "ko": {
        const f = this.fighterAt(ev.k);
        const by = this.fighterAt(ev.by);
        if (f && by) this.apply({ type: "ko", f, by });
        if (f && f === this.player) {
          this.hud?.hideControls();
          this.startWatching();
        }
        return;
      }
      case "special": {
        const at = { x: ev.x, y: ev.y };
        const by = this.fighterAt(ev.by);
        if (ev.kind === "grab") {
          if (by) this.apply({ type: "special", event: { kind: "grab", at, by } });
        } else this.apply({ type: "special", event: { kind: ev.kind, at } });
        return;
      }
      case "end":
        this.finish();
        return;
      case "laugh":
        this.apply({ type: "laugh", laughed: ev.laughed === 1 });
        return;
    }
  }

  private onThrow(ev: Extract<WireEvent, { e: "throw" }>) {
    const f = this.fighterAt(ev.k);
    if (!f) return;
    if (f === this.player) {
      const mine = this.local.shift();
      if (mine) {
        this.byId.set(ev.id, mine.p);
        return;
      }
      const g = this.ghost!;
      if (g.windupUntil) g.finishThrow(this.gt);
      g.special = false;
      if (this.pending) this.pending.releasedAt = this.gt;
    } else f.finishThrow(ev.at);
    const p = new Pillow(this, f, ev.x, ev.y, ev.angle, this.ctx.reducedMotion, 1, ev.special === 1);
    p.vx = ev.vx;
    p.vy = ev.vy;
    this.byId.set(ev.id, p);
    this.flying.push(p);
    f.special = false;
    this.apply({ type: "throw", f, p, special: ev.special === 1, angle: ev.angle });
    f.playRelease();
    this.catchUp(p);
  }

  private startWatching() {
    const hud = this.hud;
    if (!hud || this.watching) return;
    this.watching = true;
    this.camHold = true;
    this.time.delayedCall(WATCH.holdMs, () => (this.camHold = false));
    this.time.delayedCall(WATCH.cardMs, () => {
      if (this.phase === "play") hud.flash(this.text.knockout, CSS.tomato, WATCH.cardFor, { sub: this.text.lost });
    });
    this.time.delayedCall(WATCH.cardMs + WATCH.cardFor + 200, () => {
      const names = this.fighters.filter((f) => f.alive).map((f) => KID_INFO[f.kid].name);
      if (this.phase !== "play" || names.length < 2) return;
      hud.hint({ title: this.text.watch, body: this.text.watchFight(names) }, WATCH.stayMs);
      this.ctx.onEvent({ type: "announce", message: this.text.watchSay(names) });
    });
  }

  private finish() {
    if (this.phase === "over") return;
    this.phase = "over";
    this.mouseDown = false;
    this.input.setDefaultCursor("default");
    const standing = this.fighters.filter((f) => f.alive);
    const winner = standing.length === 1 ? standing[0] : null;
    const won = Boolean(this.player) && winner === this.player;
    this.winner = winner;
    this.presenter.endShow(won, winner, false, true);
  }
}
