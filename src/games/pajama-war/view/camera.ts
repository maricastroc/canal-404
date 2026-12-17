import * as Phaser from "phaser";
import type { GameHostContext } from "@/games/types";
import { H, PILLOW, W } from "../config";
import type { MatchMode } from "../core/match";
import { HEAD_MIN, LIP, WALL_EXT, type Frame } from "../layout";
import type { Fighter } from "../scenes/fighter";
import type { Offscreen, PajamaHud } from "../scenes/hud";
import type { Room } from "../scenes/room";
import type { Alert } from "./presenter";

const CHEER_ZOOM = 1.18;

export type CameraHost = {
  mode: () => MatchMode;
  player: () => Fighter | null;
  t: () => number;
  hud: () => PajamaHud | null;
  lock: () => Fighter | null;
  alerts: () => readonly Alert[];
  uiCam: () => Phaser.Cameras.Scene2D.Camera | null;
  room: () => Room;
};

export class CameraRig {
  frame: Frame;
  ceilingY = 0;
  private focus: Fighter | null = null;
  private focusUntil = 0;
  private offscreen: Offscreen[] = [];

  constructor(
    private scene: Phaser.Scene,
    private ctx: GameHostContext,
    private fighters: readonly Fighter[],
    readonly camAt: { x: number; y: number },
    frame: Frame,
    private host: CameraHost,
  ) {
    this.frame = frame;
  }

  private get mode() {
    return this.host.mode();
  }

  private get player() {
    return this.host.player();
  }

  private get t() {
    return this.host.t();
  }

  private get hud() {
    return this.host.hud();
  }

  private get lock() {
    return this.host.lock();
  }

  setFrame(frame: Frame) {
    this.frame = frame;
    this.scene.cameras.main.setSize(frame.width, frame.height);
    this.host.uiCam()?.setSize(frame.width, frame.height);
  }

  settleFrame(frame: Frame) {
    this.ceilingY = frame.kind === "tall" ? (this.fixedHeight(frame) ? frame.top : Math.min(frame.top, HEAD_MIN - frame.hud / frame.zoom)) : 0;
    this.host.room().setCeiling(this.ceilingY);
    this.hud?.layout(frame, this.scene.scale.displaySize.width);
  }

  resetView(frame: Frame) {
    const main = this.scene.cameras.main;
    if (frame.kind === "full") {
      if (this.mode === "attract") {
        main.setZoom(1);
        main.centerOn(W / 2, H / 2);
      }
      return;
    }
    main.setZoom(frame.zoom);
    this.followCamera(0, true);
  }

