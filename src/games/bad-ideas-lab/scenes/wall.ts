import * as Phaser from "phaser";
import type { LabCopy } from "../copy";
import { LEVELS, type Rect } from "../levels";
import type { Fonts } from "../../kit/ui";
import { CSS, HEX } from "@/games/kit/colors";

export type Sky = "day" | "afternoon" | "sunset" | "dusk";

const SKY: Partial<Record<string, Sky>> = { kibble: "afternoon", vinyl: "afternoon", strike: "sunset", chain: "dusk" };

const SKY_BANDS: Record<Exclude<Sky, "day">, { top: number; bottom: number; hills: number; cloud: number }> = {
  afternoon: { top: 0x9fd3f2, bottom: 0xfbe0b0, hills: 0x9cc94d, cloud: HEX.paper },
  sunset: { top: 0xf29a64, bottom: HEX.sunPale, hills: 0x6f9a45, cloud: 0xffe2c9 },
  dusk: { top: HEX.plum700, bottom: 0xf08aa8, hills: 0x4a4a78, cloud: 0xe9c6e0 },
};

const WARM: Partial<Record<Sky, { color: string; alpha: number }>> = {
  sunset: { color: "255,170,90", alpha: 0.2 },
  dusk: { color: "240,120,170", alpha: 0.16 },
};

const GLASS = { x: 1333.5, y: 131.5, w: 190.5, h: 138, r: 3 };
const HILLS = [
  [1333.5, 238],
  [1389, 215.5],
  [1434, 235],
  [1479, 211],
  [1524, 230.5],
  [1524, 269.5],
  [1333.5, 269.5],
];

const CHART = { x: 214, y: 554, w: 236, h: 168, angle: -3, worn: -5, fold: { a: [78, 84], c: [118, 50], b: [84.4, 44.5] } };
const SIGN = { nail: { x: 1565, y: 185 }, w: 160, h: 134, inset: 9, band: 60, text: 23, tilt: 4, hang: 17 };
const CRACK = { x: 1030, y: 40 };
const OUTLET = { x: 1684, y: 718, socket: { x: 1698, y: 743 } };
const GARLAND = { y: 46, hooks: [1360, 1150, 1030, 830, 630], sag: 0.17, spacing: 52, from: { x: 1406, y: 150 } };
const BULBS = [HEX.sun, HEX.bubblegum, HEX.mint, HEX.tangerine, HEX.screen, HEX.plum300];

const LINE = { sign: 3.2, chart: 3.5, fine: 2, tape: 2, garland: 2.5 };
const DEPTH = { glow: 0.1, sky: 0.15, mark: 0.4, wall: 0.5, dim: 2.25, garland: 2.3 };

export const WALL_DECOR: Rect[] = [
  { x: 1552, y: 172, w: 172, h: 190 },
  { x: 88, y: 448, w: 254, h: 204 },
];

export function skyOf(levelIndex: number): Sky {
  return SKY[LEVELS[levelIndex].id] ?? "day";
}

function since(levelIndex: number, id: string) {
  return levelIndex >= LEVELS.findIndex((l) => l.id === id);
}

function mix(a: number, b: number, t: number) {
  const ca = Phaser.Display.Color.IntegerToColor(a);
  const cb = Phaser.Display.Color.IntegerToColor(b);
  const c = Phaser.Display.Color.Interpolate.ColorWithColor(ca, cb, 100, Math.round(t * 100));
  return Phaser.Display.Color.GetColor(c.r, c.g, c.b);
}

