import * as Phaser from "phaser";

const SCREEN_W = 1920;

export const INK = "#1d1830";
export const INK_HEX = 0x1d1830;
export const CREAM_HEX = 0xfbf5e6;

export type Fonts = { display: string; body: string; hand: string; round?: string };

type TextOpts = {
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
    stroke: INK,
    strokeThickness: stroke > 0 ? Math.max(3, Math.round(opts.size * stroke)) : 0,
    align: opts.align ?? "left",
    padding: { x: Math.ceil(opts.size * 0.12), y: Math.ceil(opts.size * 0.12) },
    wordWrap: opts.wrap ? { width: opts.wrap } : undefined,
  });
  if (opts.shadow !== false) {
    t.setShadow(Math.max(2, Math.round(opts.size * 0.06)), Math.max(2, Math.round(opts.size * 0.08)), INK, 0, true, true);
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

export function paper(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, r: number, fill = CREAM_HEX, shadow = 7) {
  g.fillStyle(INK_HEX, 1);
  g.fillRoundedRect(x + shadow * 0.85, y + shadow, w, h, r);
  g.fillStyle(fill, 1);
  g.fillRoundedRect(x, y, w, h, r);
  g.lineStyle(5, INK_HEX, 1);
  g.strokeRoundedRect(x, y, w, h, r);
}

export function darkPanel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number) {
  g.fillStyle(INK_HEX, 1);
  g.fillRoundedRect(x + 6, y + 7, w, h, 22);
  g.fillStyle(0x2b2150, 0.94);
  g.fillRoundedRect(x, y, w, h, 22);
  g.lineStyle(5, INK_HEX, 1);
  g.strokeRoundedRect(x, y, w, h, 22);
}

export type BalloonTail = readonly [number, number, number, number, number, number];

export type Point = { x: number; y: number };

export type BalloonStyle = { fill?: number; ink?: number; line?: number; shadow?: readonly [number, number]; shadowAlpha?: number; shadowTail?: boolean };

export function roundedRectPoints(x: number, y: number, w: number, h: number, r: number) {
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

export function drawBalloon(g: Phaser.GameObjects.Graphics, shape: readonly Point[], tail: BalloonTail | null, style: BalloonStyle = {}) {
  const { fill = CREAM_HEX, ink = INK_HEX, line = 5, shadow = [5, 6], shadowAlpha = 1, shadowTail = false } = style;
  const outline = tail ? withTail(shape, tail) : [...shape];
  if (shadow[0] || shadow[1]) {
    g.fillStyle(ink, shadowAlpha);
    g.fillPoints(
      (shadowTail ? outline : shape).map((p) => ({ x: p.x + shadow[0], y: p.y + shadow[1] })),
      true,
      true,
    );
  }
  g.fillStyle(fill, 1);
  g.fillPoints(outline, true, true);
  if (line <= 0) return;
  g.lineStyle(line, ink, 1);
  g.strokePoints(outline, true, true);
  g.fillStyle(ink, 1);
  for (const p of outline) g.fillCircle(p.x, p.y, line / 2);
}

export function balloon(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, r: number, tail: BalloonTail | null, style?: BalloonStyle) {
  drawBalloon(g, roundedRectPoints(x, y, w, h, r), tail, style);
}

export type BubbleSide = "above" | "right";

export class Bubble {
  readonly container: Phaser.GameObjects.Container;
  private gfx: Phaser.GameObjects.Graphics;
  private text: Phaser.GameObjects.Text;
  private hideTimer?: Phaser.Time.TimerEvent;
  private baseScale = 1;
  private bounds = { left: 0, right: SCREEN_W, top: 0 };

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
        color: INK,
        align: "center",
        padding: { x: 4, y: 4 },
        lineSpacing: -4,
      })
      .setOrigin(0.5);
    this.container = scene.add.container(0, 0, [this.gfx, this.text]).setDepth(depth).setVisible(false);
  }

  setBaseScale(scale: number) {
    this.baseScale = scale;
    if (this.container.visible) this.container.setScale(scale);
  }

  setBounds(left: number, right: number, top = 0) {
    this.bounds = { left, right, top };
  }

  setWrap(width: number | null) {
    this.text.setWordWrapWidth(width);
  }

  private layout(text: string, x: number, y: number, side: BubbleSide) {
    this.text.setText(text);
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

  say(text: string, x: number, y: number, duration = 1400, side: BubbleSide = "above") {
    const { w, h, left, top, cx, cy } = this.layout(text, x, y, side);
    const g = this.gfx;
    g.clear();
    balloon(g, left, top, w, h, 18, side === "right" ? [left, -14, left, 14, 0, 0] : [-14, top + h, 14, top + h, 0, 0]);
    this.text.setPosition(left + w / 2, top + h / 2);
    const s = this.baseScale;
    this.container.setPosition(cx, cy);
    this.container.setVisible(true).setAlpha(1).setScale(s * 0.4);
    this.scene.tweens.killTweensOf(this.container);
    this.scene.tweens.add({ targets: this.container, scale: s, duration: 200, ease: "Back.easeOut" });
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
      scale: this.baseScale * 0.85,
      duration: 140,
      onComplete: () => this.container.setVisible(false),
    });
  }
}

