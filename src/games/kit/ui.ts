import * as Phaser from "phaser";
import type { GameHostContext } from "@/games/types";
import { CSS, HEX } from "./colors";
import { fillRound } from "./shapes";

const SCREEN_W = 1920;

export type Fonts = { display: string; body: string; hand: string; round?: string };

export type TextOpts = {
  size: number;
  color: string;
  font: string;
  stroke?: number;
  shadow?: boolean;
  align?: "left" | "center" | "right";
  wrap?: number;
};

export function cartoonText(scene: Phaser.Scene, x: number, y: number, text: string, opts: TextOpts) {
  const stroke = opts.stroke ?? 0.2;
  const t = scene.add.text(x, y, text, {
    fontFamily: opts.font,
    fontSize: `${opts.size}px`,
    color: opts.color,
    stroke: CSS.ink,
    strokeThickness: stroke > 0 ? Math.max(3, Math.round(opts.size * stroke)) : 0,
    align: opts.align ?? "left",
    padding: { x: Math.ceil(opts.size * 0.12), y: Math.ceil(opts.size * 0.12) },
    wordWrap: opts.wrap ? { width: opts.wrap } : undefined,
  });
  if (opts.shadow !== false) {
    t.setShadow(Math.max(2, Math.round(opts.size * 0.06)), Math.max(2, Math.round(opts.size * 0.08)), CSS.ink, 0, true, true);
  }
  return t;
}

export function glyphOffset(text: Phaser.GameObjects.Text) {
  if (!text.text) return 0;
  const { ascent, descent } = text.getTextMetrics();
  text.style.syncFont(text.canvas, text.context);
  const m = text.context.measureText(text.text);
  return (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent - ascent + descent) / 2;
}

export function centerGlyphs(text: Phaser.GameObjects.Text) {
  return text.setY(glyphOffset(text));
}

export function fitText(text: Phaser.GameObjects.Text, maxWidth: number, baseSize: number, minSize: number) {
  let size = baseSize;
  text.setFontSize(size);
  while (text.width > maxWidth && size > minSize) {
    size -= 2;
    text.setFontSize(size);
  }
}

export function evenLines(text: Phaser.GameObjects.Text, full: string, maxWidth: number) {
  text.setText(full);
  const words = full.split(" ");
  if (text.width <= maxWidth || words.length < 2) return full;
  let best = full;
  let widest = Infinity;
  for (let i = 1; i < words.length; i += 1) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    const w = Math.max(text.setText(a).width, text.setText(b).width);
    if (w < widest) {
      widest = w;
      best = `${a}\n${b}`;
    }
  }
  text.setText(full);
  return best;
}

export function fitLine(text: Phaser.GameObjects.Text, full: string, maxWidth: number, baseSize: number, minSize: number) {
  text.setText(full).setFontSize(baseSize);
  let size = baseSize;
  while (text.width > maxWidth && size > minSize) {
    size -= Math.max(0.5, baseSize / 30);
    text.setFontSize(size);
  }
  let n = full.length;
  while (n > 1 && text.width > maxWidth) {
    n -= 1;
    text.setText(`${full.slice(0, n).trimEnd()}…`);
  }
}

const PLATE_TIERS = {
  card: { line: 6, shadowX: 8, shadowY: 10, radius: 28 },
  plate: { line: 5, shadowX: 6, shadowY: 7, radius: 22 },
  chip: { line: 4, shadowX: 4, shadowY: 5, radius: 15 },
};

const PHONE_PLATE = 0.6;

export type PlateTier = keyof typeof PLATE_TIERS;

export type PlateOpts = { tier?: PlateTier; k?: number; radius?: number; fill?: number; alpha?: number; flat?: boolean; fade?: number; outline?: number };

export function plateScale(unit: number) {
  return unit * PHONE_PLATE;
}

export function plate(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, opts: PlateOpts = {}) {
  const tier = PLATE_TIERS[opts.tier ?? "plate"];
  const k = opts.k ?? 1;
  const r = Math.min(opts.radius ?? tier.radius * k, w / 2, h / 2);
  const fade = opts.fade ?? 1;
  if (!opts.flat) {
    g.fillStyle(HEX.ink, fade);
    fillRound(g, x + tier.shadowX * k, y + tier.shadowY * k, w, h, r);
  }
  g.fillStyle(opts.fill ?? HEX.paper, (opts.alpha ?? 1) * fade);
  fillRound(g, x, y, w, h, r);
  g.lineStyle(tier.line * k, opts.outline ?? HEX.ink, fade);
  g.strokeRoundedRect(x, y, w, h, r);
}

