import * as Phaser from "phaser";
import type { GameHostContext } from "@/games/types";
import { HEX } from "@/games/kit/colors";
import { PILLOW } from "../config";
import type { Aim } from "../core/aim";
import type { ArenaWorld } from "../core/world";
import { giftReach, shove, type Slide } from "../gifts";
import { FLOOR_Y, pointOnTrace, traceShot, type Box, type Point } from "../nav";
import type { Fighter } from "../scenes/fighter";
import { SPECIAL } from "../special";

export type AimMark = "blockInk" | "block" | "lock" | "reticleInk" | "reticle";

export type GuideOptions = { picked: Fighter | null; pickedAt: number; reticle: boolean };

export class AimGuide {
  readonly graphics: Phaser.GameObjects.Graphics;
  readonly slide: Phaser.GameObjects.Graphics | null;
  readonly marks: Record<AimMark, Phaser.GameObjects.Image>;
  private trail: Point = { x: 0, y: 0 };

  constructor(
    private scene: Phaser.Scene,
    private ctx: GameHostContext,
    private world: ArenaWorld,
    private fighters: readonly Fighter[],
    slideLayer: boolean,
  ) {
    this.graphics = scene.add.graphics().setDepth(1200);
    this.slide = slideLayer ? scene.add.graphics().setDepth(31.5) : null;
    const mark = (key: string, depth: number) => scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    this.marks = {
      blockInk: mark("aim-block-ink", 1201).setAlpha(0.8),
      block: mark("aim-block", 1202),
      lock: mark("aim-lock", 1201),
      reticleInk: mark("aim-reticle-ink", 1201).setAlpha(0.7),
      reticle: mark("aim-reticle", 1202),
    };
  }

  clear() {
    this.graphics.clear();
    this.slide?.clear();
    for (const m of Object.values(this.marks)) m.setVisible(false);
  }