function radialTexture(scene: Phaser.Scene, key: string, size: number, rgb: string, alpha: number) {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, size, size);
  if (!tex) return key;
  const ctx = tex.getContext();
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.5, `rgba(${rgb},${alpha * 0.45})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  tex.refresh();
  return key;
}

function shadeTexture(scene: Phaser.Scene, key: string, w: number, h: number) {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return key;
  const ctx = tex.getContext();
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(29,24,48,0.16)");
  g.addColorStop(0.55, "rgba(29,24,48,0.07)");
  g.addColorStop(1, "rgba(29,24,48,0.03)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  tex.refresh();
  return key;
}

function sootTexture(scene: Phaser.Scene) {
  const key = "lab-soot";
  if (scene.textures.exists(key)) return key;
  const w = 120;
  const h = 150;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return key;
  const ctx = tex.getContext();
  const blobs: [number, number, number, number][] = [
    [60, 138, 46, 0.34],
    [54, 116, 40, 0.26],
    [66, 92, 34, 0.2],
    [57, 68, 28, 0.15],
    [64, 44, 22, 0.1],
    [40, 122, 22, 0.14],
    [82, 110, 20, 0.12],
  ];
  for (const [x, y, r, a] of blobs) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(29,24,48,${a})`);
    g.addColorStop(1, "rgba(29,24,48,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.fillStyle = "rgba(29,24,48,0.3)";
  for (const [x, y, r] of [
    [36, 100, 2.2],
    [84, 78, 1.8],
    [52, 56, 1.5],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  tex.refresh();
  return key;
}

type Bulb = { off: Phaser.GameObjects.Graphics; on: Phaser.GameObjects.Graphics; glow: Phaser.GameObjects.Image };

export class WallStory {
  readonly sky: Sky;
  private bulbs: Bulb[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly levelIndex: number,
    private readonly fonts: Fonts,
    private readonly reduced: boolean,
    private readonly text: LabCopy["world"],
  ) {
    this.sky = skyOf(levelIndex);
    this.drawSky();
    this.drawChart();
    this.drawSign();
    if (this.since("juice")) this.drawCrack();
    if (this.since("juice")) this.drawSoot();
    if (this.sky === "dusk") this.drawAdapter();
    if (this.sky === "dusk") this.drawEvening();
  }

  get cloudColor() {
    return this.sky === "day" ? HEX.paper : SKY_BANDS[this.sky].cloud;
  }

  private since(id: string) {
    return since(this.levelIndex, id);
  }

  private drawSky() {
    const s = this.scene;
    const warm = WARM[this.sky];
    if (warm) {
      const key = radialTexture(s, `lab-warm-${this.sky}`, 256, warm.color, warm.alpha);
      s.add.image(1428, 230, key).setDisplaySize(760, 760).setDepth(DEPTH.glow);
    }
    if (this.sky === "day") return;
    const bands = SKY_BANDS[this.sky];
    const g = s.add.graphics().setDepth(DEPTH.sky);
    const steps = 14;
    const bandH = GLASS.h / steps;
    for (let i = 0; i < steps; i += 1) {
      g.fillStyle(mix(bands.top, bands.bottom, i / (steps - 1)), 1);
      g.fillRect(GLASS.x, GLASS.y + i * bandH, GLASS.w, bandH + 0.6);
    }
    if (this.sky === "sunset") {
      g.fillStyle(HEX.sun, 1);
      g.lineStyle(2.1, HEX.ink, 1);
      g.fillCircle(1458, 222, 17);
      g.strokeCircle(1458, 222, 17);
    }
    if (this.sky === "dusk") {
      g.fillStyle(HEX.paper, 1);
      g.fillCircle(1372, 160, 9);
      g.fillStyle(mix(bands.top, bands.bottom, (160 - GLASS.y) / GLASS.h), 1);
      g.fillCircle(1377, 156, 8);
      g.fillStyle(HEX.sunPale, 1);
      for (const [x, y, r] of [
        [1414, 150, 2.6],
        [1496, 166, 2.2],
        [1462, 186, 1.8],
      ]) {
        g.fillCircle(x, y, r);
      }
    }
    const hills = HILLS.map(([x, y]) => new Phaser.Math.Vector2(x, y));
    g.fillStyle(bands.hills, 1);
    g.fillPoints(hills, true);
    g.lineStyle(2.1, HEX.ink, 1);
    g.strokePoints(hills.slice(0, 5), false);
  }

  private drawChart() {
    const s = this.scene;
    const worn = this.since("remote");
    const clawed = this.since("kibble");
    const { w, h, fold } = CHART;
    const hw = w / 2;
    const hh = h / 2;
    const body = worn
      ? [
          [-hw + 4, -hh],
          [hw - 4, -hh],
          [hw, -hh + 4],
          [fold.c[0], fold.c[1]],
          [fold.a[0], fold.a[1]],
          [-hw + 4, hh],
          [-hw, hh - 4],
          [-hw, -hh + 4],
        ]
      : [
          [-hw + 4, -hh],
          [hw - 4, -hh],
          [hw, -hh + 4],
          [hw, hh - 4],
          [hw - 4, hh],
          [-hw + 4, hh],
          [-hw, hh - 4],
          [-hw, -hh + 4],
        ];
    const pts = body.map(([x, y]) => new Phaser.Math.Vector2(x, y));
    const shade = s.add.graphics();
    shade.fillStyle(HEX.ink, 0.14);
    shade.fillPoints(
      pts.map((p) => new Phaser.Math.Vector2(p.x + 6, p.y + 8)),
      true,
    );
    const g = s.add.graphics();
    g.fillStyle(0x8fd4f7, 1);
    g.fillPoints(pts, true);
    g.lineStyle(3.5, HEX.paper, 1);
    g.strokePoints(
      [
        [-94, 46],
        [-34, 6],
        [26, 26],
        [86, -34],
      ].map(([x, y]) => new Phaser.Math.Vector2(x, y)),
      false,
    );
    g.strokeCircle(-34, 6, 12);
    g.strokeCircle(86, -34, 18);
    for (const [x1, y1, x2, y2] of [
      [-94, -54, -14, -54],
      [-94, -38, -44, -38],
      [36, 56, 96, 56],
      [46, 42, 86, 42],
    ]) {
      g.lineBetween(x1, y1, x2, y2);
    }
    if (clawed) this.drawClaws(g);
    g.lineStyle(LINE.chart, HEX.ink, 1);
    g.strokePoints(pts, true);
    const parts: Phaser.GameObjects.GameObject[] = [shade, g];
    if (worn) {
      const flap = s.add.graphics();
      const [a, c, b] = [fold.a, fold.c, fold.b].map(([x, y]) => new Phaser.Math.Vector2(x, y));
      flap.fillStyle(HEX.ink, 0.16);
      flap.fillTriangle(a.x - 3, a.y + 4, c.x - 4, c.y + 3, b.x - 6, b.y + 7);
      flap.fillStyle(0xdcf1fc, 1);
      flap.fillPoints([a, c, b], true);
      flap.lineStyle(LINE.chart, HEX.ink, 1);
      flap.strokePoints([a, c, b], true);
      parts.push(flap);
    }
    const tape = s.add.graphics();
    tape.fillStyle(HEX.sun, 0.85);
    tape.lineStyle(2.1, HEX.ink, 1);
    tape.fillRoundedRect(-23, -11, 46, 22, 3);
    tape.strokeRoundedRect(-23, -11, 46, 22, 3);
    tape.setPosition(3.5, -85).setAngle(7);
    parts.push(tape);
    s.add
      .container(CHART.x, CHART.y, parts)
      .setAngle(worn ? CHART.worn : CHART.angle)
      .setDepth(DEPTH.wall);
  }

  private drawClaws(g: Phaser.GameObjects.Graphics) {
    for (let i = 0; i < 3; i += 1) {
      const x1 = -106 + i * 18;
      const y1 = 14 + i * 4;
      const x2 = x1 + 24;
      const y2 = 84;
      const nx = 4.4;
      g.fillStyle(0xb6acd9, 1);
      g.fillTriangle(x1, y1, x2 - nx, y2, x2 + nx, y2);
      g.lineStyle(1.6, HEX.ink, 0.85);
      g.lineBetween(x1, y1, x2 - nx, y2);
      g.lineBetween(x1, y1, x2 + nx, y2);
    }
  }

  private drawSign() {
    const s = this.scene;
    const { w, h, inset, band } = SIGN;
    const zero = this.since("toast");
    const tilt = this.since("strike") ? SIGN.hang : this.since("remote") ? SIGN.tilt : 0;
    const right = w - inset * 2;
    if (tilt === SIGN.hang) {
      const hole = s.add.graphics().setDepth(DEPTH.wall - 0.01);
      hole.fillStyle(HEX.ink, 0.5);
      hole.fillCircle(SIGN.nail.x + right, SIGN.nail.y, 3);
    }
    const left = -inset;
    const top = -inset;
    const shade = s.add.graphics();
    shade.fillStyle(HEX.ink, 0.14);
    shade.fillRoundedRect(left + 7, top + 9, w, h, 10);
    const g = s.add.graphics();
    g.fillStyle(HEX.paper, 1);
    g.fillRoundedRect(left, top, w, h, 10);
    g.fillStyle(HEX.plum700, 1);
    g.fillRoundedRect(left, top, w, band, { tl: 10, tr: 10, bl: 0, br: 0 });
    g.lineStyle(2.2, HEX.ink, 1);
    g.lineBetween(left, top + band, left + w, top + band);
    g.lineStyle(LINE.sign, HEX.ink, 1);
    g.strokeRoundedRect(left, top, w, h, 10);
    g.fillStyle(HEX.steel, 1);
    g.lineStyle(1.6, HEX.ink, 1);
    for (const nx of tilt === SIGN.hang ? [0] : [0, right]) {
      g.fillCircle(nx, 0, 4);
      g.strokeCircle(nx, 0, 4);
    }
    const title = s.add
      .text(left + w / 2, top + band / 2 + 1, this.text.accidents, {
        fontFamily: this.fonts.display,
        fontSize: `${SIGN.text}px`,
        color: CSS.paper,
        align: "center",
        lineSpacing: -1,
        padding: { x: 2, y: 2 },
      })
      .setOrigin(0.5);
    const room = w - 18;
    if (title.width > room) title.setScale(room / title.width);
    const mid = { x: left + w / 2, y: top + band + (h - band) / 2 + 1 };
    const digit = s.add.text(mid.x, mid.y + 2, "7", { fontFamily: this.fonts.display, fontSize: "44px", color: CSS.plum700, padding: { x: 2, y: 2 } }).setOrigin(0.5);
    const parts: Phaser.GameObjects.GameObject[] = [shade, g, title, digit];
    if (zero) {
      const note = s.add.graphics();
      note.fillStyle(HEX.white, 1);
      note.lineStyle(2, HEX.ink, 1);
      note.fillRect(-28, -24, 56, 50);
      note.strokeRect(-28, -24, 56, 50);
      note.fillStyle(HEX.tomato, 1);
      note.lineStyle(1.6, HEX.ink, 1);
      note.fillCircle(0, -18, 4.5);
      note.strokeCircle(0, -18, 4.5);
      const zeroText = s.add.text(0, 6, "0", { fontFamily: this.fonts.hand, fontSize: "50px", color: CSS.tomato, padding: { x: 2, y: 2 } }).setOrigin(0.5);
      parts.push(s.add.container(mid.x + 3, mid.y + 1, [note, zeroText]).setAngle(-7));
    }
    s.add.container(SIGN.nail.x, SIGN.nail.y, parts).setAngle(tilt).setDepth(DEPTH.wall);
  }

  private drawCrack() {
    const s = this.scene;
    const { x, y } = CRACK;
    const g = s.add.graphics().setDepth(DEPTH.mark);
    g.fillStyle(HEX.ink, 0.16);
    g.fillEllipse(x + 2, y + 6, 34, 11);
    g.lineStyle(LINE.fine, HEX.ink, 0.5);
    g.strokePoints(
      [
        [x, y + 4],
        [x - 9, y + 26],
        [x - 3, y + 44],
        [x - 15, y + 66],
        [x - 10, y + 80],
      ].map(([px, py]) => new Phaser.Math.Vector2(px, py)),
      false,
    );
    g.lineBetween(x - 9, y + 26, x + 12, y + 38);
    g.lineBetween(x - 3, y + 44, x + 8, y + 58);
    if (!this.since("remote")) return;
    const tape = (cx: number, cy: number, angle: number) => {
      const t = s.add.graphics();
      const hw = 36;
      const hh = 8;
      const pts = [
        [-hw, -hh],
        [hw - 3, -hh],
        [hw, -hh + 4],
        [hw - 3, 0],
        [hw, hh - 3],
        [hw - 2, hh],
        [-hw + 2, hh],
        [-hw, hh - 4],
        [-hw + 3, 0],
        [-hw, -hh + 3],
      ].map(([px, py]) => new Phaser.Math.Vector2(px, py));
      t.fillStyle(0xc9d2de, 1);
      t.fillPoints(pts, true);
      t.lineStyle(LINE.tape, HEX.ink, 1);
      t.strokePoints(pts, true);
      t.lineStyle(1.2, HEX.paper, 0.7);
      t.lineBetween(-hw + 8, -3, hw - 10, -3);
      return t.setPosition(cx, cy).setAngle(angle).setDepth(DEPTH.mark + 0.01);
    };
    tape(x - 6, y + 44, 34);
    tape(x - 6, y + 44, -34);
  }

  private drawSoot() {
    const s = this.scene;
    const key = sootTexture(s);
    const heavy = this.since("strike");
    s.add
      .image(OUTLET.x, OUTLET.y + 6, key)
      .setOrigin(0.5, 1)
      .setScale(heavy ? 1.3 : 1)
      .setDepth(DEPTH.mark);
  }

  private drawAdapter() {
    const s = this.scene;
    const { x, y } = OUTLET.socket;
    const g = s.add.graphics().setDepth(DEPTH.mark + 0.02);
    const cord = (pts: [number, number][], color: number) => {
      const curve = new Phaser.Curves.Spline(pts.map(([px, py]) => new Phaser.Math.Vector2(px, py)));
      g.lineStyle(6, HEX.ink, 1);
      curve.draw(g, 24);
      g.lineStyle(2.6, color, 1);
      curve.draw(g, 24);
    };
    cord(
      [
        [x - 20, y + 16],
        [x - 34, y + 70],
        [x - 70, y + 150],
        [x - 120, y + 183],
      ],
      HEX.tomato,
    );
    cord(
      [
        [x + 4, y + 22],
        [x + 10, y + 90],
        [x + 46, y + 160],
        [x + 90, y + 183],
      ],
      HEX.mint,
    );
    g.fillStyle(HEX.paper, 1);
    g.lineStyle(3, HEX.ink, 1);
    g.fillRoundedRect(x - 30, y - 12, 44, 34, 6);
    g.strokeRoundedRect(x - 30, y - 12, 44, 34, 6);
    g.fillStyle(HEX.ink, 1);
    for (const px of [x - 20, x - 8, x + 4]) g.fillRect(px - 1.5, y - 2, 3, 9);
    g.fillStyle(HEX.tomato, 1);
    g.lineStyle(2, HEX.ink, 1);
    g.fillRoundedRect(x - 26, y + 12, 12, 10, 2);
    g.strokeRoundedRect(x - 26, y + 12, 12, 10, 2);
    g.fillStyle(HEX.mint, 1);
    g.fillRoundedRect(x - 2, y + 12, 12, 10, 2);
    g.strokeRoundedRect(x - 2, y + 12, 12, 10, 2);
  }

  private drawEvening() {
    const s = this.scene;
    const key = shadeTexture(s, "lab-evening", 16, 256);
    s.add.image(0, 40, key).setOrigin(0).setDisplaySize(1920, 890).setDepth(DEPTH.dim);
    const g = s.add.graphics().setDepth(DEPTH.garland);
    const { y, hooks, from } = GARLAND;
    const wire: Phaser.Math.Vector2[] = [new Phaser.Math.Vector2(from.x, from.y), new Phaser.Math.Vector2(hooks[0] + 14, y + 8)];
    const spots: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < hooks.length - 1; i += 1) {
      const a = hooks[i];
      const b = hooks[i + 1];
      const len = Math.abs(b - a);
      const sag = len * GARLAND.sag;
      const at = (t: number) => new Phaser.Math.Vector2(a + (b - a) * t, y + Math.sin(Math.PI * t) * sag);
      for (let k = 0; k <= 12; k += 1) wire.push(at(k / 12));
      const count = Math.max(1, Math.round(len / GARLAND.spacing) - 1);
      for (let k = 1; k <= count; k += 1) spots.push(at(k / (count + 1)));
    }
    g.lineStyle(LINE.garland, HEX.ink, 1);
    g.strokePoints(wire, false);
    g.fillStyle(HEX.steel, 1);
    g.lineStyle(2, HEX.ink, 1);
    for (const hx of hooks) {
      g.fillCircle(hx, y, 4.5);
      g.strokeCircle(hx, y, 4.5);
    }
    const glowKey = radialTexture(s, "lab-bulb-glow", 64, "255,226,140", 0.85);
    spots.forEach((p, i) => {
      const color = BULBS[i % BULBS.length];
      const by = p.y + 15;
      const socket = s.add.graphics().setDepth(DEPTH.garland + 0.01);
      socket.fillStyle(HEX.plum800, 1);
      socket.fillRoundedRect(p.x - 4.5, p.y, 9, 8, 2);
      const glow = s.add.image(p.x, by, glowKey).setDisplaySize(84, 84).setAlpha(0).setDepth(DEPTH.garland - 0.01);
      const bulb = (fill: number, alpha: number) => {
        const b = s.add.graphics().setDepth(DEPTH.garland + 0.02);
        b.fillStyle(fill, alpha);
        b.fillEllipse(p.x, by, 15, 19);
        b.lineStyle(2, HEX.ink, 1);
        b.strokeEllipse(p.x, by, 15, 19);
        b.fillStyle(HEX.white, 0.75);
        b.fillEllipse(p.x - 3, by - 4, 4, 6);
        return b;
      };
      const off = bulb(mix(color, 0xa99fcb, 0.7), 1);
      const on = bulb(color, 1).setVisible(false);
      this.bulbs.push({ off, on, glow });
    });
  }

  light() {
    const s = this.scene;
    this.bulbs.forEach((b, i) => {
      const go = () => {
        b.off.setVisible(false);
        b.on.setVisible(true);
        b.glow.setAlpha(1);
        if (this.reduced) return;
        b.glow.setScale(b.glow.scaleX * 0.4);
        s.tweens.add({ targets: b.glow, scale: b.glow.scaleX / 0.4, duration: 260, ease: "Back.easeOut" });
        s.tweens.add({ targets: b.glow, alpha: 0.55, duration: 520, delay: 300 + (i % 3) * 170, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      };
      if (this.reduced) go();
      else s.time.delayedCall(i * 55, go);
    });
  }
}