type BalloonTail = readonly [number, number, number, number, number, number];

export type Point = { x: number; y: number };

type BalloonStyle = { fill?: number; ink?: number; line: number; shadow: readonly [number, number] };

function roundedRectPoints(x: number, y: number, w: number, h: number, r: number) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  const steps = Math.max(3, Math.ceil(k / 2.5));
  const pts: Point[] = [];
  const corners = [
    [x + w - k, y + k, -Math.PI / 2],
    [x + w - k, y + h - k, 0],
    [x + k, y + h - k, Math.PI / 2],
    [x + k, y + k, Math.PI],
  ];
  for (const [cx, cy, from] of corners) {
    for (let i = 0; i <= steps; i += 1) {
      const a = from + (i / steps) * (Math.PI / 2);
      pts.push({ x: cx + Math.cos(a) * k, y: cy + Math.sin(a) * k });
    }
  }
  return dedupe(pts);
}

function withTail(points: readonly Point[], tail: BalloonTail) {
  const n = points.length;
  const nearest = (px: number, py: number) => {
    let best = { u: 0, x: points[0].x, y: points[0].y, d: Infinity };
    for (let i = 0; i < n; i += 1) {
      const a = points[i];
      const b = points[(i + 1) % n];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const t = Phaser.Math.Clamp(((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const x = a.x + dx * t;
      const y = a.y + dy * t;
      const d = (px - x) ** 2 + (py - y) ** 2;
      if (d < best.d) best = { u: i + t, x, y, d };
    }
    return best;
  };
  let a = nearest(tail[0], tail[1]);
  let b = nearest(tail[2], tail[3]);
  if ((b.u - a.u + n) % n > n / 2) [a, b] = [b, a];
  const out: Point[] = [
    { x: a.x, y: a.y },
    { x: tail[4], y: tail[5] },
    { x: b.x, y: b.y },
  ];
  const span = (a.u - b.u + n) % n;
  for (let j = Math.floor(b.u) + 1; j - b.u < span; j += 1) out.push({ x: points[j % n].x, y: points[j % n].y });
  return dedupe(out);
}

function dedupe(pts: Point[]) {
  const out = pts.filter((p, i) => i === 0 || Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) > 0.05);
  while (out.length > 2 && Math.hypot(out[0].x - out[out.length - 1].x, out[0].y - out[out.length - 1].y) <= 0.05) out.pop();
  return out;
}

function drawBalloon(g: Phaser.GameObjects.Graphics, shape: readonly Point[], tail: BalloonTail | null, style: BalloonStyle) {
  const { fill = HEX.paper, ink = HEX.ink, line, shadow } = style;
  const outline = tail ? withTail(shape, tail) : [...shape];
  g.fillStyle(ink, 1);
  g.fillPoints(
    shape.map((p) => ({ x: p.x + shadow[0], y: p.y + shadow[1] })),
    true,
    true,
  );
  g.fillStyle(fill, 1);
  g.fillPoints(outline, true, true);
  g.lineStyle(line, ink, 1);
  g.strokePoints(outline, true, true);
  g.fillStyle(ink, 1);
  for (const p of outline) g.fillCircle(p.x, p.y, line / 2);
}

export const BALLOON_FONT = 32;
export const BALLOON_RADIUS = 16;

const SPEECH = { radius: BALLOON_RADIUS, line: 5, shadow: [5, 6] as const, base: 12, min: 19, max: 38, lean: 0.7 };

const THOUGHT_DOTS = [
  { at: 12, r: 9 },
  { at: 28, r: 5.5 },
] as const;

const DOT_RING = 2.5;
const DOT_SHADOW = [3, 4] as const;

export type BalloonLook = { k?: number; fill?: number; ink?: number; clearTop?: readonly [number, number] };

export type SpeechLook = BalloonLook & { radius?: number; shape?: readonly Point[] };

type Aim = { base: Point; n: Point; t: Point; reach: number; lean: number };

function aimAt(x: number, y: number, w: number, h: number, r: number, to: Point, half: number, clearTop?: readonly [number, number]): Aim | null {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const dx = to.x - cx;
  const dy = to.y - cy;
  const side = Math.abs(dx) - w / 2 > Math.abs(dy) - h / 2;
  const sx = Math.sign(dx) || 1;
  const sy = Math.sign(dy) || 1;
  const reach = side ? Math.abs(dx) - w / 2 : Math.abs(dy) - h / 2;
  if (reach <= 0) return null;
  const lo = (side ? y : x) + r + half;
  const hi = (side ? y + h : x + w) - r - half;
  const want = side ? to.y : to.x;
  let along = lo <= hi ? Phaser.Math.Clamp(want, lo, hi) : side ? cy : cx;
  if (!side && sy < 0 && clearTop) {
    const a = clearTop[0] - half;
    const b = clearTop[1] + half;
    if (along > a && along < b) {
      const free = [a, b].filter((v) => v >= lo && v <= hi);
      if (free.length) along = free.reduce((p, q) => (Math.abs(q - want) < Math.abs(p - want) ? q : p));
    }
  }
  return {
    base: side ? { x: cx + (sx * w) / 2, y: along } : { x: along, y: cy + (sy * h) / 2 },
    n: side ? { x: sx, y: 0 } : { x: 0, y: sy },
    t: side ? { x: 0, y: 1 } : { x: 1, y: 0 },
    reach,
    lean: Phaser.Math.Clamp((want - along) / reach, -SPEECH.lean, SPEECH.lean),
  };
}

function lookStyle(k: number, look: BalloonLook): BalloonStyle {
  return { fill: look.fill, ink: look.ink, line: SPEECH.line * k, shadow: [SPEECH.shadow[0] * k, SPEECH.shadow[1] * k] };
}

export function speechBalloon(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, to: Point | null, look: SpeechLook = {}) {
  const k = look.k ?? 1;
  const r = Math.min(look.radius ?? SPEECH.radius * k, w / 2, h / 2);
  const half = SPEECH.base * k;
  const a = to ? aimAt(x, y, w, h, r, to, half, look.clearTop) : null;
  let tail: BalloonTail | null = null;
  if (a) {
    const len = Phaser.Math.Clamp(a.reach, SPEECH.min * k, SPEECH.max * k);
    const tip = { x: a.base.x + (a.n.x + a.t.x * a.lean) * len, y: a.base.y + (a.n.y + a.t.y * a.lean) * len };
    tail = [a.base.x - a.t.x * half, a.base.y - a.t.y * half, a.base.x + a.t.x * half, a.base.y + a.t.y * half, tip.x, tip.y];
  }
  drawBalloon(g, look.shape ?? roundedRectPoints(x, y, w, h, r), tail, lookStyle(k, look));
}

export function thoughtBalloon(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, to: Point | null, look: BalloonLook = {}) {
  const k = look.k ?? 1;
  const fill = look.fill ?? HEX.paper;
  const ink = look.ink ?? HEX.ink;
  drawBalloon(g, roundedRectPoints(x, y, w, h, h / 2), null, lookStyle(k, look));
  const a = to ? aimAt(x, y, w, h, h / 2, to, 0, look.clearTop) : null;
  if (!a) return;
  const dx = a.n.x + a.t.x * a.lean;
  const dy = a.n.y + a.t.y * a.lean;
  const len = Math.hypot(dx, dy);
  for (const dot of THOUGHT_DOTS) {
    const px = a.base.x + (dx / len) * dot.at * k;
    const py = a.base.y + (dy / len) * dot.at * k;
    g.fillStyle(ink, 1);
    g.fillCircle(px + DOT_SHADOW[0] * k, py + DOT_SHADOW[1] * k, (dot.r + DOT_RING) * k);
    g.fillCircle(px, py, (dot.r + DOT_RING) * k);
    g.fillStyle(fill, 1);
    g.fillCircle(px, py, dot.r * k);
  }
}

export type BubbleSide = "above" | "right";

export function evenWrap(text: Phaser.GameObjects.Text, width: number) {
  const { style } = text;
  style.wordWrapWidth = width;
  const lines = text.getWrappedText().length;
  let low = width / 2;
  let high = width;
  for (let i = 0; lines > 1 && i < 6; i += 1) {
    style.wordWrapWidth = (low + high) / 2;
    if (text.getWrappedText().length > lines) low = style.wordWrapWidth;
    else high = style.wordWrapWidth;
  }
  text.setWordWrapWidth(high);
}

export class Bubble {
  readonly container: Phaser.GameObjects.Container;
  private gfx: Phaser.GameObjects.Graphics;
  private text: Phaser.GameObjects.Text;
  private hideTimer?: Phaser.Time.TimerEvent;
  private baseScale = 1;
  private evenWidth: number | null = null;
  private bounds = { left: 0, right: SCREEN_W, top: 0 };
  private k: number;
  private calm: boolean;
  private shown: ReturnType<Bubble["box"]> | null = null;
  private anchorY = 0;

  constructor(
    private scene: Phaser.Scene,
    fonts: Fonts,
    private tail: "left" | "right",
    size = 34,
    depth = 16,
  ) {
    this.gfx = scene.add.graphics();
    this.text = scene.add
      .text(0, 0, "", {
        fontFamily: fonts.display,
        fontSize: `${size}px`,
        color: CSS.ink,
        align: "center",
        padding: { x: 4, y: 4 },
        lineSpacing: -4,
      })
      .setOrigin(0.5);
    this.container = scene.add.container(0, 0, [this.gfx, this.text]).setDepth(depth).setVisible(false);
    this.k = size / BALLOON_FONT;
    this.calm = Boolean((scene.registry.get("ctx") as GameHostContext | undefined)?.reducedMotion);
  }

  setBaseScale(scale: number) {
    this.baseScale = scale;
    if (this.container.visible) this.container.setScale(scale);
  }

  setBounds(left: number, right: number, top = 0) {
    this.bounds = { left, right, top };
  }

  setWrap(width: number | null, even = false) {
    this.evenWidth = even ? width : null;
    this.text.setWordWrapWidth(width);
  }

  private layout(text: string, x: number, y: number, side: BubbleSide) {
    this.text.setText(text);
    if (this.evenWidth) evenWrap(this.text, this.evenWidth);
    const w = this.text.width + 40;
    const h = this.text.height + 20;
    const left = side === "right" ? 30 : this.tail === "left" ? -34 : -(w - 34);
    const top = side === "right" ? -h / 2 : -h - 24;
    const s = this.baseScale;
    const cx = Phaser.Math.Clamp(x, this.bounds.left + 12 - left * s, this.bounds.right - 12 - (left + w) * s);
    const cy = Math.max(y, this.bounds.top + 12 - top * s);
    return { w, h, left, top, cx, cy, rect: { x: cx + left * s, y: cy + top * s, w: w * s, h: (h + (side === "right" ? 0 : 24)) * s } };
  }

  box(text: string, x: number, y: number, side: BubbleSide = "above") {
    return this.layout(text, x, y, side).rect;
  }

  areaAt(y = this.container.y) {
    return this.container.visible && this.shown ? { ...this.shown, y: this.shown.y + y - this.anchorY } : null;
  }

  say(text: string, x: number, y: number, duration = 1400, side: BubbleSide = "above") {
    const { w, h, left, top, cx, cy, rect } = this.layout(text, x, y, side);
    this.shown = rect;
    this.anchorY = cy;
    const g = this.gfx;
    g.clear();
    const s = this.baseScale;
    speechBalloon(g, left, top, w, h, side === "right" ? { x: 0, y: 0 } : { x: (x - cx) / s, y: 0 }, { k: this.k });
    this.text.setPosition(left + w / 2, top + h / 2);
    this.container.setPosition(cx, cy);
    this.scene.tweens.killTweensOf(this.container);
    this.container.setVisible(true).setAlpha(1).setScale(this.calm ? s : s * 0.4);
    if (!this.calm) this.scene.tweens.add({ targets: this.container, scale: s, duration: 200, ease: "Back.easeOut" });
    this.hideTimer?.remove();
    this.hideTimer = this.scene.time.delayedCall(duration, () => this.hide());
  }

  hide() {
    this.hideTimer?.remove();
    if (!this.container.visible) return;
    this.scene.tweens.killTweensOf(this.container);
    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      scale: this.calm ? this.baseScale : this.baseScale * 0.85,
      duration: 140,
      onComplete: () => this.container.setVisible(false),
    });
  }
}