  fixedHeight(f: Frame) {
    return f.kind === "tall" && (f.height - f.deck - f.hud) / f.zoom >= LIP - HEAD_MIN - 0.5;
  }
  get compact() {
    return this.frame.kind !== "full";
  }
  worldField() {
    const f = this.frame;
    const z = f.zoom;
    const field = this.hud?.playfield ?? { left: f.safe.left, top: f.hud, right: f.width - f.safe.right, bottom: f.height - f.deck };
    return { left: field.left / z, top: field.top / z, right: field.right / z, bottom: field.bottom / z, vw: f.width / z, vh: f.height / z };
  }
  pickFocus(p: Fighter, t: number) {
    const alert = this.host.alerts().find((a) => a.f.alive && t < a.until);
    if (alert) {
      this.focus = alert.f;
      this.focusUntil = t + 900;
      return alert.f;
    }
    if (this.focus && this.focus.alive && t < this.focusUntil) return this.focus;
    let best: Fighter | null = this.lock && this.lock.alive ? this.lock : null;
    if (!best) {
      let bestD = Infinity;
      for (const o of this.fighters) {
        if (o === p || !o.alive) continue;
        const d = Math.hypot(o.x - p.x, (o.y - p.y) * 1.4);
        if (d < bestD) {
          bestD = d;
          best = o;
        }
      }
    }
    if (best && Math.hypot(best.x - p.x, best.y - p.y) > PILLOW.range * 1.35) best = null;
    if (best !== this.focus) {
      this.focus = best;
      this.focusUntil = t + 700;
    }
    return best;
  }
  followCamera(dt: number, snap = false) {
    const f = this.frame;
    const cam = this.scene.cameras.main;
    const z = f.zoom;
    const fd = this.worldField();
    const alive = this.fighters.filter((o) => o.alive);
    const p = this.player && this.player.alive ? this.player : null;
    const anchor = p ?? (alive.length ? { x: alive.reduce((a, o) => a + o.x, 0) / alive.length, y: alive.reduce((a, o) => a + o.y, 0) / alive.length, vx: 0, top: 0 } : { x: W / 2, y: 760, vx: 0, top: 0 });
    const anchorTop = p ? p.top : anchor.y - 216;
    const focus = p && this.mode === "play" ? this.pickFocus(p, this.t) : null;
    const fw = fd.right - fd.left;
    const margin = Math.min(fw * 0.2, 240);
    const lead = Phaser.Math.Clamp(anchor.vx * 0.22, -fw * 0.1, fw * 0.1);
    const wantX = focus ? (anchor.x + focus.x) / 2 : anchor.x + lead;
    let sx = wantX - (fd.left + fw / 2);
    sx = Phaser.Math.Clamp(sx, anchor.x - (fd.right - margin), anchor.x - (fd.left + margin));
    sx = fd.vw >= W ? (W - fd.vw) / 2 : Phaser.Math.Clamp(sx, 0, W - fd.vw);
    const minTop = f.kind === "tall" ? Math.max(-WALL_EXT, this.ceilingY) : 0;
    let maxBottom = f.kind === "tall" ? LIP + f.deck / z : H;
    let bottom = fd.bottom;
    if (p && f.kind === "band" && this.hud) {
      const at = (anchor.x - sx) * z;
      for (const zone of this.hud.thumbZones()) {
        if (at < zone.x0 || at > zone.x1) continue;
        bottom = Math.min(bottom, zone.top / z);
        maxBottom = Math.max(maxBottom, H + (f.height - zone.top) / z);
      }
    }
    const fh = bottom - fd.top;
    const fixed = this.fixedHeight(f);
    let sy: number;
    if (fixed) sy = f.top;
    else {
      const head = anchorTop - 50;
      const feet = anchor.y + 36;
      const wantY = focus ? (head + feet) / 2 + ((focus.y - anchor.y) * 0.5) : (head + feet) / 2;
      sy = wantY - (fd.top + fh / 2);
      sy = Phaser.Math.Clamp(sy, feet - bottom, Math.max(feet - bottom, head - fd.top));
      sy = Phaser.Math.Clamp(sy, minTop, Math.max(minTop, maxBottom - fd.vh));
    }
    const k = snap || this.ctx.reducedMotion ? 1 : 1 - Math.exp(-dt * 4.5);
    this.camAt.x += (sx - this.camAt.x) * k;
    this.camAt.y += (sy - this.camAt.y) * k;
    if (p) {
      const hard = Math.min(fw * 0.08, 90);
      this.camAt.x = Phaser.Math.Clamp(this.camAt.x, anchor.x - (fd.right - hard), anchor.x - (fd.left + hard));
      if (!fixed) this.camAt.y = Phaser.Math.Clamp(this.camAt.y, anchor.y + 30 - fd.bottom, Math.max(anchor.y + 30 - fd.bottom, anchorTop - 30 - fd.top));
    }
    this.camAt.x = fd.vw >= W ? (W - fd.vw) / 2 : Phaser.Math.Clamp(this.camAt.x, 0, W - fd.vw);
    this.camAt.y = Phaser.Math.Clamp(this.camAt.y, minTop, Math.max(minTop, maxBottom - fd.vh));
    if (cam.zoom !== z) cam.setZoom(z);
    cam.centerOn(this.camAt.x + fd.vw / 2, this.camAt.y + fd.vh / 2);
  }
  toScreen(x: number, y: number) {
    const cam = this.scene.cameras.main;
    const view = cam.worldView;
    return { x: cam.x + (x - view.x) * cam.zoom, y: cam.y + (y - view.y) * cam.zoom };
  }
  trackOffscreen(t: number) {
    const hud = this.hud;
    if (!hud) return;
    if (!this.compact || this.mode !== "play") {
      hud.offscreen([], t);
      return;
    }
    const field = hud.playfield;
    const list = this.offscreen;
    list.length = 0;
    const tol = 18 * this.frame.unit;
    for (const f of this.fighters) {
      if (f.isPlayer || !f.alive) continue;
      const head = this.toScreen(f.x, f.top + 40);
      const feet = this.toScreen(f.x, f.y);
      const out = feet.x < field.left - tol || feet.x > field.right + tol || feet.y < field.top + tol || head.y > field.bottom - tol;
      if (!out) continue;
      list.push({ kid: f.kid, x: feet.x, y: (head.y + feet.y) / 2, alert: this.host.alerts().some((a) => a.f === f && t < a.until) });
    }
    hud.offscreen(list, t);
  }
  frameCamera(dt: number) {
    if (this.compact) {
      this.followCamera(dt);
      return;
    }
    const cam = this.scene.cameras.main;
    const small = this.scene.scale.displaySize.width < 1100;
    const k = 1 - Math.exp(-dt * 3);
    let z = 1;
    let cx = W / 2;
    let cy = H / 2;
    if (small) {
      const alive = this.fighters.filter((f) => f.alive);
      const x0 = Math.min(...alive.map((f) => f.x));
      const x1 = Math.max(...alive.map((f) => f.x));
      const y0 = Math.min(...alive.map((f) => f.top));
      const y1 = Math.max(...alive.map((f) => f.y));
      z = Phaser.Math.Clamp(Math.min(W / (x1 - x0 + 560), H / (y1 - y0 + 420)), 1, 1.45);
      cx = (x0 + x1) / 2;
      cy = (y0 + y1) / 2;
    }
    const zoom = this.ctx.reducedMotion ? z : cam.zoom + (z - cam.zoom) * k;
    cam.setZoom(zoom);
    const vw = W / zoom;
    const vh = H / zoom;
    const tx = Phaser.Math.Clamp(cx, vw / 2, W - vw / 2);
    const ty = Phaser.Math.Clamp(cy, vh / 2, H - vh / 2);
    const mx = cam.scrollX + W / 2;
    const my = cam.scrollY + H / 2;
    cam.centerOn(this.ctx.reducedMotion ? tx : mx + (tx - mx) * k, this.ctx.reducedMotion ? ty : my + (ty - my) * k);
  }
  celebrateCamera(winner: Fighter) {
    const cam = this.scene.cameras.main;
    const f = this.frame;
    if (f.kind === "full") {
      const hw = W / CHEER_ZOOM / 2;
      const hh = H / CHEER_ZOOM / 2;
      cam.pan(Phaser.Math.Clamp(winner.x, hw, W - hw), Phaser.Math.Clamp(winner.y - 150, hh, H - hh), 900, "Sine.easeInOut");
      cam.zoomTo(CHEER_ZOOM, 900, "Sine.easeInOut");
      return;
    }
    const z = f.zoom * 1.12;
    const vw = f.width / z;
    const vh = f.height / z;
    const shift = (f.height / 2 - (f.hud + f.height - f.deck) / 2) / z;
    const minTop = f.kind === "tall" ? Math.max(-WALL_EXT, this.ceilingY) : 0;
    const maxBottom = f.kind === "tall" ? LIP + f.deck / z : H;
    const cx = vw >= W ? W / 2 : Phaser.Math.Clamp(winner.x, vw / 2, W - vw / 2);
    const cy = Phaser.Math.Clamp(winner.y - 130 + shift, minTop + vh / 2, Math.max(minTop + vh / 2, maxBottom - vh / 2));
    cam.pan(cx, cy, 900, "Sine.easeInOut");
    cam.zoomTo(z, 900, "Sine.easeInOut");
  }}