  draw(t: number, p: Fighter, aim: Aim<Fighter>, opts: GuideOptions) {
    const g = this.graphics;
    const marks = this.marks;
    const ready = p.canThrow(t);
    const special = p.special;
    const ox = p.x + Math.cos(aim.angle) * 34;
    const oy = p.y + 6;
    const trace = traceShot(ox, oy, aim.angle, this.world.boxes, this.world.def.bounds, { range: PILLOW.range, special });
    const want = Math.min(PILLOW.range * 0.98, Math.max(140, Math.hypot(aim.x - ox, aim.y - oy)));
    const bounceAt = trace.bounce && trace.bounce.at < want + 60 ? trace.bounce.at : -1;
    const reach = Math.min(trace.length, bounceAt >= 0 ? Math.max(want, bounceAt + 300) : want);
    const step = 58;
    const max = bounceAt >= 0 ? 12 : 7;
    const dots = Math.max(1, Math.min(ready ? max : 3, Math.floor((reach - 100) / step) + 1));
    const gold = ready || special;
    const at = this.trail;
    for (let i = 0; i < dots; i += 1) {
      const d = 100 + i * step;
      if (d > trace.length) break;
      pointOnTrace(trace, d, at);
      const range = bounceAt >= 0 && d > bounceAt ? PILLOW.range + 260 : PILLOW.range;
      const z = this.flightZ(d, range, special);
      const after = bounceAt >= 0 && d > bounceAt;
      const fade = after ? 1 - (d - bounceAt) / (reach - bounceAt + step * 3) : 1 - i / (dots + 2);
      const big = special ? 1.35 : 1;
      const r = (ready ? 7.5 - Math.min(i, 7) * 0.35 : 5.5 - i * 0.3) * big;
      g.fillStyle(HEX.ink, (ready ? 0.75 : 0.3) * fade);
      g.fillCircle(at.x + 2, at.y - z + 3, r + (after ? 2.5 : 1.5));
      g.fillStyle(after ? HEX.screen : gold ? HEX.sun : HEX.paper, (ready ? 1 : 0.45) * fade);
      g.fillCircle(at.x, at.y - z, after ? Math.max(r, 6) : r);
    }
    if (trace.bounce && bounceAt >= 0 && ready) {
      const bx = trace.bounce.x;
      const by = trace.bounce.y - this.flightZ(bounceAt, PILLOW.range, false);
      const pulse = this.ctx.reducedMotion ? 1 : 1 + Math.sin(t / 90) * 0.12;
      for (let i = 0; i < 4; i += 1) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        g.lineStyle(6, HEX.ink, 0.85);
        g.lineBetween(bx + Math.cos(a) * 10, by + Math.sin(a) * 10, bx + Math.cos(a) * 22 * pulse, by + Math.sin(a) * 22 * pulse);
        g.lineStyle(3, HEX.screen, 1);
        g.lineBetween(bx + Math.cos(a) * 10, by + Math.sin(a) * 10, bx + Math.cos(a) * 22 * pulse, by + Math.sin(a) * 22 * pulse);
      }
    } else if (trace.box?.gift && this.world.gifts && ready && trace.length < want + 40) {
      this.drawSlide(this.world.gifts.predict(trace.box, Math.cos(aim.angle), Math.sin(aim.angle) * FLOOR_Y, this.fighters, p, giftReach(trace.box.gift!.power * shove(p.stats.pillow))), trace.box, t);
    } else if (trace.end === "block" && trace.length < want && ready) {
      const end = trace.pts[trace.pts.length - 1];
      const ez = this.flightZ(trace.length, PILLOW.range, false);
      marks.blockInk.setPosition(end.x, end.y - ez).setVisible(true);
      marks.block.setPosition(end.x, end.y - ez).setVisible(true);
    }
    {
      const cx = Math.cos(aim.angle);
      const cy = Math.sin(aim.angle) * FLOOR_Y;
      const len = Math.hypot(cx, cy);
      const ux = cx / len;
      const uy = cy / len;
      const ax = p.x + ux * 74;
      const ay = p.y + 2 + uy * 30;
      const nx = -uy;
      const ny = ux;
      const tip = { x: ax + ux * 26, y: ay + uy * 14 };
      const l = { x: ax + nx * 15, y: ay + ny * 9 };
      const r = { x: ax - nx * 15, y: ay - ny * 9 };
      g.fillStyle(HEX.ink, 0.85);
      g.fillTriangle(tip.x + 2, tip.y + 3, l.x + 2, l.y + 3, r.x + 2, r.y + 3);
      g.fillStyle(gold ? HEX.sun : HEX.paper, ready ? 1 : 0.7);
      g.fillTriangle(tip.x, tip.y, l.x, l.y, r.x, r.y);
      g.lineStyle(3, HEX.ink, 1);
      g.strokeTriangle(tip.x, tip.y, l.x, l.y, r.x, r.y);
    }
    if (aim.target) {
      const o = aim.target;
      const pulse = this.ctx.reducedMotion ? 1 : 1 + Math.sin(t / 110) * 0.06;
      const a = ready ? 1 : 0.5;
      const spin = this.ctx.reducedMotion ? 0 : t / 900;
      this.dashedRing(g, o.x, o.y + 2, 68 * pulse, 23 * pulse, spin, 9, HEX.ink, 0.8 * a);
      this.dashedRing(g, o.x, o.y + 2, 68 * pulse, 23 * pulse, spin, 5, HEX.sun, a);
      const pop = o === opts.picked && !this.ctx.reducedMotion ? 1 + Math.max(0, 1 - (this.scene.time.now - opts.pickedAt) / 260) * 0.6 : 1;
      marks.lock.setPosition(o.x, o.top - 32).setAlpha(a).setScale(pop).setVisible(true);
    } else if (opts.reticle) {
      const end = Math.min(1, (PILLOW.range * 0.98) / Math.max(1, Math.hypot(aim.x - ox, aim.y - oy)));
      const rx = ox + (aim.x - ox) * end;
      const ry = oy + (aim.y - oy) * end - PILLOW.lift;
      marks.reticleInk.setPosition(rx, ry).setVisible(true);
      marks.reticle.setPosition(rx, ry).setTint(ready ? HEX.sun : HEX.paper).setAlpha(ready ? 1 : 0.6).setVisible(true);
    }
    if (!ready) {
      const k = Phaser.Math.Clamp(1 - (p.readyAt - t) / p.stats.cooldown, 0, 1);
      const steps = Math.max(2, Math.floor(40 * k));
      g.lineStyle(6, HEX.sun, 0.9);
      g.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const a = -Math.PI / 2 + (i / 40) * Math.PI * 2;
        const x = p.x + Math.cos(a) * 58;
        const y = p.y + 2 + Math.sin(a) * 21;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
    }
  }
  private drawSlide(slide: Slide, box: Box, t: number) {
    const g = this.slide;
    if (!g) return;
    const cx = (box.x0 + box.x1) / 2;
    const cy = (box.y0 + box.y1) / 2;
    const dx = slide.x - cx;
    const dy = slide.y - cy;
    const len = Math.hypot(dx, dy);
    if (len > 24) {
      const ux = dx / len;
      const uy = dy / len;
      const hw = (box.x1 - box.x0) / 2;
      const hh = (box.y1 - box.y0) / 2;
      const edge = Math.min(Math.abs(ux) > 0.01 ? hw / Math.abs(ux) : Infinity, Math.abs(uy) > 0.01 ? hh / Math.abs(uy) : Infinity);
      const from = edge + 18;
      const to = len + (slide.body ? 0 : edge);
      const gap = 44;
      const run = this.ctx.reducedMotion ? 0 : (t / 9) % gap;
      const v = (along: number, side: number) => new Phaser.Math.Vector2(cx + ux * along - uy * side, cy + uy * along + ux * side * 0.6);
      for (let d = from + run; d < to; d += gap) {
        const k = Math.min(1, (d - from) / 40, (to - d) / 30 + 0.35);
        const pts = [v(d - 12, -24), v(d + 10, 0), v(d - 12, 24)];
        g.lineStyle(13, HEX.ink, 0.6 * k);
        g.strokePoints(pts);
        g.lineStyle(7, slide.body ? HEX.sun : HEX.paper, 0.95 * k);
        g.strokePoints(pts);
      }
    }
    const foe = slide.body as Fighter | null;
    if (!foe) return;
    const pulse = this.ctx.reducedMotion ? 1 : 1 + Math.sin(t / 90) * 0.08;
    g.lineStyle(13, HEX.ink, 0.7);
    g.strokeEllipse(foe.x, foe.y + 2, 150 * pulse, 54 * pulse);
    g.lineStyle(7, HEX.sun, 1);
    g.strokeEllipse(foe.x, foe.y + 2, 150 * pulse, 54 * pulse);
  }
  private dashedRing(g: Phaser.GameObjects.Graphics, x: number, y: number, rx: number, ry: number, spin: number, width: number, color: number, alpha: number) {
    const dashes = 10;
    const slot = (Math.PI * 2) / dashes;
    g.lineStyle(width, color, alpha);
    for (let i = 0; i < dashes; i += 1) {
      const from = spin + i * slot;
      g.beginPath();
      for (let s = 0; s <= 6; s += 1) {
        const ang = from + (s / 6) * slot * 0.62;
        const px = x + Math.cos(ang) * rx;
        const py = y + Math.sin(ang) * ry;
        if (s === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
    }
  }
  private flightZ(d: number, range: number, special: boolean) {
    const p = d / range;
    const drop = p > 0.72 ? ((p - 0.72) / 0.28) ** 2 : 0;
    const lift = PILLOW.lift * (special ? SPECIAL.lift : 1);
    return Math.max(0, lift + Math.sin(Math.min(1, p) * Math.PI) * (special ? 70 : 22) - drop * lift);
  }}
