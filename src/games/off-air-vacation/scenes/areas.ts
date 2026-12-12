import * as Phaser from "phaser";
import { DECO_SCALE, type AreaId, type Dir } from "../config";
import type { FolkKey, State } from "../save";
import type { ResortSfx } from "../sounds";
import type { Mood } from "../story";
import type { VacationText } from "../text/pt-BR";
import type { Fonts } from "../../kit/ui";
import { liveTag, type VhsMode } from "../ui/hud";
import { pinUi } from "../ui/journal";
import { residentPlay, residentSay, routine, splashAt, type CritterDef, type ResidentDef } from "./life";
import type { Npc, NpcOpts } from "./npc";
import { CSS, HEX } from "@/games/kit/colors";

export type Show = (s: State) => boolean;
export type React = "wobble" | "rustle" | "spin" | "jingle" | "bounce";
export type NearOpts = {
  enter?: (t: number) => void;
  leave?: (t: number) => void;
  stay?: (t: number) => void;
  cooldown?: number;
  minSpeed?: number;
  zone?: (x: number, y: number) => boolean;
  at?: () => [number, number];
};
export type Surface = { kind: "sand" | "wood" | "grass" | "dirt" | "water" | "tile"; splash?: [number, number]; gone?: (x: number, y: number) => boolean; color?: number };
export type PropOpts = {
  origin?: [number, number];
  scale?: number;
  flip?: boolean;
  angle?: number;
  depth?: number | "floor" | "wall" | "over";
  anim?: "sway" | "swing" | "bob" | "pulse";
  amp?: number;
  rect?: [number, number, number, number];
  circle?: number;
  show?: Show;
  tint?: number;
  alpha?: number;
  key2?: (s: State) => string;
  shadow?: number;
  react?: React;
  reactR?: number;
  occlude?: [number, number, number?];
};
export type SpotDef = {
  id: string;
  x: number;
  y: number;
  r?: number;
  verb: string | ((s: State) => string);
  script: string;
  show?: Show;
  hint?: "item" | "secret";
  priority?: boolean;
  at?: () => [number, number];
  mark?: () => [number, number];
  hit?: () => { x: number; y: number; width: number; height: number };
  aside?: number;
};
export type SeatDef = {
  id: string;
  x: number;
  y: number;
  lift: number;
  stand: [number, number];
  r?: number;
  script?: string;
  rest?: () => void;
};
export type BedDef = {
  sound: ResortSfx;
  vol: number;
  every: [number, number];
  near: number;
  far: number;
  floor?: number;
  dist: (x: number, y: number) => number;
  when?: () => boolean;
};

export type Builder = {
  world: Phaser.Scene;
  s: State;
  text: VacationText;
  reduced: boolean;
  vars: Record<string, unknown>;
  size(w: number, h: number, minY: number, maxY: number): void;
  tiles(key: string, x: number, y: number, w: number, h: number, depth?: number): Phaser.GameObjects.TileSprite;
  g(depth: number): Phaser.GameObjects.Graphics;
  prop(key: string, x: number, y: number, opts?: PropOpts): Phaser.GameObjects.Image;
  npc(id: FolkKey, x: number, y: number, opts?: NpcOpts & { show?: Show; mood?: Mood; frames?: NpcOpts["frames"]; noShadow?: boolean }): Npc | null;
  spot(def: SpotDef): void;
  seat(def: SeatDef): void;
  exit(x: number, y: number, w: number, h: number, to: AreaId, spawn: string, show?: Show): void;
  spawn(name: string, x: number, y: number, dir: Dir, facing?: number): void;
  block(x: number, y: number, w: number, h: number, show?: Show): void;
  circleBlock(x: number, y: number, r: number, show?: Show): void;
  blocker(fn: (x: number, y: number) => boolean): void;
  glow(x: number, y: number, w: number, h: number, color: number, alpha: number, depth?: number): Phaser.GameObjects.Image;
  onUpdate(fn: (t: number, dt: number) => void): void;
  ambient(sounds: [ResortSfx, number][], min: number, max: number): void;
  bed(def: BedDef): void;
  radio(x: number, y: number): { power(on: boolean): void; freeze(): void; thaw(): void; tune(ms: number): void };
  kickable(key: string, x: number, y: number, water?: (x: number, y: number) => boolean, onWater?: (sendBack: (ms: number) => void) => void): void;
  near(x: number, y: number, r: number, opts: NearOpts): void;
  critter(def: CritterDef): Phaser.GameObjects.Image;
  resident(def: ResidentDef): Phaser.GameObjects.Image;
  surface(fn: (x: number, y: number) => Surface | null): void;
  announce(message: string): void;
  pushHero(x: number, y: number): boolean;
  isBlocked(x: number, y: number): boolean;
  arrow(x: number, y: number, angle: number): void;
  frame(rect: [number, number, number, number], zone: [number, number, number, number], fit?: boolean): void;
  fonts: Fonts;
  act(name: string, fn: () => Promise<void> | void): void;
  bark(who: FolkKey, text: string, sound?: ResortSfx | null): void;
  think(text: string, awayFromX?: number): void;
  greet(who: FolkKey, lines: string[] | (() => string[]), r?: number): void;
  hero(): { x: number; y: number; speed: number; busy: boolean } | null;
  npcOf(who: FolkKey): Npc | null;
  decoKey(key: string): string;
  fx: {
    vhs(mode: VhsMode, ms: number): Promise<void>;
    flash(alpha?: number): void;
    shake(ms?: number, i?: number): void;
    sfx(name: ResortSfx, v?: number, pitch?: number): void;
    wait(ms: number): Promise<void>;
    gull(x: number, y: number, i: number): void;
    word(text: string, x: number, y: number, color?: string): void;
    icon(key: string, x: number, y: number): void;
  };
};

const pausable = (st: State, key: string) => st.items.includes("remote") && !st.flags[`pz_${key}`];

export const POOL = {
  center: [1340, 1330] as [number, number],
  flamingoHome: [1240, 1340] as [number, number],
  fishY: 1500,
  party: {
    player: [1340, 1720] as [number, number],
    pan: [1340, 1420] as [number, number],
    glow: [1240, 1360] as [number, number],
    bigodes: [720, 1760] as [number, number],
    tilt: [1010, 1730] as [number, number],
    clique: [1530, 1700] as [number, number],
    marisa: [1690, 1730] as [number, number],
    psiu: [1940, 1680] as [number, number],
    placar: [1818, 1714] as [number, number],
    cavuca: [866, 1716] as [number, number],
    mascot: [1180, 1752] as [number, number],
    garlands: [
      [[700, 980], [2100, 1000], 90],
      [[700, 1890], [2100, 1870], 60],
    ] as [[number, number], [number, number], number][],
  },
};

function spline(points: [number, number][], steps = 18) {
  const curve = new Phaser.Curves.Spline(points.map(([x, y]) => new Phaser.Math.Vector2(x, y)));
  return curve.getPoints(points.length * steps);
}

function band(g: Phaser.GameObjects.Graphics, points: [number, number][], width: number, color: number, edge = HEX.ink, light?: number) {
  const pts = spline(points);
  const pass = (w: number, c: number, alpha = 1) => {
    g.lineStyle(w, c, alpha);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (const p of pts) g.lineTo(p.x, p.y);
    g.strokePath();
    g.fillStyle(c, alpha);
    for (let i = 0; i < pts.length; i += 3) g.fillCircle(pts[i].x, pts[i].y, w / 2);
    g.fillCircle(pts[pts.length - 1].x, pts[pts.length - 1].y, w / 2);
  };
  pass(width + 12, edge);
  pass(width, color);
  if (light) pass(width * 0.4, light, 0.5);
  return pts;
}

function crest(g: Phaser.GameObjects.Graphics, pts: [number, number][], h: number, a: number) {
  const face = h * 3;
  const strip = (dy0: number, dy1: number, color: number, alpha: number) => {
    g.fillStyle(color, alpha);
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1] + dy0);
    for (const [x, y] of pts) g.lineTo(x, y + dy0);
    for (let i = pts.length - 1; i >= 0; i -= 1) g.lineTo(pts[i][0], pts[i][1] + dy1);
    g.closePath();
    g.fillPath();
  };
  strip(-h * 1.4, 0, 0x8fe3ff, 0.85 * a);
  strip(0, face, 0x1e5f9e, 0.95 * a);
  strip(face * 0.35, face, HEX.skyDeep, 0.95 * a);
  for (const [w, c] of [
    [h * 1.2 + 7, HEX.ink],
    [h * 1.2, HEX.white],
  ] as [number, number][]) {
    g.lineStyle(w, c, a);
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.strokePath();
  }
  for (let i = 1; i < pts.length; i += 4) {
    const [x, y] = pts[i];
    const r = h * 0.9;
    g.lineStyle(Math.max(2.5, h * 0.22), HEX.ink, a).fillStyle(HEX.white, a);
    g.beginPath();
    g.arc(x, y - r * 0.2, r, Math.PI * 0.95, Math.PI * 2.15, false);
    g.closePath();
    g.fillPath();
    g.strokePath();
    g.fillStyle(0x1e5f9e, a).fillCircle(x + r * 0.35, y + r * 0.1, r * 0.42);
  }
}

type Pt = { x: number; y: number };

export function polyDistance(pts: Pt[], x: number, y: number) {
  let best = Infinity;
  let bx = 0;
  let by = 0;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const c = pts[i + 1];
    if (Math.min(a.x, c.x) - 160 > x || Math.max(a.x, c.x) + 160 < x || Math.min(a.y, c.y) - 160 > y || Math.max(a.y, c.y) + 160 < y) continue;
    const vx = c.x - a.x;
    const vy = c.y - a.y;
    const l2 = vx * vx + vy * vy || 1;
    const k = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy) / l2));
    const px = a.x + vx * k;
    const py = a.y + vy * k;
    const d = Math.hypot(x - px, y - py);
    if (d < best) {
      best = d;
      bx = px;
      by = py;
    }
  }
  return { d: best, x: bx, y: by };
}

function floorShadow(b: Builder, x: number, y: number, w: number, h: number, alpha = 0.3) {
  b.world.add.image(x, y + 2, "blob").setDisplaySize(w, h).setAlpha(alpha).setDepth(1.5 + y / 100000);
}

function drawShades(g: Phaser.GameObjects.Graphics) {
  const lens = (pts: [number, number][]) => g.fillPoints(pts.map(([x, y]) => new Phaser.Math.Vector2(x, y)), true).strokePoints(pts.map(([x, y]) => new Phaser.Math.Vector2(x, y)), true, true);
  g.lineStyle(2.6, HEX.ink, 1);
  g.lineBetween(-15, -4, -20, -1).lineBetween(15, -4, 20, -1).lineBetween(-3, -3, 3, -3);
  g.fillStyle(HEX.plum800, 1);
  lens([[-16, -6], [-3, -6], [-4, 2], [-8, 5], [-13, 4], [-16, 0]]);
  lens([[3, -6], [16, -6], [16, 0], [13, 4], [8, 5], [4, 2]]);
  g.lineStyle(2, 0xffffff, 0.95);
  g.lineBetween(-13, -2, -9, -4).lineBetween(6, -2, 10, -4);
}

function follow(b: Builder, g: Phaser.GameObjects.Graphics, img: Phaser.GameObjects.Image) {
  const sx = img.scaleX;
  const sy = img.scaleY;
  b.onUpdate(() => g.setPosition(img.x, img.y).setRotation(img.rotation).setScale(img.scaleX / sx, img.scaleY / sy));
}

type Framed = Phaser.GameObjects.GameObject & { scrollFactorX?: number; getBounds?: () => Phaser.Geom.Rectangle };

function liveScreen(b: Builder, x: number, y: number, w: number, h: number, [cx, cy, vw]: [number, number, number], depth: number) {
  const scene = b.world;
  const res = 2;
  const vh = (vw * h) / w;
  const view = new Phaser.Geom.Rectangle(cx - vw / 2, cy - vh / 2, vw, vh);
  const area = new Phaser.Geom.Rectangle(x, y, w, h);
  const bufs = [0, 1].map(() => {
    const rt = scene.add.renderTexture(x + w / 2, y + h / 2, w * res, h * res).setDepth(depth).setVisible(false);
    rt.camera.setZoom((w * res) / vw).centerOn(cx, cy);
    return rt;
  });
  const scan = scene.add.tileSprite(x + w / 2, y + h / 2, w, h, "scanlines").setDepth(depth + 0.01).setAlpha(0.3).setVisible(false);
  const flash = scene.add.rectangle(x + w / 2, y + h / 2, w, h, 0xffffff, 1).setDepth(depth + 0.02).setVisible(false);
  const feed = { on: false, open: 1, front: 0, due: 0 };
  const seen = (o: Framed, cam: Phaser.Cameras.Scene2D.Camera) => {
    if (!o.willRender(cam) || (o.scrollFactorX ?? 1) !== 1) return false;
    if (!o.getBounds) return true;
    return Phaser.Geom.Rectangle.Overlaps(o.getBounds(), view);
  };
  b.onUpdate((t) => {
    bufs.forEach((rt) => rt.setScale(1 / res, feed.open / res));
    if (!feed.on || t < feed.due) return;
    feed.due = t + 66;
    const cam = scene.cameras.main;
    if (!Phaser.Geom.Rectangle.Overlaps(cam.worldView, area)) return;
    const back = bufs[1 - feed.front];
    const list = (scene.children.list as Framed[]).filter((o) => o !== back && seen(o, cam));
    back.clear().fill(HEX.ink).draw(list).setVisible(true);
    bufs[feed.front].setVisible(false);
    feed.front = 1 - feed.front;
  });
  return {
    async start(anim: boolean) {
      feed.on = true;
      feed.due = 0;
      scan.setVisible(true);
      if (!anim) return;
      feed.open = 0.04;
      flash.setVisible(true).setAlpha(1).setScale(1, 0.04);
      scene.tweens.add({ targets: flash, scaleY: 1, duration: 260, ease: "Quad.easeOut" });
      await new Promise<void>((r) => scene.tweens.add({ targets: feed, open: 1, duration: 260, ease: "Quad.easeOut", onComplete: () => r() }));
      await new Promise<void>((r) => scene.tweens.add({ targets: flash, alpha: 0, duration: 300, ease: "Quad.easeIn", onComplete: () => r() }));
      flash.setVisible(false);
    },
  };
}

function garland(b: Builder, from: [number, number], to: [number, number], sag: number, depth: number) {
  const g = b.g(depth);
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    pts.push({ x: from[0] + (to[0] - from[0]) * t, y: from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * sag });
  }
  g.lineStyle(4, HEX.ink, 1);
  g.beginPath();
  g.moveTo(pts[0].x, pts[0].y);
  for (const p of pts) g.lineTo(p.x, p.y);
  g.strokePath();
  const colors = [0xffd36b, 0xff8fc4, 0x8ff0d8, 0x9fd4ff];
  const bulbs: Phaser.GameObjects.Image[] = [];
  pts.forEach((p, i) => {
    if (i % 2 || i === 0 || i === 20) return;
    const c = colors[(i / 2) % 4];
    b.glow(p.x, p.y + 12, 70, 70, c, 0.35, depth - 0.01);
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(p.x, p.y + 12, 11);
    g.fillStyle(c, 1);
    g.fillCircle(p.x, p.y + 12, 8);
  });
  void bulbs;
}

function followShadow(b: Builder, img: Phaser.GameObjects.Image, scale: number) {
  const blob = b.world.add.image(img.x, img.y + 2, "blob").setDisplaySize(170 * scale, 34 * scale + 10).setAlpha(0.4).setDepth(img.y - 1);
  b.onUpdate(() => blob.setPosition(img.x, img.y + 2));
  return blob;
}

function walkLap(b: Builder, cav: Npc, lap: { x: number; y: number; rx: number; ry: number }, start: number, greet: string[]) {
  let ang = start;
  let stepAt = 0;
  let foot = 0;
  b.blocker((x, y) => Math.hypot(x - cav.x, (y - cav.y) * 1.4) < 52);
  b.onUpdate((t, dt) => {
    if (b.vars.talking === "cavuca" || !cav.idle) return;
    const h = b.hero();
    if (h && Math.hypot(h.x - cav.x, (h.y - cav.y) * 1.3) < 220) return;
    ang += dt * 0.22;
    const nx = lap.x + Math.cos(ang) * lap.rx;
    const ny = lap.y + Math.sin(ang) * lap.ry;
    cav.sprite.setFlipX(-Math.sin(ang) < 0);
    cav.moveTo(nx, ny);
    if (t > stepAt) {
      stepAt = t + 340;
      foot = 1 - foot;
      cav.walkFrame(foot ? "walk-b" : "walk-a", t);
    }
  });
  b.spot({ id: "cavuca", x: lap.x, y: lap.y + lap.ry, r: 170, verb: b.text.verbs.talk, script: "cavuca", at: () => [cav.x, cav.y + 50], aside: 110 });
  b.greet("cavuca", greet, 300);
}

function tweenArc(b: Builder, obj: Phaser.GameObjects.Graphics, x: number, y: number, ms: number) {
  const [sx, sy] = [obj.x, obj.y];
  if (b.reduced) {
    obj.setPosition(x, y);
    return Promise.resolve();
  }
  return new Promise<void>((r) =>
    b.world.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 0;
        obj.setPosition(sx + (x - sx) * k, sy + (y - sy) * k - Math.sin(k * Math.PI) * 60);
      },
      onComplete: () => r(),
    }),
  );
}

export const AREAS: Record<AreaId, (b: Builder) => void> = {
  lobby(b) {
    const s = b.s;
    b.size(2400, 1250, 470, 1238);
    b.tiles("lobby-wall", 0, 0, 2400, 430, 0);
    const wall = b.g(0.5);
    wall.fillStyle(HEX.wood, 1);
    wall.fillRect(0, 330, 2400, 100);
    wall.fillStyle(0x8a4f2c, 1);
    for (let x = 30; x < 2400; x += 120) wall.fillRect(x, 346, 80, 66);
    wall.lineStyle(6, HEX.ink, 1);
    wall.lineBetween(0, 330, 2400, 330);
    wall.fillStyle(HEX.woodDeep, 1);
    wall.fillRect(0, 414, 2400, 18);
    wall.lineBetween(0, 432, 2400, 432);
    b.tiles("lobby-floor", 0, 432, 2400, 818, 0.2);
    b.glow(1200, 440, 2600, 90, HEX.plum950, 0.35, 0.3);
    b.prop("lobby-banner", 1200, 74, { origin: [0.5, 0.5], depth: "wall", anim: "swing", amp: 1.2 });
    b.prop("lobby-window-a", 220, 412, { origin: [0.5, 1], depth: "wall" });
    b.glow(260, 600, 360, 160, HEX.sunPale, 0.22, 0.4);
    const door404 = b.prop("door-404", 470, 432, { origin: [0.5, 1], depth: "wall", key2: (st) => (st.secrets.includes("room404") ? "door-404-open" : "door-404") });
    b.prop("column", 660, 436, { origin: [0.5, 1], depth: "wall" });
    b.prop("column", 1740, 436, { origin: [0.5, 1], depth: "wall" });
    const frameSun = b.prop("frame-sunset", 830, 170, { origin: [0.5, 0.5], angle: -7, depth: "wall" });
    const frameTv = b.prop("frame-tv", 990, 168, { origin: [0.5, 0.5], angle: 8, depth: "wall" });
    b.act("frameStraighten", async () => {
      b.fx.sfx("tick", 0.6, 0.8);
      if (b.reduced) return;
      await new Promise<void>((r) => b.world.tweens.add({ targets: frameSun, angle: 0, duration: 240, ease: "Back.easeOut", onComplete: () => r() }));
      await b.fx.wait(700);
      b.fx.sfx("tick", 0.5, 0.6);
      b.world.tweens.add({ targets: frameSun, angle: -7, duration: 900, ease: "Bounce.easeOut" });
    });
    b.act("frameFlicker", async () => {
      b.fx.sfx("bars", 0.25, 1.6);
      for (let i = 0; i < 4; i += 1) {
        frameTv.setTint(i % 2 ? 0xffffff : HEX.screen);
        await b.fx.wait(90);
      }
      frameTv.clearTint();
    });
    b.prop("key-rack", 1420, 220, { origin: [0.5, 0.5], depth: "wall" });
    const clockArt = b.prop("clock", 1640, 166, { origin: [0.5, 0.5], depth: "wall" });
    const elevatorArt = b.prop("elevator", 1960, 432, { origin: [0.5, 1], depth: "wall" });
    const door = { open: 0 };
    const insideG = s.flags.ended ? b.g(2.0433) : null;
    const doorsG = s.flags.ended ? b.g(2.0435) : null;
    const paintDoors = () => {
      if (!doorsG || !insideG) return;
      const w = 100 * (1 - door.open);
      insideG.clear();
      if (door.open > 0) {
        insideG.fillStyle(HEX.plum900, 1).fillRect(1860, 152, 200, 262);
        insideG.fillStyle(HEX.sunPale, 0.22).fillRect(1868, 160, 184, 16);
      }
      doorsG.clear();
      for (const left of [1860, 2060 - w]) {
        if (w < 1) continue;
        doorsG.fillStyle(0xc9d4e4, 1).fillRect(left, 152, w, 262);
        doorsG.lineStyle(4, HEX.ink, 1).strokeRect(left, 152, w, 262);
        if (w > 20) doorsG.lineStyle(3, HEX.white, 0.55).lineBetween(left + 12, 168, left + 12, 398);
      }
    };
    paintDoors();
    const posterClub = b.prop("poster-club", 2262, 200, { origin: [0.5, 0.5], depth: "wall" });
    b.glow(1200, 660, 1100, 520, 0xffd36b, 0.2, 0.4);
    const bigodes = b.npc("bigodes", 1200, 522, { scale: 0.95, depth: 520, follow: true });
    b.greet("bigodes", () => (b.s.flags.shades ? [b.text.scenery.bigodesShades, ...b.text.scenery.bigodesGreet] : b.text.scenery.bigodesGreet), 360);
    b.prop("counter", 1200, 650, { origin: [0.5, 1], depth: 650, rect: [-380, -112, 760, 112] });
    const bell = b.prop("desk-bell", 1360, 470, { origin: [0.5, 1], depth: 651 });
    const guestBook = b.prop("guest-book", 1060, 472, { origin: [0.5, 1], depth: 651, scale: 0.9 });
    const flipBook = async (volume = 0.5) => {
      b.fx.sfx("tick", volume, 1.4);
      if (b.reduced) return;
      await new Promise<void>((r) => b.world.tweens.add({ targets: guestBook, scaleX: 0.25, duration: 120, yoyo: true, repeat: 1, ease: "Sine.easeInOut", onComplete: () => r() }));
      guestBook.setScale(0.9);
    };
    b.act("bookFlip", () => flipBook());
    const shakeElevator = async (volume = 0.5) => {
      b.fx.sfx(b.s.flags.ended ? "bell" : "kick", volume, b.s.flags.ended ? 1.2 : 0.6);
      if (b.reduced) return;
      for (let i = 0; i < 6; i += 1) {
        elevatorArt.setX(1960 + (i % 2 ? 3 : -3));
        doorsG?.setX(i % 2 ? 3 : -3);
        insideG?.setX(i % 2 ? 3 : -3);
        await b.fx.wait(50);
      }
      elevatorArt.setX(1960);
      doorsG?.setX(0);
      insideG?.setX(0);
    };
    b.act("elevatorShake", () => shakeElevator());
    b.act("bellRing", async () => {
      b.fx.word(b.text.scenery.ding, 1360, 400, CSS.sunPale);
      if (!b.reduced) {
        b.world.tweens.add({ targets: bell, scaleY: { from: 0.7, to: 1 }, scaleX: { from: 1.15, to: 1 }, duration: 260, ease: "Back.easeOut" });
        b.world.tweens.add({ targets: bell, angle: { from: -8, to: 8 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => bell.setAngle(0) });
      }
      const cat = b.npcOf("bigodes");
      cat?.setMood("surprised", 600, b.world.time.now);
      await b.fx.wait(450);
    });
    b.prop("chandelier", 1200, -4, { origin: [0.5, 0], depth: "over", anim: "swing", amp: 1.6 });
    b.glow(1200, 220, 420, 260, HEX.sunPale, 0.35, 4999);
    b.prop("rug-lobby", 1200, 940, { origin: [0.5, 0.5], depth: "floor" });
    b.prop("doormat", 1200, 1246, { origin: [0.5, 1], depth: "floor" });
    for (const [x, y, w, h] of [
      [1200, 650, 820, 50],
      [520, 880, 390, 40],
      [1660, 820, 210, 30],
      [1880, 700, 240, 30],
      [260, 1110, 230, 30],
      [116, 690, 120, 24],
      [2312, 904, 120, 24],
      [880, 760, 90, 20],
      [1530, 760, 90, 20],
      [2070, 1040, 230, 34],
      [1880, 1048, 120, 24],
    ] as [number, number, number, number][])
      floorShadow(b, x, y, w, h);
    b.prop("armchair", 2070, 1040, { origin: [0.5, 1], rect: [-100, -44, 200, 44], react: "bounce" });
    b.prop("side-table", 1880, 1048, { origin: [0.5, 1], circle: 32, react: "jingle" });
    const bunny = b.resident({
      frames: ["bunny-a", "bunny-b"],
      x: 418,
      y: 884,
      lift: 42,
      scale: 0.9,
      name: b.text.scenery.bunny,
      lines: b.text.scenery.bunnyLines,
      sound: ["tick", 0.4, 1.3],
      r: 220,
      fidget: { every: [15000, 28000], frames: ["bunny-b", "bunny-b", "bunny-a", "bunny-b", "bunny-b"], step: 260, sound: ["tick", 0.3, 1.2] },
    });
    const callButton = b.g(2.05).setPosition(2112, 300);
    const paintCall = (on: boolean) => {
      callButton.clear();
      callButton.fillStyle(HEX.ink, 1).fillRoundedRect(-17, -30, 34, 60, 8);
      callButton.fillStyle(HEX.steel, 1).fillRoundedRect(-13, -26, 26, 52, 6);
      callButton.fillStyle(HEX.ink, 1).fillCircle(0, -8, 9).fillCircle(0, 12, 9);
      callButton.fillStyle(on ? HEX.sunPale : HEX.tomato, 1).fillCircle(0, -8, 6.5);
      callButton.fillStyle(HEX.steelDeep, 1).fillCircle(0, 12, 6.5);
    };
    paintCall(false);
    const callGlow = b.glow(2112, 292, 64, 64, HEX.sunPale, 0, 2.051);
    let callAt = -Infinity;
    const callElevator = () => {
      if (b.s.flags.ended) return void ride();
      callAt = b.world.time.now;
      paintCall(true);
      callGlow.setAlpha(0.8);
      b.fx.sfx("tick", 0.4, 1.5);
      b.world.time.delayedCall(1150, () => {
        b.fx.word(b.text.scenery.ding, 1960, 70, CSS.sunPale);
        b.fx.sfx("bell", 0.35, 1.25);
      });
      b.world.time.delayedCall(1700, () => void shakeElevator(0.35));
      b.world.time.delayedCall(2000, () => {
        if (!b.reduced) b.world.tweens.add({ targets: penguin, y: 528 - 12, duration: 140, yoyo: true, ease: "Quad.easeOut" });
      });
      b.world.time.delayedCall(2200, () => {
        paintCall(false);
        callGlow.setAlpha(0);
      });
    };
    const penguin = b.resident({
      frames: ["penguin-a", "penguin-b"],
      x: 2056,
      y: 528,
      scale: 0.78,
      name: b.text.scenery.penguin,
      lines: b.text.scenery.penguinLines,
      sound: ["blipSoft", 0.4, 1.4],
      r: 240,
      block: 26,
      shadow: false,
      fidget: { every: [18000, 28000], frames: ["penguin-b", "penguin-b", "penguin-b", "penguin-a"], step: 300, run: callElevator },
    });
    const penguinShadow = followShadow(b, penguin, 0.78);
    const tweenTo = (target: object, props: Record<string, number>, ms: number, update?: () => void) =>
      new Promise<void>((r) => {
        if (b.reduced) {
          Object.assign(target, props);
          update?.();
          r();
          return;
        }
        b.world.tweens.add({ targets: target, ...props, duration: ms, ease: "Sine.easeInOut", onUpdate: update, onComplete: () => r() });
      });
    let riding = false;
    const ride = async () => {
      if (riding || !doorsG) return;
      riding = true;
      const doors = (to: number) => tweenTo(door, { open: to }, 380, paintDoors);
      callAt = b.world.time.now;
      paintCall(true);
      callGlow.setAlpha(0.8);
      b.fx.sfx("tick", 0.4, 1.5);
      await b.fx.wait(800);
      b.fx.word(b.text.scenery.ding, 1960, 70, CSS.sunPale);
      b.fx.sfx("bell", 0.35, 1.25);
      paintCall(false);
      callGlow.setAlpha(0);
      await doors(1);
      residentPlay(penguin, ["penguin-a", "penguin-b", "penguin-a", "penguin-b"], 180);
      await tweenTo(penguin, { x: 1960, y: 420 }, 700);
      penguin.setDepth(2.0434);
      penguinShadow.setVisible(false);
      await doors(0);
      await b.fx.wait(350);
      await shakeElevator(0.35);
      b.fx.word(b.text.scenery.ding, 1960, 70, CSS.sunPale);
      b.fx.sfx("bell", 0.35, 1.25);
      await b.fx.wait(250);
      await doors(1);
      penguin.setDepth(528);
      penguinShadow.setVisible(true);
      await tweenTo(penguin, { x: 2056, y: 528 }, 700);
      residentSay(penguin, b.text.scenery.penguinRide);
      await doors(0);
      riding = false;
    };
    const pendulum = b.g(2.0167).setPosition(1640, 178);
    pendulum.lineStyle(3, HEX.ink, 1).lineBetween(0, 0, 0, 10);
    pendulum.fillStyle(HEX.sun, 1).fillRoundedRect(-14, 8, 28, 30, 4);
    pendulum.lineStyle(3.6, HEX.ink, 1).strokeRoundedRect(-14, 8, 28, 30, 4);
    let clockFrozen = false;
    b.onUpdate((t) => {
      if (!clockFrozen) pendulum.setAngle(b.reduced ? 0 : Math.sin(t / 520) * 14);
    });
    b.act("freeze:clock", () => {
      clockFrozen = true;
      pendulum.setAngle(11);
    });
    b.act("thaw:clock", () => {
      clockFrozen = false;
    });
    routine(b, [20000, 34000], () => [1200, 420], (t) => {
      if (!bigodes || bigodes.busy) return;
      if (clockFrozen) {
        bigodes.playSeq(["blink", "blink", "blink", "blink", "blink", "blink", "normal"], 420, t);
        return;
      }
      bigodes.playSeq(["gaze-l", "gaze-l", "gaze-l", "normal"], 380, t);
      b.world.time.delayedCall(380, () => void flipBook(0.35));
    });
    const floors = b.g(2.0434);
    b.onUpdate((t) => {
      const since = t - callAt;
      const k = since < 2200 ? Math.max(0, 4 - Math.floor(since / 230)) : b.reduced ? 2 : [0, 1, 2, 3, 4, 3, 2, 1][Math.floor(t / 700) % 8];
      floors.clear();
      for (let i = 0; i < 5; i += 1) floors.fillStyle(i === k ? HEX.sun : HEX.inkSoft, 1).fillCircle(1916 + i * 22, 127, 6);
      floors.fillStyle(HEX.sun, 0.35).fillCircle(1916 + k * 22, 127, 11);
    });
    const sofa = b.prop("sofa", 520, 880, { origin: [0.5, 1], rect: [-176, -86, 352, 86], react: "bounce" });
    b.act("sofaSink", async () => {
      b.fx.sfx("blipSoft", 0.5, 0.6);
      if (b.reduced) return;
      await new Promise<void>((r) => b.world.tweens.add({ targets: sofa, scaleY: 0.92, scaleX: 1.03, duration: 160, yoyo: true, ease: "Quad.easeOut", onComplete: () => r() }));
      sofa.setScale(1);
    });
    b.prop("plant-tall", 116, 690, { origin: [0.5, 1], rect: [-52, -40, 104, 40], anim: "sway", amp: 1.5, react: "rustle" });
    b.prop("plant-tall", 2312, 904, { origin: [0.5, 1], rect: [-52, -40, 104, 40], anim: "sway", amp: 1.5, flip: true, react: "rustle" });
    b.prop("plant-small", 880, 760, { origin: [0.5, 1], rect: [-40, -28, 80, 28], react: "rustle" });
    b.prop("plant-small", 1530, 760, { origin: [0.5, 1], rect: [-40, -28, 80, 28], flip: true, react: "rustle" });
    const cases = b.prop("suitcases", 1660, 820, { origin: [0.5, 1], rect: [-96, -70, 192, 70], react: "jingle" });
    b.act("suitcaseWiggle", async () => {
      b.fx.sfx("kick", 0.5, 1.3);
      if (!b.reduced) b.world.tweens.add({ targets: cases, angle: { from: -4, to: 4 }, duration: 90, yoyo: true, repeat: 3, onComplete: () => cases.setAngle(0) });
      await b.fx.wait(450);
    });
    b.prop("tv-lobby", 1880, 700, { origin: [0.5, 1], rect: [-110, -70, 220, 70] });
    b.near(1880, 760, 260, {
      cooldown: 12000,
      enter: () => {
        if (tvBusy || b.reduced) return;
        paintBars(true);
        b.fx.sfx("bars", 0.15, 1.8);
        b.world.time.delayedCall(220, () => !tvBusy && paintBars(false));
      },
    });
    const tv = b.world.add.tileSprite(1880 - 120 + 46 + 4, 700 - 250 + 44 + 4, 112, 94, "static").setOrigin(0, 0).setDepth(701).setAlpha(0.9);
    const tvBars = b.g(702);
    const tvShow = b.world.add.image(tv.x + 56, tv.y + 50, "face-mascot-normal").setDepth(703).setVisible(false);
    const paintBars = (on: boolean) => {
      tvBars.clear();
      if (!on) return;
      [HEX.paper, HEX.sun, HEX.mint, HEX.lime, HEX.bubblegum, HEX.tomato, HEX.sky].forEach((c, i) => {
        tvBars.fillStyle(c, 1);
        tvBars.fillRect(tv.x + i * 16, tv.y, 16, 94);
      });
    };
    let tvBlipAt = 9000;
    let tvBusy = false;
    if (s.flags.ended) {
      tvBusy = true;
      if (s.ending === "on") {
        tv.setAlpha(0.12);
        tvShow.setTexture("face-marola-happy").setDisplaySize(84, 84).setVisible(true);
      } else paintBars(true);
    }
    b.onUpdate((t) => {
      if (!tvBusy) tv.setTilePosition(Math.random() * 200, Math.random() * 200);
      if (b.reduced || tvBusy || t < tvBlipAt) return;
      tvBlipAt = t + 14000 + Math.random() * 10000;
      paintBars(true);
      b.world.time.delayedCall(260, () => !tvBusy && paintBars(false));
    });
    b.act("tvFragment", async () => {
      tvBusy = true;
      b.fx.sfx("bars", 0.5, 1);
      paintBars(true);
      await b.fx.wait(500);
      paintBars(false);
      const n = Object.keys(b.s.flags).filter((k) => k.startsWith("n_tvLobby_")).length;
      const key = ["face-mascot-normal", "face-lento-happy", "face-capi-happy", "face-tilt-happy"][n % 4];
      tvShow.setTexture(key).setDisplaySize(84, 84).setVisible(true);
      tv.setAlpha(0.35);
      b.fx.sfx("blipSoft", 0.5, 1.3);
      await b.fx.wait(900);
      tvShow.setVisible(false);
      tv.setAlpha(0.9);
      tvBusy = false;
    });
    b.act("freeze:tv", () => {
      tvBusy = true;
      paintBars(false);
      tvShow.setTexture("face-mascot-normal").setDisplaySize(84, 84).setAlpha(0.6).setVisible(true);
      tv.setAlpha(0.75);
    });
    b.act("thaw:tv", () => {
      tvShow.setVisible(false).setAlpha(1);
      tv.setAlpha(0.9);
      tvBusy = false;
    });
    b.prop("luggage-cart", 260, 1110, { origin: [0.5, 1], rect: [-100, -50, 200, 50], react: "wobble" });
    b.critter({ frames: ["kitten-a", "kitten-b"], rest: "kitten-sit", x: 900, y: 1060, bounds: [700, 900, 1700, 1160], mode: "walk", react: "follow", r: 240, scale: 0.78, speed: 70, sound: ["meow", 0.9, 1.5], faceLeft: false });
    const bellGlow = b.glow(1360, 430, 130, 110, HEX.sunPale, 0, 652);
    b.near(1360, 720, 170, {
      cooldown: 9000,
      enter: () => {
        b.fx.sfx("bell", 0.18, 1.6);
        bellGlow.setAlpha(0.6);
        b.world.tweens.add({ targets: bellGlow, alpha: 0, duration: b.reduced ? 10 : 700 });
        if (!b.reduced) b.world.tweens.add({ targets: bell, angle: { from: -4, to: 4 }, duration: 80, yoyo: true, repeat: 1, onComplete: () => bell.setAngle(0) });
      },
    });
    b.spot({ id: "bigodes", x: 1200, y: 700, r: 200, verb: b.text.verbs.talk, script: "bigodes" });
    b.spot({ id: "bell", x: 1380, y: 700, r: 90, verb: b.text.verbs.ring, script: "bell" });
    b.spot({ id: "guestbook", x: 1040, y: 700, r: 90, verb: b.text.verbs.read, script: "guestbook" });
    b.spot({ id: "door404", x: 470, y: 500, r: 140, verb: (st) => (st.items.includes("key") ? b.text.verbs.open : b.text.verbs.examine), script: "door404", hit: () => door404.getBounds() });
    b.spot({ id: "frameSunset", x: 830, y: 490, r: 110, verb: b.text.verbs.examine, script: "frameSunset", hit: () => frameSun.getBounds() });
    b.spot({ id: "frameTv", x: 960, y: 690, r: 90, verb: b.text.verbs.examine, script: "frameTv", hit: () => frameTv.getBounds() });
    b.spot({ id: "clock", x: 1640, y: 500, r: 120, verb: (st) => (pausable(st, "clock") ? b.text.verbs.pause : b.text.verbs.examine), script: "clock", hit: () => clockArt.getBounds() });
    b.spot({ id: "elevator", x: 1960, y: 500, r: 130, verb: b.text.verbs.examine, script: "elevator", hit: () => elevatorArt.getBounds() });
    b.spot({ id: "poster", x: 2262, y: 500, r: 130, verb: b.text.verbs.examine, script: "poster:club", hint: "item", hit: () => posterClub.getBounds() });
    b.seat({
      id: "sofa",
      x: 610,
      y: 884,
      lift: 34,
      stand: [610, 950],
      r: 160,
      script: "sofa",
      rest: () => {
        residentPlay(bunny, ["bunny-b", "bunny-b", "bunny-b", "bunny-b", "bunny-b", "bunny-a"], 400);
        residentSay(bunny, b.text.scenery.bunnySeat);
      },
    });
    b.spot({ id: "suitcases", x: 1660, y: 870, r: 140, verb: b.text.verbs.examine, script: "suitcases" });
    b.spot({ id: "tv", x: 1880, y: 760, r: 140, verb: (st) => (pausable(st, "tv") && !st.flags.ended ? b.text.verbs.pause : b.text.verbs.examine), script: "tvLobby" });
    b.exit(1050, 1210, 300, 60, "pool", "hotel");
    b.block(820, 432, 760, 110);
    b.frame([0, 0, 2400, 720], [0, 470, 2400, 430]);
    b.glow(1200, 1250, 520, 150, 0xfff1c0, 0.4, 0.45);
    b.arrow(1200, 1118, 90);
    b.spawn("start", 1200, 1130, "k");
    b.spawn("door", 1200, 1120, "k");
    b.spawn("door404", 470, 560, "f");
    b.ambient([["tick", 0.5]], 4000, 7000);
    void s;
  },

  pool(b) {
    const s = b.s;
    b.size(2800, 1960, 800, 1925);
    b.tiles("grass", 0, 0, 2800, 1960, 0);
    const g = b.g(0.2);
    band(g, [[0, 1260], [320, 1250], [640, 1240]], 170, 0xe9c98f);
    band(g, [[2140, 1540], [2500, 1560], [2800, 1550]], 170, 0xe9c98f);
    band(g, [[1200, 790], [1200, 930]], 230, 0xe9c98f);
    band(g, [[2250, 790], [2230, 900], [2140, 960]], 200, 0xe9c98f);
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(606, 886, 1548, 988, 130);
    g.fillStyle(0xf3e3c3, 1);
    g.fillRoundedRect(620, 900, 1520, 960, 120);
    g.lineStyle(3, 0xe2cfa7, 1);
    for (let x = 700; x < 2140; x += 80) g.lineBetween(x, 906, x, 1854);
    for (let y = 980; y < 1860; y += 80) g.lineBetween(626, y, 2134, y);
    b.prop("hotel", 1200, 800, { origin: [0.5, 1], depth: 790 });
    b.block(640, 560, 455, 220);
    b.block(1305, 560, 455, 220);
    b.prop("arcade-front", 2250, 800, { origin: [0.5, 1], depth: 790 });
    const facade = b.g(790.3);
    const railTowel = b.g(790.35).setPosition(940, 467);
    railTowel.fillStyle(HEX.ink, 1).fillRoundedRect(-21, -5, 42, 60, 5);
    railTowel.fillStyle(HEX.paper, 1).fillRoundedRect(-18, -2, 36, 54, 4);
    railTowel.fillStyle(HEX.sky, 1).fillRect(-18, 10, 36, 9).fillRect(-18, 32, 36, 9);
    railTowel.fillStyle(HEX.ink, 1).fillRoundedRect(-23, -6, 46, 12, 5);
    railTowel.fillStyle(HEX.sky, 1).fillRoundedRect(-20, -3, 40, 6, 3);
    const bulbs = [44, 102, 160, 218, 566, 624, 682, 740];
    const bulbColors = [0xff7ad9, 0x5cf0ff, 0xffe39a];
    const neonGlow = b.glow(2250, 224, 560, 180, 0xff7ad9, 0.2, 790.25);
    let lampOn = false;
    let lampAt = 3000;
    let buzzAt = 5000;
    b.onUpdate((t) => {
      if (!b.reduced && t > lampAt) {
        lampOn = !lampOn;
        lampAt = t + (lampOn ? 5000 : 7000) + Math.random() * 4000;
      }
      if (t > buzzAt + 300) buzzAt = t + 4000 + Math.random() * 5000;
      const buzz = !b.reduced && t > buzzAt && Math.floor(t / 60) % 2 === 0;
      const sway = b.reduced ? 0.5 : 0.5 + Math.sin(t / 1300) * 0.5;
      railTowel.setAngle(b.reduced ? 0 : Math.sin(t / 900) * 4);
      neonGlow.setAlpha(buzz ? 0.03 : 0.18 + Math.sin(t / 500) * 0.05);
      facade.clear();
      if (lampOn) {
        facade.fillStyle(0xffe39a, 0.92).fillRoundedRect(1602, 354, 96, 104, 6);
        facade.lineStyle(6, HEX.paper, 1).lineBetween(1650, 356, 1650, 456).lineBetween(1604, 400.4, 1696, 400.4);
      }
      const cw = 24 + sway * 20;
      facade.fillStyle(HEX.bubblegum, 1).lineStyle(3, HEX.ink, 1);
      facade.beginPath();
      facade.moveTo(702, 354);
      facade.lineTo(702 + cw, 354);
      for (let k = 1; k <= 8; k += 1) facade.lineTo(702 + cw * (1 - k * 0.04) + Math.sin(k * 1.3 + t / 700) * 3, 354 + k * 13);
      facade.lineTo(702, 458);
      facade.closePath();
      facade.fillPath();
      facade.strokePath();
      facade.lineStyle(6, HEX.paper, 1).lineBetween(750, 356, 750, 456).lineBetween(704, 400.4, 796, 400.4);
      if (b.reduced) return;
      const step = Math.floor(t / 260) % 4;
      bulbs.forEach((x, i) => {
        if (i % 4 !== step) return;
        facade.fillStyle(bulbColors[i % 3], 0.4).fillCircle(x + 1860, 762, 20);
        facade.fillStyle(0xffffff, 0.85).fillCircle(x + 1860, 762, 6);
      });
      if (!buzz) facade.lineStyle(5, 0xbffaff, 0.9).lineBetween(2022, 182, 2478, 182).lineBetween(2022, 268, 2478, 268);
    });
    b.block(1875, 560, 247, 220);
    b.block(2378, 560, 247, 220);
    b.prop("pool", POOL.center[0], POOL.center[1], { origin: [0.5, 0.5], depth: "floor" });
    b.block(906, 1172, 671, 376);
    b.circleBlock(1709, 1250, 84);
    b.circleBlock(1709, 1447, 84);
    for (let i = 0; i < 7; i += 1) {
      const gl = b.world.add.image(980 + i * 90, 1210 + (i % 3) * 110, "glint").setDepth(1.5).setAlpha(0.6).setScale(0.7 + (i % 2) * 0.35);
      const ox = gl.x;
      const oy = gl.y;
      b.onUpdate((t) => {
        gl.setPosition(ox + Math.sin(t / 1400 + i) * 22, oy + Math.cos(t / 1700 + i * 2) * 12).setAlpha(b.reduced ? 0.5 : 0.35 + Math.sin(t / 500 + i) * 0.3);
      });
    }
    const [fx, fy] = POOL.flamingoHome;
    const flamingo = b.prop("flamingo", fx, fy, { origin: [0.5, 0.5], depth: fy, scale: 0.9, key2: (st) => (st.flags.gotWhistle ? "flamingo-empty" : "flamingo") });
    b.vars.flamingo = flamingo;
    let tootAt = -Infinity;
    let nextToot = 0;
    let thoughtAt = -Infinity;
    const nearPool = (x: number, y: number) => x > 820 && x < 1660 && y > 1100 && y < 1720;
    b.onUpdate((t) => {
      if (b.vars.flamingoBusy) return;
      const since = t - tootAt;
      const dip = !b.reduced && since < 520 ? Math.sin((since / 520) * Math.PI) * 12 : 0;
      flamingo.setPosition(fx + Math.sin(t / 2600) * 60, fy + Math.cos(t / 3100) * 30 + Math.sin(t / 500) * 4 + dip).setAngle(Math.sin(t / 900) * 4);
    });
    const whistleAt = (): [number, number] => {
      const a = Phaser.Math.DegToRad(flamingo.angle);
      const lx = 41 * flamingo.scaleX;
      const ly = -6 * flamingo.scaleY;
      return [flamingo.x + lx * Math.cos(a) - ly * Math.sin(a), flamingo.y + lx * Math.sin(a) + ly * Math.cos(a)];
    };
    const shine = b.world.add.image(0, 0, "twinkle");
    b.onUpdate((t) => {
      const on = !b.s.flags.gotWhistle && !flamingo.texture.key.startsWith("flamingo-empty");
      shine.setVisible(on);
      if (!on) return;
      const [wx, wy] = whistleAt();
      const p = (t % 2200) / 2200;
      const k = b.reduced ? 0.75 : p < 0.32 ? Math.sin((p / 0.32) * Math.PI) : 0;
      shine.setPosition(wx + 14, wy - 10).setDepth(flamingo.depth + 0.5).setAlpha(Math.min(1, k * 1.6)).setScale(0.3 + k * 0.7).setAngle(b.reduced ? 0 : p * 90);
    });
    b.onUpdate((t) => {
      if (b.s.flags.gotWhistle || b.vars.flamingoBusy) return;
      if (!nextToot) nextToot = t + 4000;
      if (t < nextToot) return;
      nextToot = t + 8000 + Math.random() * 4000;
      const h = b.hero();
      const [wx, wy] = whistleAt();
      if (!h || h.busy || !b.world.cameras.main.worldView.contains(wx, wy)) return;
      tootAt = t;
      b.fx.sfx("whistle", 0.25, 1.25);
      b.fx.word(b.text.scenery.flamingoToot, wx, wy - 70);
      if (b.s.flags.metMarola && !b.s.flags.sawFlamingo && nearPool(h.x, h.y) && t - thoughtAt > 90000) {
        thoughtAt = t;
        b.world.time.delayedCall(700, () => b.think(b.text.lines.flamingo.tootThought, flamingo.x));
      }
    });
    b.onUpdate((t) => {
      const f = b.s.flags;
      const reg = b.world.registry;
      if (!f.sawFlamingo) {
        reg.remove("flamingoSeenAt");
        return;
      }
      if (f.gotWhistle || b.s.items.includes("net")) return;
      if (!reg.has("flamingoSeenAt")) reg.set("flamingoSeenAt", t);
      const h = b.hero();
      if (!h || h.busy || h.speed < 60 || !nearPool(h.x, h.y)) return;
      if (t - (reg.get("flamingoSeenAt") as number) < 60000 || t - thoughtAt < 90000) return;
      thoughtAt = t;
      b.think(b.text.lines.flamingo.netThought, flamingo.x);
    });
    const duck = b.prop("duck", 1709, 1250, { origin: [0.5, 0.5], depth: 1255, scale: 0.9 });
    let duckSpin = false;
    b.onUpdate((t) => {
      if (!duckSpin) duck.setY(1250 + Math.sin(t / 600) * 4).setAngle(Math.sin(t / 800) * 6);
    });
    const ripple = b.g(1.6);
    b.act("duckSqueak", async () => {
      duckSpin = true;
      b.fx.sfx("blipSoft", 0.8, 2.2);
      b.fx.word(b.text.scenery.quack, 1709, 1170, CSS.sunPale);
      if (!b.reduced) b.world.tweens.add({ targets: duck, angle: duck.angle + 360, duration: 600, ease: "Cubic.easeOut" });
      for (let i = 0; i < 10; i += 1) {
        ripple.clear();
        ripple.lineStyle(3, 0xffffff, 0.7 - i * 0.07);
        ripple.strokeEllipse(1709, 1262, 60 + i * 9, 24 + i * 3.5);
        await b.fx.wait(60);
      }
      ripple.clear();
      duckSpin = false;
    });
    const water = b.g(1.55);
    b.onUpdate((t) => {
      water.clear();
      water.lineStyle(3, 0xffffff, 0.28);
      for (let r = 0; r < 4; r += 1) {
        const y0 = 1232 + r * 80;
        const ph = b.reduced ? r : t / 900 + r * 1.3;
        water.beginPath();
        for (let x = 960; x <= 1520; x += 20) {
          const y = y0 + Math.sin(x / 70 + ph) * 6;
          if (x === 960) water.moveTo(x, y);
          else water.lineTo(x, y);
        }
        water.strokePath();
      }
    });
    b.prop("lifeguard-chair", 790, 1500, { origin: [0.5, 1], rect: [-90, -44, 180, 44], shadow: 150, occlude: [0.95, 0.4, 0.4] });
    const marola = b.npc("marola", 790, 1292, {
      scale: 0.78,
      depth: 1501,
      noShadow: true,
      frames: s.flags.whistleReturned ? { normal: "normal", talk: "talk-w", look: "look-w", happy: "happy", sad: "normal", surprised: "talk-w" } : undefined,
    });
    b.prop("bike-parked", 810, 1660, { origin: [0.5, 1], rect: [-70, -26, 140, 26], show: (st) => !st.flags.bike });
    b.prop("umbrella-a", 1110, 1760, { origin: [0.5, 1], anim: "sway", amp: 1, circle: 18, shadow: 70, react: "rustle", reactR: 90, occlude: [0.98, 0.55, 0.45] });
    b.prop("umbrella-b", 1720, 1760, { origin: [0.5, 1], anim: "sway", amp: 1, circle: 18, shadow: 70, react: "rustle", reactR: 90, occlude: [0.98, 0.55, 0.45] });
    b.prop("lounge-a", 960, 1800, { origin: [0.5, 1], rect: [-92, -54, 184, 54], react: "bounce" });
    const towel = b.prop("towel", 960, 1768, { origin: [0.5, 1], depth: 1801, scale: 0.8 });
    b.prop("lounge-b", 1260, 1810, { origin: [0.5, 1], rect: [-92, -54, 184, 54], react: "bounce" });
    b.prop("lounge-a", 1860, 1800, { origin: [0.5, 1], rect: [-92, -54, 184, 54], react: "bounce" });
    const inPool = (x: number, y: number) => x > 884 && x < 1600 && y > 1164 && y < 1560 && !(x > 1640 && y < 1520);
    b.kickable("beachball", 1500, 1680, inPool, (sendBack) => {
      b.world.time.delayedCall(450, () => {
        if (!marola) return;
        const now = b.world.time.now;
        if (!b.s.flags.whistleReturned) {
          marola.playSeq(["sad", "sad", "sad", "sad", "normal"], 350, now);
          b.bark("marola", b.text.scenery.marolaFrown);
          return;
        }
        marola.playSeq(["talk-w", "talk-w", "talk-w", "look-w"], 260, now);
        b.fx.sfx("whistle", 0.6, 1);
        b.bark("marola", b.text.scenery.marolaBall, null);
        sendBack(2600);
      });
    });
    for (let i = 0; i < 3; i += 1) b.critter({ frames: ["fish-a", "fish-b"], x: 1050 + i * 180, y: 1260 + (i % 2) * 140, bounds: [970, 1220, 1510, 1500], mode: "swim", react: "dive", r: 300, scale: 0.42, depth: 1.52, alpha: 0.72, speed: 46, sound: ["plop", 0.15, 1.6], away: [4000, 7000] });
    b.critter({ frames: ["butterfly-a", "butterfly-b"], x: 2620, y: 1300, bounds: [2420, 1100, 2760, 1480], mode: "flutter", react: "fly", r: 170, scale: 0.55, depth: 4800, speed: 70, sound: ["flutter", 0.4, 1], away: [5000, 9000] });
    b.critter({ frames: ["butterfly-a", "butterfly-b"], x: 300, y: 950, bounds: [120, 860, 620, 1100], mode: "flutter", react: "fly", r: 170, scale: 0.5, depth: 4800, speed: 60, sound: ["flutter", 0.4, 1.2], away: [5000, 9000] });
    b.prop("lounge-b", 2400, 1730, { origin: [0.5, 1], rect: [-92, -54, 184, 54] });
    const tub = { x: 1713, y: 1460 };
    b.seat({
      id: "lounger",
      x: 1812,
      y: 1802,
      lift: 22,
      stand: [1812, 1852],
      rest: () => {
        residentPlay(coaxo, ["coaxo-soak-b", "coaxo-soak-a", "coaxo-soak-b", "coaxo-soak-a"], 160);
        residentSay(coaxo, b.text.scenery.coaxoSeat);
      },
    });
    const coaxo = b.resident({
      frames: ["coaxo-soak-a", "coaxo-soak-b"],
      x: tub.x,
      y: tub.y,
      scale: 0.8,
      shadow: false,
      name: b.text.scenery.coaxo,
      lines: b.text.scenery.coaxoLines,
      sound: ["croak", 0.8, 1],
      r: 280,
    });
    const soak = b.g(tub.y + 1);
    b.onUpdate((t) => {
      const k = b.reduced ? 0 : Math.sin(t / 700);
      soak.clear();
      soak.lineStyle(4, HEX.white, 0.85).strokeEllipse(tub.x, tub.y, 98 + k * 4, 18 + k);
      soak.lineStyle(3, HEX.white, 0.45).strokeEllipse(tub.x, tub.y + 3, 126 + k * 6, 26 + k * 2);
      if (b.reduced) return;
      const p = (t % 4200) / 4200;
      for (let i = 0; i < 3; i += 1) {
        const q = p / 0.45 - i * 0.22;
        if (q < 0 || q > 1) continue;
        const a = 1 - q * 0.7;
        soak.lineStyle(2.5, HEX.ink, a).fillStyle(0xd9f5ff, a);
        soak.fillCircle(tub.x + 44 + i * 5, tub.y - 6 - q * 44, 3 + i).strokeCircle(tub.x + 44 + i * 5, tub.y - 6 - q * 44, 3 + i);
      }
    });
    b.surface((x, y) => {
      if (x > 880 && x < 1600 && y > 1150 && y < 1570 && !(x > 920 && x < 1563 && y > 1190 && y < 1532)) {
        const cx = Phaser.Math.Clamp(x, 940, 1545);
        const cy = Phaser.Math.Clamp(y, 1205, 1520);
        return { kind: "tile", splash: Math.random() < 0.5 ? [cx, cy] : undefined };
      }
      return null;
    });
    for (const [x, y, k, flip] of [
      [236, 1060, "palm", false],
      [2570, 1880, "palm", true],
      [2200, 1880, "palm-b", false],
    ] as [number, number, string, boolean][]) {
      b.prop(k, x, y, { origin: [0.5, 1], flip, anim: "sway", amp: 2, circle: 30, shadow: 120, react: "rustle", reactR: 80 });
    }
    b.prop("juice-bar", 380, 1740, { origin: [0.5, 1], rect: [-255, -150, 510, 150], shadow: 540, occlude: [0.96, 0.3, 0.46] });
    const capi = b.npc("capi", 380, 1592, { scale: 0.76, depth: 1560, noShadow: true });
    b.greet("capi", b.text.scenery.capiGreet, 340);
    let shakeAt = 4000;
    b.onUpdate((t) => {
      if (!capi || capi.busy || !capi.sprite.visible || t < shakeAt) return;
      shakeAt = t + 7000 + Math.random() * 5000;
      capi.playSeq(["shake-a", "shake-b", "shake-a", "shake-b", "shake-a", "happy"], 160, t);
    });
    b.act("capiShake", async () => {
      if (!capi) return;
      capi.playSeq(["shake-a", "shake-b", "shake-a", "shake-b", "shake-a", "shake-b", "happy"], 130, b.world.time.now);
      for (let i = 0; i < 4; i += 1) {
        b.fx.sfx("tick", 0.5, 1.4 + i * 0.1);
        await b.fx.wait(200);
      }
      b.fx.sfx("pick", 0.7);
    });
    const walker = b.world.add.image(380, 1592, "capi-walk-a").setOrigin(0.5, 1).setScale(0.72).setDepth(1560).setVisible(false);
    const walkerShadow = b.world.add.image(380, 1594, "blob").setDisplaySize(110, 28).setAlpha(0.4).setVisible(false);
    const route: [number, number][] = [
      [380, 1592],
      [690, 1600],
      [700, 1708],
      [850, 1708],
      [940, 1665],
      [1900, 1665],
      [1884, 1500],
    ];
    const glassG = b.g(tub.y + 2);
    let level = 0;
    let glassOn = false;
    const paintGlass = () => {
      glassG.clear();
      if (!glassOn) return;
      const x = tub.x + 70;
      const y = tub.y - 4;
      glassG.fillStyle(HEX.ink, 1).fillPoints([{ x: x - 15, y: y - 40 }, { x: x + 15, y: y - 40 }, { x: x + 11, y: y + 2 }, { x: x - 11, y: y + 2 }], true);
      glassG.fillStyle(HEX.white, 1).fillPoints([{ x: x - 11, y: y - 37 }, { x: x + 11, y: y - 37 }, { x: x + 8, y: y - 1 }, { x: x - 8, y: y - 1 }], true);
      if (level > 0) {
        const top = y - 3 - 28 * level;
        const w = 7 + 3 * level;
        glassG.fillStyle(HEX.tangerine, 1).fillPoints([{ x: x - w, y: top }, { x: x + w, y: top }, { x: x + 7, y: y - 3 }, { x: x - 7, y: y - 3 }], true);
      }
      glassG.lineStyle(7, HEX.ink, 1).lineBetween(x + 4, y - 38, x + 10, y - 56);
      glassG.lineStyle(3, HEX.bubblegum, 1).lineBetween(x + 4, y - 38, x + 10, y - 56);
    };
    const seen = (x: number, y: number) => b.world.cameras.main.worldView.contains(x, y);
    const sip = () => {
      if (!glassOn) return;
      level = Math.max(0, level - 0.34);
      paintGlass();
      residentPlay(coaxo, ["coaxo-soak-b", "coaxo-soak-a", "coaxo-soak-b", "coaxo-soak-a"], 150);
      if (!seen(tub.x, tub.y - 40)) return;
      b.fx.sfx("plop", 0.25, 1.5);
      b.fx.word(b.text.scenery.coaxoSip, tub.x + 60, tub.y - 90);
    };
    let trip: { to: number; back: boolean; wait: number } | null = null;
    b.vars.capiAway = false;
    b.blocker((x, y) => walker.visible && Math.hypot(x - walker.x, (y - walker.y) * 1.4) < 46);
    const deliver = (t: number) => {
      if (!trip || !capi) return;
      trip.wait = t + 1800;
      trip.back = true;
      trip.to = route.length - 2;
      walker.setFlipX(true).setTexture("capi-walk-a");
      b.bark("capi", b.text.scenery.capiServe);
      b.world.time.delayedCall(800, () => {
        glassOn = true;
        level = 1;
        paintGlass();
        walker.setTexture("capi-back-a");
        b.fx.sfx("pick", 0.45, 1.1);
        residentPlay(coaxo, ["coaxo-soak-b", "coaxo-soak-a", "coaxo-soak-b"], 180);
      });
      for (let i = 1; i <= 3; i += 1) b.world.time.delayedCall(800 + i * 3400, sip);
      b.world.time.delayedCall(800 + 4 * 3400 + 2500, () => {
        b.world.tweens.add({
          targets: glassG,
          alpha: 0,
          duration: b.reduced ? 10 : 400,
          onComplete: () => {
            glassOn = false;
            paintGlass();
            glassG.setAlpha(1);
          },
        });
      });
    };
    const home = () => {
      trip = null;
      b.vars.capiAway = false;
      walker.setVisible(false);
      walkerShadow.setVisible(false);
      if (!capi) return;
      capi.moveTo(route[0][0], route[0][1]);
      capi.sprite.setVisible(true);
      capi.playSeq(["happy", "happy", "happy", "normal"], 300, b.world.time.now);
    };
    routine(b, [40000, 56000], () => [380, 1480], () => {
      if (!capi || capi.busy || trip || glassOn) return;
      trip = { to: 1, back: false, wait: 0 };
      b.vars.capiAway = true;
      capi.sprite.setVisible(false);
      walker.setPosition(route[0][0], route[0][1]).setDepth(1560).setFlipX(false).setTexture("capi-walk-a").setVisible(true);
      b.fx.sfx("pick", 0.35, 1.3);
    });
    b.onUpdate((t, dt) => {
      if (!trip || !capi) return;
      const h = b.hero();
      if (!h || h.busy || t < trip.wait) return;
      if (Math.hypot(h.x - walker.x, (h.y - walker.y) * 1.4) < 96) {
        walker.setTexture(trip.back ? "capi-back-a" : "capi-walk-a");
        return;
      }
      const [tx, ty] = route[trip.to];
      const dx = tx - walker.x;
      const dy = ty - walker.y;
      const d = Math.hypot(dx, dy);
      const step = 170 * dt;
      if (d > step) {
        walker.setPosition(walker.x + (dx / d) * step, walker.y + (dy / d) * step);
        if (Math.abs(dx) > 1) walker.setFlipX(dx < 0);
        walker.setTexture(`capi-${trip.back ? "back" : "walk"}-${Math.floor(t / 230) % 2 ? "a" : "b"}`);
      } else {
        walker.setPosition(tx, ty);
        if (!trip.back && trip.to === route.length - 1) deliver(t);
        else if (trip.back && trip.to === 0) return home();
        else trip.to += trip.back ? -1 : 1;
      }
      const out = walker.x > 650;
      walker.setDepth(out ? walker.y : 1560);
      walkerShadow.setVisible(out).setPosition(walker.x, walker.y + 2).setDepth(walker.y - 1);
      capi.moveTo(walker.x, walker.y);
    });
    b.prop("shed", 2480, 1300, { origin: [0.5, 1], rect: [-160, -110, 320, 110], occlude: [0.96, 0.3, 0.46] });
    const posterSummer = b.prop("poster-summer", 2346, 1140, { origin: [0.5, 0.5], scale: 0.4, depth: 1301 });
    b.prop("net-pole", 2710, 1300, { origin: [0.69, 1], circle: 12, show: (st) => !st.items.includes("net"), react: "wobble" });
    const signpost = b.prop("signpost", 560, 1150, { origin: [0.5, 1], circle: 22, shadow: 60, react: "wobble" });
    b.act("signSpin", async () => {
      b.fx.sfx("tick", 0.5, 0.9);
      if (b.reduced) return;
      await new Promise<void>((r) => b.world.tweens.add({ targets: signpost, angle: 7, duration: 110, yoyo: true, repeat: 2, ease: "Sine.easeInOut", onComplete: () => r() }));
      signpost.setAngle(0);
    });
    b.act("capiWink", async () => {
      b.fx.sfx("pick", 0.5, 1.3);
      b.npcOf("capi")?.setMood("happy", 1600, b.world.time.now);
      await b.fx.wait(300);
    });
    b.prop("hedge", 200, 890, { origin: [0.5, 1], rect: [-140, -60, 280, 60], react: "rustle" });
    const spr = { x: 430, y: 752, rx: 150, ry: 66 };
    const sprinkler = b.prop("sprinkler", spr.x, spr.y, { origin: [0.5, 0.92], circle: 16, react: "wobble" });
    const lawnWet = b.g(0.34);
    const spray = b.g(4900);
    let onUntil = 0;
    let spin = 0;
    let soaked = 0;
    let tickAt = 0;
    let splashNext = 0;
    const sprinklerOn = (ms: number) => {
      const now = b.world.time.now;
      if (now < onUntil) {
        onUntil = Math.max(onUntil, now + ms);
        return;
      }
      onUntil = now + ms;
      b.fx.sfx("ripple", 0.45, 1.5);
      if (!b.reduced) b.world.tweens.add({ targets: sprinkler, angle: { from: -6, to: 6 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => sprinkler.setAngle(0) });
    };
    b.near(spr.x, spr.y, 340, { cooldown: 9000, minSpeed: 520, enter: () => sprinklerOn(7000) });
    routine(b, [24000, 38000], () => [spr.x, spr.y - 60], () => sprinklerOn(6500));
    b.act("sprinklerOn", async () => {
      sprinklerOn(7000);
      await b.fx.wait(600);
    });
    const bow = [HEX.tomato, HEX.tangerine, HEX.sun, HEX.lime, HEX.sky, HEX.plum500];
    b.onUpdate((t, dt) => {
      const on = t < onUntil;
      soaked = Phaser.Math.Clamp(soaked + (on ? dt * 0.6 : -dt * 0.06), 0, 1);
      lawnWet.clear();
      if (soaked > 0) {
        lawnWet.fillStyle(0x2f7a3e, 0.32 * soaked).fillEllipse(spr.x, spr.y, spr.rx * 2, spr.ry * 2);
        lawnWet.fillStyle(0x2f7a3e, 0.2 * soaked).fillEllipse(spr.x, spr.y, spr.rx * 1.3, spr.ry * 1.3);
      }
      spray.clear();
      if (!on) return;
      const seen = b.world.cameras.main.worldView.contains(spr.x, spr.y - 40);
      if (!b.reduced) spin += dt * 2.4;
      const nx = spr.x + 26 * Math.cos(spin);
      const ny = spr.y - 58;
      const lx = spr.x + Math.cos(spin) * spr.rx;
      const ly = spr.y + Math.sin(spin) * spr.ry;
      for (let i = 1; i <= 16; i += 1) {
        const k = i / 16;
        const jx = nx + (lx - nx) * k;
        const jy = ny + (ly - ny) * k - Math.sin(k * Math.PI) * 70;
        spray.fillStyle(i % 3 ? HEX.skyPale : HEX.white, 0.85).fillCircle(jx, jy, 5 - k * 2.5);
      }
      for (let i = 0; i < 14; i += 1) {
        const a = spin - 0.9 + (i / 14) * 1.8 + Math.sin(t / 90 + i) * 0.05;
        const d = 0.55 + ((i * 37 + Math.floor(t / 60)) % 40) / 100;
        spray.fillStyle(HEX.skyPale, 0.7).fillCircle(spr.x + Math.cos(a) * spr.rx * d, spr.y + Math.sin(a) * spr.ry * d - 8, 2.5);
      }
      if (!b.reduced) {
        bow.forEach((c, i) => {
          spray.lineStyle(6, c, 0.22);
          spray.beginPath();
          spray.arc(spr.x, spr.y - 30, 118 + i * 6, Math.PI * 1.12, Math.PI * 1.88);
          spray.strokePath();
        });
      }
      if (seen && t > tickAt) {
        tickAt = t + 170;
        b.fx.sfx("tick", 0.16, 2.1);
      }
      const h = b.hero();
      if (!h || ((h.x - spr.x) / spr.rx) ** 2 + ((h.y - spr.y) / spr.ry) ** 2 > 1.1) return;
      b.vars.wetUntil = t + 4500;
      if (t > splashNext) {
        splashNext = t + 420;
        splashAt(b, h.x, h.y - 6, 0.45);
      }
    });
    for (const [x, y, flip] of [
      [300, 430, false],
      [2700, 770, true],
      [190, 1880, false],
    ] as [number, number, boolean][])
      b.prop("flowerbed", x, y, { origin: [0.5, 1], flip, rect: [-110, -36, 220, 36], react: "rustle", reactR: 120 });
    for (const [x, y] of [
      [392, 1176],
      [2470, 1456],
    ] as [number, number][])
      b.prop("lantern-post", x, y, { origin: [0.5, 1], circle: 14, react: "wobble", reactR: 60 });
    let patchSeed = 2004;
    const prand = () => {
      patchSeed = (patchSeed * 16807) % 2147483647;
      return patchSeed / 2147483647;
    };
    const lawn = b.g(0.05);
    const onLawn = (x: number, y: number) => !(x > 560 && x < 2200 && y > 860 && y < 1900) && !(x > 620 && x < 1780 && y < 820) && !(x > 1850 && x < 2650 && y < 820) && !(y > 1180 && y < 1340 && x < 640) && !(x > 2100 && y > 1450 && y < 1650);
    for (let i = 0; i < 70; i += 1) {
      const x = prand() * 2800;
      const y = prand() * 1960;
      if (!onLawn(x, y)) continue;
      const w = 90 + prand() * 160;
      lawn.fillStyle(i % 3 ? 0x5fae43 : 0x84cc5e, i % 3 ? 0.35 : 0.4).fillEllipse(x, y, w, w * 0.42);
    }
    for (let i = 0; i < 120; i += 1) {
      const x = prand() * 2800;
      const y = prand() * 1960;
      if (!onLawn(x, y)) continue;
      const c = [HEX.white, HEX.sunPale, HEX.bubblegum][i % 3];
      for (let k = 0; k < 3; k += 1) lawn.fillStyle(c, 1).fillCircle(x + (k - 1) * 7, y + (k % 2) * 5, 3);
    }
    floorShadow(b, 1200, 794, 1160, 44, 0.32);
    floorShadow(b, 2250, 794, 800, 40, 0.32);
    const plinth = b.g(789.9);
    for (const [x0, x1] of [
      [650, 1750],
      [1874, 2626],
    ] as [number, number][]) {
      plinth.fillStyle(0xd8c7a8, 1).fillRect(x0, 776, x1 - x0, 24);
      plinth.lineStyle(4, HEX.ink, 1).strokeRect(x0, 776, x1 - x0, 24);
      plinth.lineStyle(2.5, 0xb9a585, 1);
      for (let x = x0 + 50; x < x1 - 20; x += 64) plinth.lineBetween(x, 780, x, 796);
    }
    for (const [x, y] of [
      [700, 812],
      [1700, 812],
      [1920, 812],
      [2580, 812],
    ] as [number, number][])
      b.prop("hedge", x, y, { origin: [0.5, 1], scale: 0.42, rect: [-56, -20, 112, 20], react: "rustle" });
    if (s.flags.ended && b.vars.mode === "play") {
      for (const [from, to, sag] of POOL.party.garlands) garland(b, from, to, sag, 4450);
      const bits = b.g(1.61);
      const colors = [HEX.tomato, HEX.sun, HEX.sky, HEX.mint, HEX.bubblegum];
      let seed = 404;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      for (let i = 0; i < 90; i += 1) {
        const x = 660 + rnd() * 1440;
        const y = 940 + rnd() * 900;
        if (x > 880 && x < 1810 && y > 1160 && y < 1560) continue;
        bits.fillStyle(colors[i % colors.length], 1);
        const a = rnd() * Math.PI;
        const dx = Math.cos(a) * 6;
        const dy = Math.sin(a) * 6;
        bits.fillTriangle(x - dx, y - dy, x + dx, y + dy, x + dy * 0.5, y - dx * 0.5);
      }
    }
    b.prop("hibiscus", 1817, 880, { origin: [0.5, 1], rect: [-40, -50, 80, 50], scale: 0.5, react: "rustle" });
    b.prop("hibiscus", 2620, 1440, { origin: [0.5, 1], rect: [-120, -60, 240, 60], react: "rustle" });
    const bushLap = { x: 2600, y: 1452, rx: 180, ry: 62 };
    const poolCavuca = b.npc("cavuca", bushLap.x + bushLap.rx, bushLap.y, { scale: 0.78, notice: 220, show: (st) => Boolean(st.flags.ended) });
    if (poolCavuca) walkLap(b, poolCavuca, bushLap, 0, b.text.scenery.cavucaPoolGreet);
    b.prop("hedge", 2620, 1958, { origin: [0.5, 1], rect: [-140, -60, 280, 60], react: "rustle" });
    b.prop("hedge", 400, 1958, { origin: [0.5, 1], rect: [-140, -60, 280, 60], react: "rustle" });
    b.prop("hibiscus", 1000, 1958, { origin: [0.5, 1], rect: [-120, -60, 240, 60], react: "rustle" });
    b.prop("hibiscus", 2700, 1000, { origin: [0.5, 1], rect: [-80, -40, 160, 40], scale: 0.65, react: "rustle" });
    const poolLento = b.npc("lento", 2020, 1690, { scale: 0.8, show: (st) => Boolean(st.flags.ended), frames: s.flags.gotKey ? { normal: "walk-a-nokey", look: "walk-b-nokey", talk: "talk-nokey", happy: "happy-nokey", surprised: "happy-nokey" } : { normal: "walk-a", look: "walk-b", talk: "talk", happy: "talk", surprised: "talk" } });
    b.act("lentoKeyless", () => poolLento?.setFrames({ normal: "walk-a-nokey", look: "walk-b-nokey", talk: "talk-nokey", happy: "happy-nokey", surprised: "happy-nokey" }));
    b.spot({ id: "lento", x: 2020, y: 1730, r: 160, verb: b.text.verbs.talk, script: "lento", show: (st) => Boolean(st.flags.ended), aside: 130 });
    b.circleBlock(2020, 1684, 40, (st) => Boolean(st.flags.ended));
    b.spot({ id: "marola", x: 790, y: 1570, r: 180, verb: b.text.verbs.talk, script: "marola" });
    b.spot({ id: "flamingo", x: 1420, y: 1610, r: 150, verb: (st) => (st.items.includes("net") && !st.flags.gotWhistle ? b.text.verbs.useNet : st.flags.gotWhistle && pausable(st, "flamingo") ? b.text.verbs.pause : b.text.verbs.examine), script: "flamingo", hint: "item", hit: () => flamingo.getBounds(), mark: () => [flamingo.x + 50, flamingo.y - 130] });
    b.spot({ id: "net", x: 2710, y: 1340, r: 120, verb: b.text.verbs.take, script: "net", show: (st) => !st.items.includes("net") && !st.flags.gotWhistle, hint: "item" });
    b.spot({ id: "lounge", x: 1260, y: 1850, r: 120, verb: b.text.verbs.examine, script: "loungeToken", hint: "secret" });
    b.spot({ id: "bike", x: 810, y: 1660, r: 130, verb: b.text.verbs.examine, script: "bike", show: (st) => !st.flags.whistleReturned });
    b.spot({ id: "bikeFree", x: 810, y: 1660, r: 130, verb: b.text.verbs.take, script: "bike", show: (st) => Boolean(st.flags.whistleReturned && !st.flags.bike), hint: "item" });
    b.spot({ id: "capi", x: 380, y: 1800, r: 170, verb: b.text.verbs.talk, script: "capi", show: () => !b.vars.capiAway });
    b.spot({ id: "juiceMenu", x: 170, y: 1800, r: 90, verb: b.text.verbs.read, script: "juiceMenu" });
    b.spot({ id: "poolSign", x: 1240, y: 1610, r: 110, verb: b.text.verbs.read, script: "poolSign" });
    b.spot({ id: "towel", x: 960, y: 1850, r: 100, verb: b.text.verbs.examine, script: "towel", aside: 150 });
    b.spot({ id: "enterHotel", x: 1200, y: 830, r: 120, verb: b.text.verbs.enter, script: "enterHotel" });
    b.spot({ id: "enterArcade", x: 2250, y: 830, r: 120, verb: b.text.verbs.enter, script: "enterArcade" });
    const lookFlamingo = async (volume = 0.7) => {
      const base = b.s.flags.gotWhistle ? "flamingo-empty" : "flamingo";
      b.vars.flamingoBusy = true;
      flamingo.setTexture(`${base}-look`).setAngle(0);
      b.fx.sfx("blip", volume, 0.6);
      if (!b.reduced) b.world.tweens.add({ targets: flamingo, scaleX: { from: 0.8, to: 0.9 }, scaleY: { from: 1.02, to: 0.9 }, duration: 260, ease: "Back.easeOut" });
      await b.fx.wait(1400);
      flamingo.setTexture(base);
      b.vars.flamingoBusy = false;
    };
    b.act("flamingoLook", () => lookFlamingo());
    routine(b, [22000, 34000], () => [790, 1220], (t) => {
      if (!marola || marola.busy) return;
      if (!b.s.flags.whistleReturned) {
        marola.playSeq(["sad", "sad", "sad", "normal"], 420, t);
        return;
      }
      marola.playSeq(["look-w", "talk-w", "talk-w", "look-w"], 260, t);
      b.world.time.delayedCall(300, () => {
        b.fx.sfx("whistle", 0.35, 1.1);
        b.fx.word(b.text.scenery.flamingoToot, marola.x + 50, marola.topY - 10);
      });
      if (!b.vars.flamingoBusy) b.world.time.delayedCall(750, () => void lookFlamingo(0.4));
    });
    b.act("freeze:flamingo", () => {
      b.vars.flamingoBusy = true;
      flamingo.setTexture(`${b.s.flags.gotWhistle ? "flamingo-empty" : "flamingo"}-look`);
    });
    b.act("thaw:flamingo", () => {
      flamingo.setTexture(b.s.flags.gotWhistle ? "flamingo-empty" : "flamingo");
      b.vars.flamingoBusy = false;
    });
    b.act("towelSwan", async () => {
      b.fx.sfx("blipSoft", 0.6, 0.8);
      if (!b.reduced) b.world.tweens.add({ targets: towel, scaleY: { from: 0.8, to: 1.15 }, scaleX: { from: 0.8, to: 0.7 }, duration: 220, yoyo: true, repeat: 1 });
      await b.fx.wait(500);
    });
    b.act("marolaBark", () => b.bark("marola", b.s.flags.whistleReturned ? b.text.scenery.marolaSign : b.text.scenery.marolaFrown));
    b.greet("marola", () => (b.s.flags.shades ? [b.text.scenery.marolaShades, ...b.text.scenery.marolaGreet] : b.text.scenery.marolaGreet), 280);
    b.greet("lento", b.text.scenery.lentoPoolGreet, 260);
    const onRim = (x: number, y: number) => x > 880 && x < 1600 && y > 1150 && y < 1570 && !(x > 935 && x < 1548 && y > 1205 && y < 1517);
    b.near(0, 0, 0, {
      zone: onRim,
      cooldown: 20000,
      minSpeed: 200,
      enter: (t) => {
        b.npcOf("marola")?.setMood(b.s.flags.whistleReturned ? "happy" : "look", 1200, t);
        if (b.s.flags.whistleReturned) b.fx.sfx("whistle", 0.7);
        b.bark("marola", b.s.flags.whistleReturned ? b.text.scenery.marolaRun : b.text.scenery.marolaSlow);
      },
    });
    b.spot({ id: "poster", x: 2346, y: 1340, r: 120, verb: b.text.verbs.examine, script: "poster:summer", hint: "item", hit: () => posterSummer.getBounds() });
    b.spot({ id: "signpost", x: 560, y: 1190, r: 110, verb: b.text.verbs.read, script: "signpost" });
    b.spot({ id: "sprinkler", x: 430, y: 800, r: 110, verb: b.text.verbs.examine, script: "sprinkler", aside: 120 });
    b.spot({ id: "duck", x: 1860, y: 1250, r: 110, verb: b.text.verbs.examine, script: "duck", hit: () => duck.getBounds() });
    b.exit(1105, 720, 190, 70, "lobby", "door");
    b.exit(2140, 720, 220, 70, "arcade", "door");
    b.exit(0, 1130, 44, 260, "forest", "east");
    b.exit(2756, 1420, 44, 260, "beach", "west");
    b.arrow(60, 1250, 180);
    b.arrow(2740, 1550, 0);
    b.frame([625, 60, 1150, 740], [480, 800, 1340, 340]);
    b.frame([1860, 140, 780, 660], [1820, 800, 980, 340]);
    b.frame([606, 886, 1548, 988], [620, 1140, 1520, 760]);
    b.spawn("hotel", 1200, 965, "f");
    b.spawn("arcade", 2250, 965, "f");
    b.spawn("west", 130, 1250, "s", 1);
    b.spawn("east", 2670, 1550, "s", -1);
    b.spawn("party", POOL.party.player[0], POOL.party.player[1], "f");
    b.spawn("attract", POOL.party.player[0], POOL.party.player[1], "f");
    b.ambient(
      [
        ["splash", 0.25],
        ["bird", 0.5],
      ],
      2600,
      5200,
    );
    b.bed({ sound: "lap", vol: 1, every: [500, 1200], near: 60, far: 650, dist: (x, y) => Math.hypot(Math.max(880 - x, 0, x - 1600), Math.max(1150 - y, 0, y - 1570)) });
  },

  arcade(b) {
    b.size(2000, 1250, 560, 1232);
    b.tiles("arcade-wall", 0, 0, 2000, 470, 0);
    b.tiles("arcade-carpet", 0, 470, 2000, 780, 0.2);
    b.vars.openHigh = true;
    const w = b.g(0.5);
    w.lineStyle(6, HEX.ink, 1);
    w.lineBetween(0, 470, 2000, 470);
    w.fillStyle(HEX.plum950, 0.5);
    w.fillRect(0, 470, 2000, 40);
    const neon = b.prop("neon-sign", 1000, 160, { origin: [0.5, 0.5], depth: "wall" });
    b.glow(1000, 170, 900, 300, 0xff7ad9, 0.18, 0.6);
    b.onUpdate((t) => neon.setAlpha(b.reduced ? 1 : Math.sin(t / 90) > 0.97 ? 0.6 : 1));
    const posterTilt = b.prop("poster-tilt", 1615, 200, { origin: [0.5, 0.5], scale: 0.9, depth: "wall" });
    const cabs: [string, number, string][] = [
      ["cab-a", 190, "cabA"],
      ["cab-b", 390, "cabB"],
      ["cab-c", 590, "cabC"],
      ["cab-d", 1220, "cabD"],
    ];
    const colors = [0xff7ad9, 0x5cf0ff, 0x7dffb2, 0xc9d4e4];
    const screens = new Map<string, Phaser.GameObjects.Graphics>();
    const bursts = new Map<string, number>();
    cabs.forEach(([key, x, script], idx) => {
      const cab = b.prop(key, x, 530, { origin: [0.5, 1], key2: idx === 3 ? (st) => (st.flags.cabOn ? "cab-d-on" : key) : undefined });
      const halo = b.glow(x, 254, 230, 110, colors[idx], 0.22, 0.6);
      b.onUpdate((t) => halo.setAlpha(b.reduced ? 0.22 : 0.16 + Math.max(0, Math.sin(t / 700 + idx * 1.7)) * 0.16));
      const g = b.world.add.graphics().setDepth(531);
      screens.set(script, g);
      const sx = x - 49;
      const sy = 298;
      b.onUpdate((t) => {
        g.clear();
        const burst = (bursts.get(script) ?? 0) > t;
        if (burst) {
          g.fillStyle(0xffffff, 0.5 + Math.sin(t / 30) * 0.3);
          g.fillRect(sx, sy, 98, 80);
          return;
        }
        const k = b.reduced ? 0.4 : (t / 1000) % 1;
        if (idx === 0) {
          const px = sx + 14 + k * 70;
          const py = sy + 62 - Math.sin(k * Math.PI) * 46;
          g.fillStyle(HEX.sunPale, 1);
          g.fillCircle(px, py, 5);
          g.fillStyle(HEX.sunPale, 0.35);
          g.fillCircle(px - 8, py + 4, 3);
        } else if (idx === 1) {
          g.fillStyle(0x7dffb2, 0.9);
          for (let i = 0; i < 4; i += 1) {
            const v = (k + i / 4) % 1;
            g.fillCircle(sx + 30 + i * 12, sy + 70 - v * 60, 3 + i % 2);
          }
        } else if (idx === 2) {
          const v = b.reduced ? 0.5 : (t / 700) % 2;
          const left = v < 1;
          const f = left ? v : v - 1;
          g.fillStyle(left ? 0xffbf8a : HEX.tomato, 1);
          g.fillCircle(left ? sx + 12 + f * 74 : sx + 86 - f * 74, sy + 50 - Math.sin(f * Math.PI) * 30, 6);
        } else if (!b.s.flags.cabOn) {
          for (let i = 0; i < 14; i += 1) {
            g.fillStyle(i % 2 ? 0xc9d4e4 : HEX.steelDeep, b.reduced ? 0.3 : Math.random() * 0.8);
            g.fillRect(sx + Math.random() * 88, sy + Math.random() * 74, 10, 3);
          }
        }
      });
      b.glow(x, 560, 220, 100, colors[idx], 0.25, 0.6);
      b.near(x, 640, 150, {
        cooldown: 8000,
        enter: (t) => {
          bursts.set(script, t + 260);
          b.fx.sfx(idx === 3 ? "arcadeBoop" : "arcadeBeep", 0.3, 1.2 + idx * 0.1);
        },
      });
      if (idx === 3) {
        b.spot({ id: script, x, y: 610, r: 100, verb: (st) => (st.items.includes("cartridge") && st.flags.sawBroken ? b.text.verbs.insertCartridge : b.text.verbs.examine), script, show: (st) => !st.flags.cabOn, hit: () => cab.getBounds() });
        b.spot({ id: "cabLive", x, y: 610, r: 100, verb: b.text.verbs.screen, script: "cabLive", show: (st) => Boolean(st.flags.cabOn), hit: () => cab.getBounds() });
      } else b.spot({ id: script, x, y: 610, r: 100, verb: b.text.verbs.screen, script, hit: () => cab.getBounds() });
      b.act(`burst:${script}`, async () => {
        bursts.set(script, b.world.time.now + 500);
        for (let i = 0; i < 3; i += 1) {
          b.fx.sfx(i % 2 ? "arcadeBoop" : "arcadeBeep", 0.6, 1 + i * 0.25);
          await b.fx.wait(140);
        }
      });
    });
    let errAt = 6000;
    let errBusy = false;
    b.onUpdate((t) => {
      if (b.reduced || errBusy || t < errAt || b.s.flags.cabOn) return;
      errAt = t + 9000 + Math.random() * 6000;
      errBusy = true;
      const scr = screens.get("cabD");
      scr?.setVisible(false);
      const bg = b.world.add.rectangle(1171, 298, 98, 80, 0x3a0d18, 1).setOrigin(0, 0).setDepth(531.5);
      msgBox.setColor("#ff8f86").setText(b.text.scenery.error);
      b.world.time.delayedCall(900, () => {
        bg.destroy();
        msgBox.setText("").setColor("#7dffb2");
        scr?.setVisible(true);
        errBusy = false;
      });
    });
    const msgBox = b.world.add.text(1220, 338, "", { fontFamily: b.fonts.round ?? b.fonts.body, fontSize: "15px", fontStyle: "700", color: "#7dffb2", align: "center", lineSpacing: -2, wordWrap: { width: 90 }, padding: { x: 1, y: 2 } }).setOrigin(0.5).setDepth(532);
    b.act("brokenScreen", async () => {
      errBusy = true;
      bursts.set("cabD", b.world.time.now + 300);
      b.fx.sfx("bars", 0.5, 1.2);
      await b.fx.wait(320);
      screens.get("cabD")?.setVisible(false);
      const bg = b.world.add.rectangle(1171, 298, 98, 80, 0x0d2a2a, 1).setOrigin(0, 0).setDepth(531.5);
      for (const line of b.text.scenery.broken) {
        msgBox.setText(line);
        b.fx.sfx("tick", 0.4, 1.6);
        await b.fx.wait(900);
      }
      msgBox.setText("");
      bg.destroy();
      screens.get("cabD")?.setVisible(true);
      errBusy = false;
    });
    const live = liveScreen(b, 1171, 298, 98, 80, [1220, 445, 560], 531.7);
    if (b.s.flags.cabOn) void live.start(false);
    b.act("cabOn", async () => {
      msgBox.setText("");
      b.fx.sfx("tick", 0.6, 0.9);
      await b.fx.wait(260);
      b.fx.sfx("bars", 0.4, 1.4);
      await live.start(!b.reduced);
      for (let i = 0; i < 3; i += 1) {
        b.fx.sfx("arcadeBeep", 0.5, 1 + i * 0.25);
        await b.fx.wait(130);
      }
    });
    const records = b.prop("records", 300, 112, { origin: [0.5, 0.5], depth: "wall", scale: 0.9 });
    const chase = b.g(2.9);
    let close = false;
    b.near(300, 600, 340, {
      enter: () => {
        close = true;
        b.fx.sfx("arcadeBeep", 0.35, 1.5);
      },
      leave: () => {
        close = false;
        chase.clear();
      },
    });
    let chaseFast = 0;
    b.act("recordsChase", async () => {
      chaseFast = b.world.time.now + 1500;
      close = true;
      b.fx.sfx("arcadeBeep", 0.4, 1.6);
      await b.fx.wait(400);
    });
    b.onUpdate((t) => {
      if (!close) return;
      chase.clear();
      const step = Math.floor(t / (t < chaseFast ? 40 : 120));
      const pts: [number, number][] = [];
      for (let i = 0; i < 14; i += 1) pts.push([164 + i * 21, 12]);
      for (let i = 0; i < 9; i += 1) pts.push([443, 12 + i * 22]);
      for (let i = 0; i < 14; i += 1) pts.push([443 - i * 21, 210]);
      for (let i = 0; i < 9; i += 1) pts.push([157, 210 - i * 22]);
      pts.forEach(([x, y], i) => {
        const on = (i + step) % 4 === 0;
        chase.fillStyle(on ? HEX.sunPale : 0x5a3fb8, on ? 1 : 0.6);
        chase.fillCircle(x, y, on ? 5 : 3.5);
      });
    });
    const font = b.fonts.round ?? b.fonts.body;
    const recRows = [0, 1, 2, 3].map((i) => {
      const y = 92 + i * 28;
      const style = { fontFamily: font, fontSize: "20px", fontStyle: "700", color: CSS.sunPale, padding: { x: 1, y: 2 } };
      return [b.world.add.text(178, y, "", style).setOrigin(0, 0.5).setDepth(3), b.world.add.text(422, y, "", style).setOrigin(1, 0.5).setDepth(3)] as const;
    });
    let recSig = "";
    b.onUpdate(() => {
      const board = b.text.scenery.board;
      const rows = [b.s.secrets.includes("machine") ? board.dec : null, board.tilt, board.placar, b.s.flags.tiltWon ? board.deco : null].filter((r) => r !== null);
      const sig = rows.map((r) => r[0]).join("|");
      if (sig === recSig) return;
      recSig = sig;
      recRows.forEach(([name, score], i) => {
        const row = rows[i];
        name.setText(row ? `${i + 1}. ${row[0]}` : "").setColor(row === board.deco ? CSS.screen : CSS.sunPale);
        score.setText(row ? row[1] : "").setColor(row === board.deco ? CSS.screen : CSS.sunPale);
      });
    });
    const posterPijama = b.prop("poster-pijama", 776, 330, { origin: [0.5, 0.5], depth: "wall", scale: 0.68 });
    b.act("posterTilt", async () => {
      b.fx.sfx("tick", 0.5, 1.1);
      if (b.reduced) return;
      await new Promise<void>((r) => b.world.tweens.add({ targets: posterPijama, angle: -6, duration: 140, yoyo: true, repeat: 1, ease: "Sine.easeInOut", onComplete: () => r() }));
      posterPijama.setAngle(0);
    });
    const placar = b.npc("placar", 1330, 1000, { scale: 0.78 });
    routine(b, [22000, 36000], () => [1330, 900], (t) => {
      if (!placar || placar.busy) return;
      placar.playSeq(["look", "look", "look", "look", "happy", "normal"], 300, t);
      for (let i = 0; i < 3; i += 1) b.world.time.delayedCall(250 + i * 230, () => b.fx.sfx("tick", 0.3, 1.6 + i * 0.12));
      b.world.time.delayedCall(1250, () => b.fx.sfx("kick", 0.25, 1.1));
    });
    b.circleBlock(1330, 994, 34);
    b.greet("placar", b.text.scenery.placarGreet, 300);
    b.act("stamp", async () => {
      b.fx.sfx("kick", 0.8, 0.7);
      b.fx.shake(120, 0.003);
      b.fx.word(b.text.scenery.stamped, 1330, 730, CSS.tomato);
      placar?.setMood("happy", 1500, b.world.time.now);
      await b.fx.wait(700);
    });
    const clawArt = b.prop("claw", 1410, 530, { origin: [0.5, 1], react: "jingle", reactR: 110 });
    const claw = { x: 0, y: -200, open: 0.6, busy: false };
    const prize = { x: -30, y: -160, angle: -10, alpha: 1, held: false };
    const shadesG = b.g(530.4).setVisible(!b.s.flags.shades).setScale(1.2);
    drawShades(shadesG);
    const clawG = b.g(530.5);
    follow(b, clawG, clawArt);
    b.onUpdate((t) => {
      if (!claw.busy) claw.x += ((b.reduced ? 0 : Math.sin(t / 1700) * 40) - claw.x) * 0.08;
      const { x, y, open } = claw;
      const o = 2 + open * 8;
      if (prize.held) {
        prize.x = x + 9 + o;
        prize.y = y + 25;
        prize.angle = b.reduced ? 30 : 30 + Math.sin(t / 120) * 8;
      }
      shadesG.setPosition(clawArt.x + prize.x, clawArt.y + prize.y).setAngle(prize.angle).setAlpha(prize.alpha);
      clawG.clear();
      clawG.lineStyle(3, HEX.ink, 1).lineBetween(x, -238, x, y);
      clawG.fillStyle(0x9aa6b8, 1).fillRoundedRect(x - 10, -242, 20, 8, 3);
      clawG.lineStyle(2.5, HEX.ink, 1).strokeRoundedRect(x - 10, -242, 20, 8, 3);
      clawG.lineStyle(3.6, HEX.ink, 1);
      clawG.lineBetween(x - 12, y, x + 12, y);
      clawG.lineBetween(x - 12, y, x - 12 - o, y + 16);
      clawG.lineBetween(x + 12, y, x + 12 + o, y + 16);
      clawG.lineBetween(x - 12 - o, y + 16, x - 7 - o, y + 21);
      clawG.lineBetween(x + 12 + o, y + 16, x + 7 + o, y + 21);
    });
    const clawTo = (props: object, ms: number) => new Promise<void>((r) => b.world.tweens.add({ targets: claw, ...props, duration: b.reduced ? 10 : ms, ease: "Sine.easeInOut", onComplete: () => r() }));
    b.act("clawGrab", async () => {
      claw.busy = true;
      b.fx.sfx("arcadeBeep", 0.4, 0.9);
      await clawTo({ x: -50 }, 420);
      await clawTo({ y: -170, open: 1 }, 520);
      b.fx.sfx("tick", 0.5, 0.8);
      await clawTo({ open: 0 }, 160);
      await clawTo({ y: -200 }, 520);
      b.fx.sfx("arcadeBoop", 0.4, 0.7);
      await clawTo({ open: 0.6 }, 200);
      claw.busy = false;
    });
    b.act("freeze:claw", async () => {
      claw.busy = true;
      await clawTo({ x: -50 }, 300);
      await clawTo({ y: -175, open: 0.9 }, 400);
    });
    b.act("thaw:claw", async () => {
      b.fx.sfx("tick", 0.5, 0.8);
      await clawTo({ y: -168, open: 0.15 }, 220);
      prize.held = true;
      b.fx.sfx("arcadeBeep", 0.4, 1.3);
      await clawTo({ y: -212 }, 480);
      await clawTo({ x: 30 }, 520);
      prize.held = false;
      prize.angle = 70;
      await clawTo({ open: 1.3 }, 160);
      await new Promise<void>((r) => b.world.tweens.add({ targets: prize, y: -124, angle: 160, alpha: 0, duration: b.reduced ? 10 : 260, ease: "Quad.easeIn", onComplete: () => r() }));
      shadesG.setVisible(false);
      b.fx.sfx("arcadeBoop", 0.5, 0.7);
      await clawTo({ x: 0, y: -200, open: 0.6 }, 420);
      claw.busy = false;
    });
    b.act("clawPrize", async () => {
      const hero = b.hero();
      const fly = b.g(5900);
      drawShades(fly);
      fly.setPosition(clawArt.x, clawArt.y - 43).setScale(1.3);
      b.fx.sfx("pick", 0.8, 1.1);
      if (!hero || b.reduced) {
        await b.fx.wait(300);
        fly.destroy();
        return;
      }
      const to = { x: hero.x, y: hero.y - 186 * DECO_SCALE };
      await new Promise<void>((r) => b.world.tweens.add({ targets: fly, y: fly.y - 90, angle: -20, duration: 280, ease: "Quad.easeOut", onComplete: () => r() }));
      await new Promise<void>((r) => b.world.tweens.add({ targets: fly, x: to.x, y: to.y, angle: 0, scale: 1, duration: 420, ease: "Quad.easeIn", onComplete: () => r() }));
      fly.destroy();
    });
    const prizeWaiting = (st: State) => st.items.includes("remote") && !st.flags.shades;
    b.spot({ id: "claw", x: 1410, y: 610, r: 100, verb: b.text.verbs.play, script: "claw", show: (st) => !prizeWaiting(st), hit: () => clawArt.getBounds() });
    b.spot({ id: "clawPrize", x: 1410, y: 610, r: 100, verb: b.text.verbs.pause, script: "claw", show: prizeWaiting, hint: "secret", mark: () => [1410, 196], hit: () => clawArt.getBounds() });
    b.block(110, 470, 1880, 70);
    const tilt = b.npc("tilt", 1000, 548, { scale: 0.95, depth: 548, bob: 0.008 });
    const tiltReact = (won: boolean) => {
      if (!tilt) return;
      tilt.playSeq(won ? ["surprised", "surprised", "happy", "happy", "happy", "happy", "normal"] : ["surprised", "surprised", "sad", "sad", "sad", "sad", "normal"], 280, b.world.time.now);
      b.fx.sfx(won ? "arcadeBoop" : "arcadeBeep", 0.4, won ? 1.3 : 0.7);
      if (won) b.fx.word(b.text.scenery.tiltCheer, tilt.x, tilt.topY - 16);
      if (!b.reduced) b.world.tweens.add({ targets: tilt.sprite, angle: { from: -3, to: 3 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => tilt.sprite.setAngle(0) });
    };
    b.greet("tilt", b.s.flags.tiltWon ? b.text.scenery.tiltGreetWon : b.text.scenery.tiltGreet, 280);
    const tiltGlow = b.glow(1000, 600, 320, 120, 0x7dffb2, 0.25, 0.6);
    b.onUpdate((t) => tiltGlow.setAlpha(b.reduced || b.s.flags.tiltWon ? 0.25 : 0.22 + Math.max(0, Math.sin(t / 380)) * 0.3));
    b.spot({ id: "tilt", x: 1000, y: 640, r: 170, verb: b.text.verbs.talk, script: "tilt" });
    const goldArt = b.prop("cab-gold", 1842, 525, { origin: [0.5, 1], depth: 520, show: (st) => Boolean(st.flags.curtainOpen) });
    const gold = b.glow(1842, 360, 260, 340, HEX.sunPale, 0.4, 521);
    gold.setVisible(Boolean(b.s.secrets.includes("machine")));
    b.vars.goldGlow = gold;
    const goldBoard = b.text.scenery.goldBoard;
    const goldScreen = b.world.add.container(1842, 333).setDepth(521.5);
    const goldTitle = b.world.add.text(0, -27, goldBoard.title, { fontFamily: font, fontSize: "12px", fontStyle: "700", color: CSS.sunPale, padding: { x: 1, y: 2 } }).setOrigin(0.5);
    const goldRows = goldBoard.rows.map(([name, points], i) => {
      const style = { fontFamily: font, fontSize: "13px", fontStyle: "700", color: i === 0 ? CSS.sunPale : "#7dffb2", padding: { x: 1, y: 2 } };
      return [b.world.add.text(-43, -9 + i * 16, name, style).setOrigin(0, 0.5), b.world.add.text(43, -9 + i * 16, points, style).setOrigin(1, 0.5)];
    });
    const goldYet = b.world.add.text(0, 2, goldBoard.yet, { fontFamily: b.fonts.display, fontSize: "26px", color: CSS.tomato, padding: { x: 2, y: 2 } }).setOrigin(0.5).setVisible(false);
    goldScreen.add([b.world.add.rectangle(0, 0, 98, 80, 0x17463d, 1), goldTitle, ...goldRows.flat(), goldYet]);
    goldScreen.setVisible(Boolean(b.s.flags.curtainOpen && b.s.secrets.includes("machine")));
    let yetUntil = -1;
    const showTable = (on: boolean) => {
      goldTitle.setVisible(on);
      for (const row of goldRows) for (const cell of row) cell.setVisible(on).setAlpha(1);
    };
    b.onUpdate((t) => {
      if (!goldScreen.visible || b.reduced) return;
      if (yetUntil >= 0) {
        goldYet.setVisible(Math.floor(t / 240) % 2 === 0);
        return;
      }
      for (const cell of goldRows[0]) cell.setAlpha(Math.floor(t / 520) % 4 === 3 ? 0.35 : 1);
    });
    b.act("goldBoard", async () => {
      goldScreen.setVisible(true);
      showTable(false);
      await b.fx.wait(250);
      goldTitle.setVisible(true);
      b.fx.sfx("arcadeBeep", 0.5, 1);
      for (let i = goldRows.length - 1; i >= 0; i -= 1) {
        await b.fx.wait(380);
        for (const cell of goldRows[i]) cell.setVisible(true);
        b.fx.sfx(i === 0 ? "arcadeBeep" : "arcadeBoop", 0.6, i === 0 ? 1.5 : 1.1);
      }
      await b.fx.wait(300);
    });
    b.act("goldYet", async () => {
      showTable(false);
      goldYet.setVisible(true);
      yetUntil = b.world.time.now;
      b.fx.sfx("arcadeBoop", 0.6, 0.8);
      await b.fx.wait(700);
    });
    b.act("goldBack", () => {
      yetUntil = -1;
      goldYet.setVisible(false);
      showTable(true);
    });
    const curtainArt = b.prop("curtain", 1842, 532, { origin: [0.5, 1], depth: 532, show: (st) => !st.flags.curtainOpen });
    b.prop("curtain-open", 1842, 532, { origin: [0.5, 1], depth: 532, show: (st) => Boolean(st.flags.curtainOpen) });
    b.spot({ id: "curtain", x: 1842, y: 610, r: 120, verb: b.text.verbs.examine, script: "curtain", show: (st) => !st.flags.curtainOpen, hint: "secret", hit: () => curtainArt.getBounds() });
    b.spot({ id: "gold", x: 1842, y: 610, r: 120, verb: (st) => (st.tokens.length >= 3 && !st.secrets.includes("machine") ? b.text.verbs.insertTokens : b.text.verbs.examine), script: "goldMachine", show: (st) => Boolean(st.flags.curtainOpen), hit: () => goldArt.getBounds() });
    b.prop("prize-counter", 1640, 1010, { origin: [0.5, 1], rect: [-210, -130, 420, 130] });
    b.act("prizeDuck", async () => {
      b.fx.sfx("blipSoft", 0.8, 2.2);
      b.fx.word(b.text.scenery.quack, 1486, 690, CSS.sunPale);
      await b.fx.wait(500);
    });
    b.spot({ id: "prizes", x: 1640, y: 1060, r: 170, verb: b.text.verbs.examine, script: "prizes" });
    const pinArt = b.prop("pinball", 500, 900, { origin: [0.5, 1], rect: [-110, -70, 220, 70], react: "jingle" });
    const pin = { x: 0, y: -76, lit: -1, busy: false };
    const pinG = b.g(900.3);
    follow(b, pinG, pinArt);
    const bumpers: [number, number, number, number][] = [
      [0, -110, 16, 0xff7ad9],
      [-40, -90, 12, 0x5cf0ff],
      [40, -90, 12, 0xffc83d],
    ];
    let attractAt = 4000;
    b.onUpdate((t) => {
      if (!pin.busy && t > attractAt + 900) attractAt = t + 3500 + Math.random() * 3000;
      const attract = !pin.busy && !b.reduced && t > attractAt;
      pinG.clear();
      bumpers.forEach(([x, y, r, c], i) => {
        if (pin.lit !== i && !(attract && Math.floor((t - attractAt) / 150) % 3 === i)) return;
        pinG.fillStyle(c, 0.35).fillCircle(x, y, r + 9);
        pinG.fillStyle(0xffffff, 0.6).fillCircle(x, y, r - 3);
      });
      if (pin.lit >= 0) pinG.fillStyle(0xffffff, 0.35).fillRoundedRect(-44, -200, 88, 44, 8);
      pinG.fillStyle(0xc9d4e4, 1).fillCircle(pin.x, pin.y, 7);
      pinG.lineStyle(3, HEX.ink, 1).strokeCircle(pin.x, pin.y, 7);
      pinG.fillStyle(0xffffff, 0.9).fillCircle(pin.x - 2, pin.y - 2, 2);
    });
    b.act("pinballRun", async () => {
      pin.busy = true;
      const path: [number, number, number][] = [
        [-26, -96, 1],
        [0, -128, 0],
        [28, -98, 2],
        [-14, -112, -1],
        [16, -86, -1],
        [0, -76, -1],
      ];
      for (const [x, y, hit] of path) {
        await new Promise<void>((r) => b.world.tweens.add({ targets: pin, x, y, duration: b.reduced ? 10 : 160, ease: "Quad.easeOut", onComplete: () => r() }));
        if (hit < 0) continue;
        pin.lit = hit;
        b.fx.sfx(hit === 1 ? "arcadeBoop" : "arcadeBeep", 0.45, 1 + hit * 0.2);
        b.world.time.delayedCall(140, () => {
          pin.lit = -1;
        });
      }
      pin.busy = false;
      tiltReact(true);
    });
    b.spot({ id: "pinball", x: 500, y: 950, r: 130, verb: b.text.verbs.play, script: "pinball" });
    const hockeyArt = b.prop("air-hockey", 1000, 960, { origin: [0.5, 1], rect: [-140, -70, 280, 70], react: "jingle" });
    const puck = { x: 0, y: -126, gum: 0 };
    const puckG = b.g(960.3);
    follow(b, puckG, hockeyArt);
    b.onUpdate(() => {
      puckG.clear();
      if (puck.gum > 0.02) {
        puckG.fillStyle(HEX.ink, 1).fillEllipse(0, -121, 40, 14);
        puckG.fillStyle(0xff8fc4, 1).fillEllipse(0, -121, 34, 9);
        puckG.lineStyle(5, 0xff8fc4, 1);
        puckG.lineBetween(-6, -122, puck.x - 5, puck.y + 5);
        puckG.lineBetween(6, -122, puck.x + 5, puck.y + 5);
        puckG.lineBetween(0, -121, puck.x, puck.y + 6);
      }
      puckG.fillStyle(HEX.ink, 1).fillCircle(puck.x, puck.y, 9);
    });
    const hitPuck = async (volume = 0.6) => {
      b.fx.sfx("kick", volume, 1.2);
      for (let i = 0; i < 6 && !b.reduced; i += 1) {
        puck.x = i % 2 ? 3 : -3;
        await b.fx.wait(60);
      }
      puck.x = 0;
      await new Promise<void>((r) => b.world.tweens.add({ targets: puck, y: -146, gum: 1, duration: b.reduced ? 10 : 320, ease: "Sine.easeOut", onComplete: () => r() }));
      await b.fx.wait(260);
      b.fx.sfx("tick", 0.6, 0.6);
      await new Promise<void>((r) => b.world.tweens.add({ targets: puck, y: -126, gum: 0, duration: b.reduced ? 10 : 140, ease: "Back.easeIn", onComplete: () => r() }));
    };
    b.act("hockeyStuck", async () => {
      await hitPuck();
      tiltReact(false);
    });
    const girino = b.resident({
      frames: ["girino-a", "girino-b"],
      x: 1066,
      y: 818,
      scale: 0.6,
      name: b.text.scenery.girino,
      lines: b.text.scenery.girinoLines,
      sound: ["croak", 0.7, 1.5],
      r: 240,
      block: 30,
      fidget: { every: [18000, 30000], frames: ["girino-b", "girino-a", "girino-b", "girino-a"], step: 200, run: () => void hitPuck(0.35) },
    });
    b.seat({
      id: "bench",
      x: 830,
      y: 1142,
      lift: 18,
      stand: [830, 1196],
      rest: () => {
        residentPlay(girino, ["girino-b", "girino-a", "girino-b", "girino-a"], 200);
        residentSay(girino, b.text.scenery.girinoSeat);
        void hitPuck(0.4);
      },
    });
    b.spot({ id: "hockey", x: 1000, y: 1010, r: 140, verb: b.text.verbs.play, script: "hockey" });
    for (const x of [248, 448, 648]) b.prop("stool", x, 636, { origin: [0.5, 1], circle: 18, react: "spin" });
    b.spot({ id: "poster", x: 1615, y: 620, r: 110, verb: b.text.verbs.examine, script: "poster:tilt", hint: "item", hit: () => posterTilt.getBounds() });
    b.spot({ id: "records", x: 300, y: 600, r: 90, verb: b.text.verbs.read, script: "records", hit: () => records.getBounds() });
    b.spot({ id: "posterPijama", x: 776, y: 594, r: 80, verb: b.text.verbs.examine, script: "posterPijama", hit: () => posterPijama.getBounds() });
    b.spot({ id: "placar", x: 1330, y: 1060, r: 160, verb: b.text.verbs.talk, script: "placar", aside: 110 });
    b.exit(880, 1216, 240, 40, "pool", "arcade");
    b.frame([0, 0, 2000, 660], [0, 560, 2000, 360]);
    b.prop("doormat", 1000, 1252, { origin: [0.5, 1], depth: "floor", scale: 0.8 });
    for (const [x, y, w, h] of [
      [190, 532, 170, 22],
      [390, 532, 170, 22],
      [590, 532, 170, 22],
      [1000, 550, 200, 24],
      [1220, 532, 170, 22],
      [1410, 532, 190, 22],
      [500, 900, 250, 30],
      [1000, 960, 310, 34],
      [1640, 1010, 450, 40],
      [248, 636, 60, 14],
      [448, 636, 60, 14],
      [648, 636, 60, 14],
      [760, 1140, 260, 30],
      [1860, 1196, 130, 24],
    ] as [number, number, number, number][])
      floorShadow(b, x, y, w, h);
    b.prop("bench", 760, 1140, { origin: [0.5, 1], rect: [-120, -30, 240, 30] });
    const coinMachine = b.prop("coin-machine", 1860, 1196, { origin: [0.5, 1], rect: [-52, -30, 104, 30], react: "jingle" });
    b.act("coinToken", async () => {
      b.fx.sfx("arcadeBeep", 0.5, 0.8);
      if (!b.reduced) b.world.tweens.add({ targets: coinMachine, angle: { from: -3, to: 3 }, duration: 60, yoyo: true, repeat: 3, onComplete: () => coinMachine.setAngle(0) });
      await b.fx.wait(300);
      const coin = b.world.add.graphics().setPosition(1860, 1120).setDepth(1230);
      coin.fillStyle(HEX.ink, 1).fillCircle(0, 0, 13);
      coin.fillStyle(0xc08b4e, 1).fillCircle(0, 0, 10);
      coin.lineStyle(2.5, 0x8a5a2b, 1).strokeCircle(0, 0, 6);
      b.fx.sfx("pick", 0.6, 0.7);
      await tweenArc(b, coin, 1800, 1226, 420);
      b.fx.sfx("tick", 0.6, 0.9);
      if (!b.reduced) b.world.tweens.add({ targets: coin, scaleX: { from: 1, to: 0.15 }, duration: 120, yoyo: true, repeat: 3 });
      await b.fx.wait(400);
      if (placar) {
        placar.playSeq(["look", "look", "happy", "normal"], 260, b.world.time.now);
        b.bark("placar", b.text.scenery.placarToken);
      }
      b.fx.sfx("tick", 0.7, 0.6);
      b.world.time.delayedCall(2400, () => (b.reduced ? coin.destroy() : b.world.tweens.add({ targets: coin, alpha: 0, duration: 300, onComplete: () => coin.destroy() })));
    });
    b.spot({ id: "coinMachine", x: 1760, y: 1214, r: 110, verb: b.text.verbs.examine, script: "coinMachine", hit: () => coinMachine.getBounds() });
    const beams = [0xff7ad9, 0x5cf0ff, 0xffe39a].map((c) => b.glow(1000, 800, 340, 170, c, 0.16, 0.6));
    const marquees = [190, 390, 590, 1000, 1220, 1410].map((x) => b.glow(x, 236, 190, 70, 0xffffff, 0, 532));
    b.onUpdate((t) => {
      if (b.reduced) return;
      beams.forEach((g, i) => g.setPosition(1000 + Math.sin(t / (3100 + i * 700) + i * 2) * 760, 860 + Math.sin(t / (2300 + i * 500) + i) * 220));
      const k = Math.floor(t / 300) % marquees.length;
      marquees.forEach((g, i) => g.setAlpha(i === k ? 0.32 : Math.max(0, g.alpha - 0.02)));
    });
    b.glow(1000, 1250, 460, 140, 0xfff1c0, 0.35, 0.45);
    b.arrow(1000, 1128, 90);
    b.spawn("door", 1000, 1140, "k");
    b.ambient(
      [
        ["arcadeBeep", 0.6],
        ["arcadeBoop", 0.6],
      ],
      900,
      2600,
    );
  },

  beach(b) {
    const s = b.s;
    b.size(3000, 1500, 236, 1478);
    const sky = b.world.add.image(0, 0, "sky-beach").setOrigin(0, 0).setDisplaySize(3000, 180).setDepth(0);
    void sky;
    const island = b.prop("island", 2150, 174, { origin: [0.5, 1], depth: 0.05, scale: 0.75 });
    const lamp = b.glow(2150, 35, 110, 110, HEX.sun, 0, 0.06).setBlendMode(Phaser.BlendModes.NORMAL);
    const lampCore = b.glow(2150, 35, 34, 34, HEX.white, 0, 0.07).setBlendMode(Phaser.BlendModes.NORMAL);
    const beacon = (t: number) => {
      const c = t % 7080;
      const flash = (s: number) => c >= s && c < s + 4 * 360 && (c - s) % 360 < 180;
      return flash(0) || flash(2640);
    };
    b.onUpdate((t) => {
      const on = beacon(t);
      lamp.setAlpha(on ? 0.75 : 0);
      lampCore.setAlpha(on ? 1 : 0);
      lamp.setDisplaySize(on ? 110 : 80, on ? 110 : 80);
    });
    let view: { root: Phaser.GameObjects.Container; mask: Phaser.GameObjects.Graphics; lamp: Phaser.GameObjects.Graphics; at: number; lit: boolean; x: number; y: number; r: number } | null = null;
    const closeView = () => {
      const v = view;
      if (!v) return;
      view = null;
      const done = () => {
        v.root.destroy();
        v.mask.destroy();
      };
      if (b.reduced) done();
      else b.world.tweens.add({ targets: v.root, alpha: 0, duration: 220, onComplete: done });
    };
    b.world.events.once(Phaser.Scenes.Events.SHUTDOWN, () => view?.mask.destroy());
    const openView = () => {
      const sw = b.world.scale.gameSize.width;
      const sh = b.world.scale.gameSize.height;
      const tall = Boolean(b.world.cameras.getCamera("ui"));
      const u = tall ? sw / 390 : 1;
      const r = tall ? Math.min(sw * 0.29, sh * 0.16) : Math.min(sw * 0.2, sh * 0.33);
      const cx = sw / 2;
      const cy = sh * (tall ? 0.4 : 0.42);
      const d = r * 0.62;
      const x0 = cx - d - r;
      const w = 2 * (d + r);
      const y0 = cy - r;
      const dim = b.world.add.rectangle(0, 0, sw, sh, HEX.ink, 0.94).setOrigin(0, 0);
      const art = b.world.add.graphics();
      art.fillGradientStyle(HEX.sky, HEX.sky, HEX.skyPale, HEX.skyPale, 1).fillRect(x0, y0, w, r * 1.3);
      const cloud = (x: number, y: number, k: number) => {
        const puffs: [number, number, number][] = [
          [0, 0, 0.16],
          [0.17, -0.06, 0.2],
          [0.36, 0, 0.15],
        ];
        art.fillStyle(HEX.ink, 1);
        for (const [px, py, pr] of puffs) art.fillCircle(x + px * r * k, y + py * r * k, pr * r * k + 4 * u);
        art.fillStyle(HEX.white, 1);
        for (const [px, py, pr] of puffs) art.fillCircle(x + px * r * k, y + py * r * k, pr * r * k);
      };
      cloud(x0 + w * 0.1, y0 + r * 0.5, 1);
      cloud(x0 + w * 0.42, y0 + r * 0.3, 0.6);
      const sea = cy + r * 0.5;
      const hx = cx + d * 0.7;
      art.fillStyle(HEX.ink, 1).fillEllipse(hx, sea, r * 2.6 + 10 * u, r * 0.9 + 10 * u);
      art.fillStyle(HEX.leaf, 1).fillEllipse(hx, sea, r * 2.6, r * 0.9);
      art.fillStyle(HEX.lime, 1).fillEllipse(hx - r * 0.5, sea - r * 0.3, r * 0.5, r * 0.08);
      const lx = cx + d * 0.85;
      const base = sea - r * 0.3;
      const top = base - r * 0.52;
      const bw = r * 0.16;
      const tw = r * 0.1;
      const lw = 5 * u;
      const tower = [
        { x: lx - bw, y: base },
        { x: lx + bw, y: base },
        { x: lx + tw, y: top },
        { x: lx - tw, y: top },
      ];
      art.fillStyle(HEX.white, 1).fillPoints(tower, true);
      for (const k of [0.25, 0.6]) {
        const ya = base - (base - top) * k;
        const yb = ya - r * 0.09;
        const wa = bw - (bw - tw) * k;
        const wb = bw - (bw - tw) * (k + r * 0.09 / (base - top));
        art.fillStyle(HEX.tomato, 1).fillPoints([{ x: lx - wa, y: ya }, { x: lx + wa, y: ya }, { x: lx + wb, y: yb }, { x: lx - wb, y: yb }], true);
      }
      art.lineStyle(lw, HEX.ink, 1).strokePoints(tower, true);
      art.fillStyle(HEX.ink, 1).fillRoundedRect(lx - tw * 1.5, top - lw, tw * 3, lw * 2.2, lw);
      const ry = top - r * 0.17;
      art.fillStyle(HEX.ink, 1).fillRect(lx - tw * 0.95, ry - lw * 0.5, tw * 1.9, r * 0.17 + lw);
      const roof = [
        { x: lx - tw * 1.3, y: ry },
        { x: lx + tw * 1.3, y: ry },
        { x: lx, y: ry - r * 0.15 },
      ];
      art.fillStyle(HEX.tomato, 1).fillPoints(roof, true);
      art.lineStyle(lw, HEX.ink, 1).strokePoints(roof, true);
      art.fillStyle(HEX.skyDeep, 1).fillRect(x0, sea, w, y0 + 2 * r - sea);
      art.lineStyle(lw, HEX.ink, 1).lineBetween(x0, sea, x0 + w, sea);
      art.lineStyle(4 * u, HEX.white, 0.55);
      for (let i = 0; i < 7; i += 1) {
        const wx = x0 + w * (0.08 + i * 0.14);
        const wy = sea + r * (0.16 + (i % 3) * 0.13);
        art.beginPath().arc(wx, wy, r * 0.07, Math.PI * 1.15, Math.PI * 1.85).strokePath();
      }
      const lampG = b.world.add.graphics();
      const inner = b.world.add.container(0, 0, [art, lampG]);
      const mask = b.world.make.graphics({}, false);
      mask.fillStyle(0xffffff, 1).fillCircle(cx - d, cy, r).fillCircle(cx + d, cy, r);
      mask.setScrollFactor(0);
      inner.setMask(mask.createGeometryMask());
      const rim = b.world.add.graphics();
      const a = Math.acos(d / r);
      for (const [ox, from, to] of [
        [cx - d, a, Math.PI * 2 - a],
        [cx + d, Math.PI + a, Math.PI * 3 - a],
      ]) {
        rim.lineStyle(r * 0.14, HEX.ink, 0.35).beginPath().arc(ox, cy, r * 0.93, from, to).strokePath();
        rim.lineStyle(7 * u, HEX.ink, 1).beginPath().arc(ox, cy, r, from, to).strokePath();
      }
      const root = b.world.add.container(0, 0, [dim, inner, rim]).setDepth(8500);
      pinUi(root);
      if (!b.reduced) {
        root.setAlpha(0);
        b.world.tweens.add({ targets: root, alpha: 1, duration: 260 });
      }
      view = { root, mask, lamp: lampG, at: b.world.time.now, lit: false, x: lx, y: ry + r * 0.085, r };
    };
    b.onUpdate((t) => {
      const v = view;
      if (!v) return;
      const on = beacon(t - v.at + 6300);
      const g = v.lamp;
      g.clear();
      g.fillStyle(on ? HEX.sunPale : HEX.inkSoft, 1).fillRect(v.x - v.r * 0.085, v.y - v.r * 0.075, v.r * 0.17, v.r * 0.15);
      if (on) {
        g.fillStyle(HEX.sun, 0.22).fillTriangle(v.x, v.y, v.x - v.r * 1.6, v.y - v.r * 0.3, v.x - v.r * 1.6, v.y + v.r * 0.2);
        g.fillStyle(HEX.sun, 0.22).fillTriangle(v.x, v.y, v.x + v.r * 1.6, v.y - v.r * 0.3, v.x + v.r * 1.6, v.y + v.r * 0.2);
        g.fillStyle(HEX.sunPale, 0.35).fillCircle(v.x, v.y, v.r * 0.32);
        g.fillStyle(HEX.white, 1).fillCircle(v.x, v.y, v.r * 0.07);
      }
      if (on && !v.lit) b.fx.sfx("blipSoft", 0.3, 1.7);
      v.lit = on;
    });
    b.act("telescopeOn", async () => {
      b.fx.sfx("pick", 0.6, 0.8);
      await b.fx.wait(220);
      b.fx.sfx("tick", 0.6, 0.6);
      openView();
      await b.fx.wait(b.reduced ? 100 : 500);
    });
    b.act("telescopeOff", async () => {
      closeView();
      await b.fx.wait(b.reduced ? 10 : 240);
    });
    const sea = b.world.add.tileSprite(0, 160, 3000, 480, "sea-tile").setOrigin(0, 0).setDepth(0.1);
    const clouds = [
      ["cloud-a", 300, 52],
      ["cloud-b", 1100, 96],
      ["cloud-a", 1900, 70],
      ["cloud-b", 2650, 40],
    ].map(([k, x, y]) => b.world.add.image(x as number, y as number, k as string).setDepth(0.03));
    const boat = b.world.add.image(600, 186, "sailboat").setOrigin(0.5, 1).setDepth(0.12).setScale(0.8);
    const buoys = [
      [560, 330],
      [1820, 430],
      [2860, 300],
    ].map(([x, y]) => b.world.add.image(x, y, "buoy").setOrigin(0.5, 1).setDepth(0.2));
    b.onUpdate((t, dt) => {
      if (b.reduced) return;
      for (const c of clouds) c.setX(c.x > 3200 ? -200 : c.x + dt * 7);
      const still = Boolean(b.vars.seaPaused || b.vars.seaFrozen);
      if (still) return;
      boat.setX(boat.x > 3100 ? -100 : boat.x + dt * 5).setY(186 + Math.sin(t / 900) * 2).setAngle(Math.sin(t / 1100) * 3);
      buoys.forEach((bu, i) => bu.setY([330, 430, 300][i] + Math.sin(t / 700 + i * 2) * 3).setAngle(Math.sin(t / 800 + i) * 6));
    });
    b.tiles("sand", 0, 600, 3000, 900, 0.15);
    const shore = b.g(0.3);
    const notch = b.g(0.32);
    b.vars.notch = notch;
    const tideAt = (t: number) => (b.vars.seaPaused || b.vars.seaFrozen ? 0.7 : (Math.sin((t / 7000) * Math.PI * 2) + 1) / 2);
    const waterline = (x: number, t: number) => {
      const paused = Boolean(b.vars.seaPaused || b.vars.seaFrozen);
      return 600 + tideAt(t) * 40 + Math.sin(x / 140 + (paused ? 0 : t / 900)) * 8;
    };
    const drawShore = (t: number) => {
      const paused = Boolean(b.vars.seaPaused || b.vars.seaFrozen);
      const p = tideAt(t);
      shore.clear();
      shore.fillStyle(0xe3bd7c, 1);
      shore.beginPath();
      shore.moveTo(0, 600);
      for (let x = 0; x <= 3000; x += 60) shore.lineTo(x, 610 + p * 46 + 6 + Math.sin(x / 140 + t / 900) * 8);
      shore.lineTo(3000, 600);
      shore.closePath();
      shore.fillPath();
      shore.fillStyle(0x7fd6f5, 1);
      shore.beginPath();
      shore.moveTo(0, 590);
      for (let x = 0; x <= 3000; x += 60) shore.lineTo(x, 600 + p * 40 + Math.sin(x / 140 + (paused ? 0 : t / 900)) * 8);
      shore.lineTo(3000, 590);
      shore.closePath();
      shore.fillPath();
      shore.lineStyle(10, 0xffffff, 0.95);
      shore.beginPath();
      for (let x = 0; x <= 3000; x += 40) {
        const y = 600 + p * 40 + Math.sin(x / 140 + (paused ? 0 : t / 900)) * 8;
        if (x === 0) shore.moveTo(x, y);
        else shore.lineTo(x, y);
      }
      shore.strokePath();
      if (!paused) sea.setTilePosition(t / 40, 8 + Math.sin(t / 1500) * 8);
    };
    b.onUpdate((t) => drawShore(t));
    const notchEdge = spline([
      [1030, 634],
      [1072, 588],
      [1124, 522],
      [1192, 472],
      [1262, 452],
      [1334, 468],
      [1398, 516],
      [1442, 584],
      [1476, 634],
    ]);
    const notchPoly = new Phaser.Geom.Polygon([...notchEdge, new Phaser.Math.Vector2(1476, 664), new Phaser.Math.Vector2(1030, 664)]);
    const paintNotch = (on: boolean) => {
      notch.clear();
      if (!on) return;
      notch.fillStyle(0xd9ad66, 1);
      notch.fillPoints(notchPoly.points, true);
      notch.fillStyle(0xc99a55, 0.45);
      notch.fillPoints(
        notchEdge.map((p) => new Phaser.Math.Vector2(1253 + (p.x - 1253) * 0.82, 664 + (p.y - 664) * 0.78)),
        true,
      );
      notch.fillStyle(0xc0904c, 0.7);
      for (const [x, y, r] of [
        [1150, 560, 6],
        [1210, 512, 5],
        [1312, 506, 6],
        [1368, 560, 5],
        [1190, 610, 4],
        [1330, 604, 5],
      ] as [number, number, number][])
        notch.fillCircle(x, y, r);
      notch.lineStyle(12, 0xffffff, 0.9);
      notch.strokePoints(notchEdge, false);
      notch.fillStyle(0xffffff, 0.75);
      for (let i = 4; i < notchEdge.length - 4; i += 9) notch.fillCircle(notchEdge[i].x, notchEdge[i].y + 14, 4);
    };
    b.vars.paintNotch = paintNotch;
    const pausedNow = Boolean(s.flags.seaPaused && !s.flags.gotOrder);
    b.vars.seaPaused = pausedNow;
    paintNotch(pausedNow);
    const onPier = (x: number, y: number) => x > 2318 && x < 2482 && y > 230 && y < 790;
    const inNotch = (x: number, y: number) => Boolean(b.vars.seaPaused) && Phaser.Geom.Polygon.Contains(notchPoly, x, y - 18);
    const dryFrom = (x: number) => waterline(x, b.world.time.now) + 30;
    b.blocker((x, y) => {
      if (y >= dryFrom(x)) return false;
      if (onPier(x, y) || inNotch(x, y)) return false;
      return true;
    });
    let washAt = 0;
    b.onUpdate((t) => {
      const h = b.hero();
      if (!h || onPier(h.x, h.y) || inNotch(h.x, h.y)) return;
      const limit = dryFrom(h.x);
      if (h.y >= limit) return;
      if (b.pushHero(h.x, limit + 1) && t > washAt) {
        washAt = t + 2500;
        b.fx.sfx("ripple", 0.5, 0.8);
        splashAt(b, h.x, limit - 10, 0.8);
      }
    });
    b.surface((x, y) => {
      if (onPier(x, y)) return { kind: "wood" };
      return { kind: "sand", gone: (fx, fy) => fy < waterline(fx, b.world.time.now) + 14 };
    });
    b.prop("pier", 2400, 770, { origin: [0.5, 1], depth: 0.35 });
    b.prop("telescope", 2402, 268, { origin: [0.5, 1], circle: 18, shadow: 60, react: "wobble" });
    b.prop("bottle", 1250, 540, { origin: [0.5, 1], depth: 541, show: (st) => Boolean(st.flags.seaPaused && !st.flags.gotOrder) });
    const waveSign = b.prop("wave-sign", 1050, 720, { origin: [0.5, 1], circle: 18, react: "wobble" });
    const splashSign = (volume = 0.5) => {
      b.fx.sfx("wave", volume, 1.2);
      if (!b.vars.seaPaused) splashAt(b, 1050, 650, 1.1);
      if (!b.reduced) b.world.tweens.add({ targets: waveSign, angle: 5, duration: 120, yoyo: true, repeat: 1, onComplete: () => waveSign.setAngle(0) });
    };
    b.act("waveSplash", async () => {
      splashSign();
      await b.fx.wait(500);
    });
    b.prop("kiosk", 1960, 930, { origin: [0.5, 1], rect: [-262, -170, 524, 170], shadow: 560, occlude: [0.96, 0.32, 0.46] });
    const polaroid = b.world.add.container(2152, 736).setDepth(930.6).setAngle(7).setVisible(false);
    const polaroidG = b.world.add.graphics();
    polaroidG.fillStyle(HEX.white, 1).fillRect(-24, -28, 48, 56);
    polaroidG.lineStyle(3, HEX.ink, 1).strokeRect(-24, -28, 48, 56);
    polaroidG.fillStyle(HEX.skyPale, 1).fillRect(-19, -23, 38, 34);
    polaroidG.fillStyle(HEX.sky, 1).fillRect(-19, -6, 38, 17);
    polaroidG.lineStyle(3, HEX.white, 1).beginPath();
    for (let k = 0; k <= 8; k += 1) polaroidG.lineTo(-19 + k * 4.75, -8 + Math.sin(k * 0.9) * 3 - (k > 3 && k < 7 ? 5 : 0));
    polaroidG.strokePath();
    polaroidG.lineStyle(2, HEX.ink, 0.6).strokeRect(-19, -23, 38, 34);
    polaroidG.fillStyle(HEX.sunPale, 0.85).fillRect(-10, -33, 20, 9);
    polaroid.add(polaroidG);
    b.onUpdate((t) => {
      polaroid.setVisible(Boolean(b.s.flags.photoDone));
      if (!b.reduced) polaroid.setAngle(7 + Math.sin(t / 650) * 2.5);
    });
    const radio = b.prop("radio", 2100, 742, { origin: [0.5, 1], depth: 931, scale: 0.9 });
    const station = b.radio(2100, 900);
    b.act("radioOff", () => {
      station.power(false);
      b.fx.sfx("tick", 0.8, 0.7);
    });
    b.act("radioOn", async () => {
      station.power(true);
      station.tune(900);
      b.fx.sfx("bars", 0.35, 1.4);
      for (let i = 0; i < 6; i += 1) {
        if (!b.reduced) radio.setAngle(i % 2 ? 4 : -4);
        if (i === 2) b.fx.icon("ui-music", 2130, 680);
        await b.fx.wait(110);
      }
      radio.setAngle(0);
    });
    b.act("freeze:radio", () => {
      radio.setAngle(-6);
      station.freeze();
    });
    b.act("thaw:radio", () => {
      radio.setAngle(0);
      station.thaw();
    });
    const backSign = b.world.add.container(1862, 668).setDepth(931.5);
    const signFrame = b.world.add.graphics();
    signFrame.lineStyle(3, HEX.ink, 1).lineBetween(-34, -14, 0, -30).lineBetween(34, -14, 0, -30);
    signFrame.fillStyle(HEX.ink, 1).fillCircle(0, -31, 5).fillRoundedRect(-56, -16, 112, 52, 9);
    signFrame.fillStyle(HEX.paper, 1).fillRoundedRect(-52, -12, 104, 44, 6);
    const signLines = b.text.scenery.kioskSign.map((line, i) => b.world.add.text(0, -1 + i * 20, line, { fontFamily: b.fonts.display, fontSize: "15px", color: i ? CSS.ink : CSS.tomato, padding: { x: 2, y: 2 } }).setOrigin(0.5));
    backSign.add([signFrame, ...signLines]);
    let signTurning = false;
    b.onUpdate((t) => {
      if (!signTurning) backSign.setAngle(b.reduced ? 0 : Math.sin(t / 1300) * 3);
    });
    const turnSign = () =>
      new Promise<void>((r) => {
        if (b.reduced) return r();
        signTurning = true;
        backSign.setAngle(0);
        b.world.tweens.addCounter({
          from: 0,
          to: Math.PI * 4,
          duration: 1100,
          ease: "Cubic.easeOut",
          onUpdate: (tw) => {
            const c = Math.cos(tw.getValue() ?? 0);
            backSign.setScale(c, 1);
            for (const line of signLines) line.setVisible(c > 0);
          },
          onComplete: () => {
            backSign.setScale(1);
            for (const line of signLines) line.setVisible(true);
            signTurning = false;
            r();
          },
        });
      });
    b.act("kioskBell", async () => {
      b.fx.sfx("bell", 0.6, 1.4);
      b.fx.word(b.text.scenery.kioskBell, 1960, 640, CSS.sunPale);
      await b.fx.wait(300);
      await turnSign();
    });
    b.prop("poster-surf", 1752, 800, { origin: [0.5, 0.5], scale: 0.42, depth: 931 });
    const boards = [
      b.prop("surf-a", 2600, 940, { origin: [0.5, 1], angle: -6, react: "wobble", reactR: 60 }),
      b.prop("surf-b", 2670, 950, { origin: [0.5, 1], angle: 4, react: "wobble", reactR: 60 }),
      b.prop("surf-c", 2740, 940, { origin: [0.5, 1], angle: -3, react: "wobble", reactR: 60 }),
    ];
    b.act("surfWobble", async () => {
      b.fx.sfx("kick", 0.6, 0.7);
      boards.forEach((bd, i) => {
        if (b.reduced) return;
        const a = bd.angle;
        b.world.tweens.add({ targets: bd, angle: a + (i === 1 ? 24 : -18), duration: 160, delay: i * 90, yoyo: true, ease: "Quad.easeOut" });
      });
      await b.fx.wait(600);
      b.fx.sfx("kick", 0.4, 1.2);
    });
    b.block(2550, 905, 240, 45);
    b.prop("umbrella-b", 1330, 990, { origin: [0.5, 1], circle: 18, anim: "sway", amp: 1, shadow: 70, react: "rustle", reactR: 90, occlude: [0.98, 0.55, 0.45] });
    b.prop("deckchair", 1420, 1040, { origin: [0.5, 1], rect: [-70, -40, 140, 40] });
    const marisa = b.npc("marisa", 1420, 1021, { scale: 0.85, depth: 1041, noShadow: true, frames: { normal: "sit-normal", look: "sit-look", talk: "sit-talk", happy: "sit-happy", surprised: "sit-talk", sad: "sit-normal" } });
    b.prop("chips", 1530, 1052, { origin: [0.5, 1], depth: 1052, scale: 0.8 });
    b.greet("marisa", () => {
      const f = b.s.flags;
      if (f.ended) return b.text.scenery.marisaGreetEnded;
      if (f.gotOrder) return b.text.scenery.marisaGreetOrder;
      if (f.seaPaused) return b.text.scenery.marisaGreetPaused;
      return b.text.scenery.marisaGreet;
    }, 260);
    const guard = async (t: number) => {
      marisa?.playSeq(["happy", "talk", "happy", "normal"], 180, t);
      b.fx.sfx("gull", 0.7);
      b.bark("marisa", b.text.scenery.marisaChips, null);
      if (marisa && !b.reduced) b.world.tweens.add({ targets: marisa.sprite, y: marisa.y - 26, duration: 140, yoyo: true, repeat: 1, ease: "Quad.easeOut" });
    };
    b.near(1530, 1090, 120, {
      cooldown: 6000,
      enter: (t) => {
        if (!b.hero()?.busy) void guard(t);
      },
    });
    b.act("marisaGuard", () => guard(b.world.time.now));
    const clique = b.npc("clique", 880, 830, { scale: 0.82 });
    b.circleBlock(880, 824, 34);
    b.greet("clique", () => (b.s.flags.photoDone ? b.text.scenery.cliqueGreetDone : b.text.scenery.cliqueGreet), 280);
    const flashAt = (x: number, y: number) => {
      const fl = b.glow(x, y, 160, 160, 0xffffff, 0.95, 5900);
      b.world.tweens.add({ targets: fl, alpha: 0, scale: 1.6, duration: b.reduced ? 10 : 380, onComplete: () => fl.destroy() });
    };
    const swell = { on: false, p: 0, fade: 1, broke: false, ph: 0, next: 0, posed: false };
    const swellTop = 220;
    const swellG = b.g(0.13);
    const cliqueLate = () => {
      if (!clique || clique.busy) return;
      if (b.s.flags.photoDone || swell.posed) {
        clique.setMood("happy", 1400, b.world.time.now);
        return;
      }
      clique.playSeq(["shoot", "shoot", "shoot", "sad", "sad", "sad", "normal"], 260, b.world.time.now);
      b.world.time.delayedCall(560, () => flashAt(clique.x + 40, clique.topY + 50));
    };
    const breakSwell = () => {
      const now = b.world.time.now;
      const h = b.hero();
      splashSign(h ? 0.5 * Phaser.Math.Clamp(1 - (h.y - 640) / 1100, 0.35, 1) : 0.4);
      const view = b.world.cameras.main.worldView;
      for (let x = Math.max(80, view.x + 80); x < Math.min(2920, view.right - 40); x += 260) splashAt(b, x + Math.random() * 60, waterline(x, now) + 6, 0.9);
      if (h && h.y < waterline(h.x, now) + 70) {
        splashAt(b, h.x, h.y - 4, 0.8);
        b.fx.sfx("ripple", 0.5, 1);
      }
      b.world.time.delayedCall(b.reduced ? 0 : 120, cliqueLate);
    };
    const startSwell = (p: number) => {
      Object.assign(swell, { on: true, p, fade: 1, broke: false, ph: b.world.time.now / 500 });
    };
    b.onUpdate((t, dt) => {
      const still = Boolean(b.vars.seaPaused || b.vars.seaFrozen);
      if (!swell.next) swell.next = t + 9000 + Math.random() * 5000;
      if (!swell.on) {
        const view = b.world.cameras.main.worldView;
        if (still || t < swell.next || b.hero()?.busy || view.y > 560 || view.bottom < 640) return;
        swell.next = t + 30000 + Math.random() * 15000;
        if (b.reduced) breakSwell();
        else startSwell(0);
        return;
      }
      if (b.vars.seaPaused && swell.p > 0.55 && !swell.broke) swell.on = false;
      if (still) return;
      swell.ph += dt * 2;
      if (!swell.broke) {
        swell.p = b.reduced ? 1 : Math.min(1, swell.p + dt / 2.4);
        if (swell.p >= 1) {
          swell.broke = true;
          breakSwell();
        }
        return;
      }
      swell.fade -= dt / 0.45;
      if (swell.fade <= 0) {
        swell.on = false;
        swell.next = Math.max(swell.next, t + 30000 + Math.random() * 15000);
      }
    });
    b.onUpdate((t) => {
      swellG.clear();
      if (!swell.on) return;
      const e = swell.p * swell.p;
      const y0 = swellTop + (600 + tideAt(t) * 40 - 6 - swellTop) * e;
      const view = b.world.cameras.main.worldView;
      const pts: [number, number][] = [];
      for (let x = Math.max(-40, Math.floor((view.x - 60) / 30) * 30); x <= Math.min(3040, view.right + 60); x += 30) pts.push([x, y0 + Math.sin(x / 160 + swell.ph) * 10 + Math.sin(x / 47) * 3]);
      if (pts.length > 1) crest(swellG, pts, 8 + 18 * e, Math.max(0, swell.fade));
    });
    b.act("cliqueTry", async () => {
      if (!clique) return;
      clique.playSeq(["shoot", "shoot", "shoot", "sad", "sad"], 260, b.world.time.now);
      await b.fx.wait(560);
      flashAt(clique.x + 40, clique.topY + 50);
      b.fx.sfx("pause", 0.4, 1.6);
      b.fx.gull(clique.x - 200, clique.y - 200, 0);
      await b.fx.wait(800);
    });
    b.act("cliquePhoto", async () => {
      if (!clique) return;
      swell.posed = true;
      if (!swell.on || swell.broke) startSwell(0.75);
      b.vars.seaFrozen = true;
      b.fx.sfx("pause", 1);
      const vhs = b.vars.seaPaused ? b.fx.wait(2200) : b.fx.vhs("pause", 2200);
      await b.fx.wait(500);
      clique.playSeq(["shoot", "shoot", "shoot", "happy"], 220, b.world.time.now);
      await b.fx.wait(500);
      flashAt(clique.x + 40, clique.topY + 50);
      b.fx.flash();
      b.fx.sfx("pick", 0.9);
      await vhs;
      b.vars.seaFrozen = false;
      b.fx.sfx("play", 0.8);
      const card = b.world.add.container(clique.x + 120, clique.topY - 60).setDepth(5900);
      const frame = b.world.add.rectangle(0, 0, 150, 170, HEX.white).setStrokeStyle(6, HEX.ink);
      const pic = b.world.add.tileSprite(0, -14, 126, 110, "sea-tile");
      const snapshot = b.world.add.graphics();
      crest(
        snapshot,
        Array.from({ length: 22 }, (_, i) => [-63 + i * 6, -24 + Math.sin(i * 0.7) * 3] as [number, number]),
        6,
        1,
      );
      const txt = b.world.add.text(0, 62, "4:04", { fontFamily: b.fonts.display, fontSize: "24px", color: CSS.ink }).setOrigin(0.5);
      card.add([frame, pic, snapshot, txt]);
      card.setAngle(-8);
      if (!b.reduced) {
        card.setScale(0.2);
        b.world.tweens.add({ targets: card, scale: 1, angle: 6, duration: 360, ease: "Back.easeOut" });
      }
      await b.fx.wait(1600);
      b.world.tweens.add({ targets: card, alpha: 0, y: card.y - 60, duration: b.reduced ? 10 : 400, onComplete: () => card.destroy() });
    });
    b.prop("rock-a", 520, 790, { origin: [0.5, 1], rect: [-100, -60, 200, 60] });
    b.prop("rock-b", 700, 730, { origin: [0.5, 1], rect: [-66, -40, 132, 40] });
    b.prop("rock-a", 2820, 1330, { origin: [0.5, 1], flip: true, rect: [-100, -60, 200, 60] });
    b.prop("shell-big", 650, 860, { origin: [0.5, 1], rect: [-62, -34, 124, 34] });
    b.prop("shells", 900, 1320, { origin: [0.5, 1], depth: "floor" });
    b.spot({ id: "shells", x: 900, y: 1350, r: 90, verb: b.text.verbs.listen, script: "shells" });
    b.prop("shells", 2050, 1260, { origin: [0.5, 1], depth: "floor" });
    b.prop("sandcastle", 1100, 1280, { origin: [0.5, 1], rect: [-90, -50, 180, 50] });
    b.prop("bucket", 1244, 1432, { origin: [0.5, 1], circle: 18, react: "wobble" });
    b.prop("beach-towel", 1580, 1372, { origin: [0.5, 0.5], depth: "floor" });
    b.kickable("beachball", 2080, 1390, (x, y) => y < dryFrom(x));
    b.act("crabPop", async () => {
      const c = b.world.add.image(1100, 1270, "crab-a").setOrigin(0.5, 1).setDepth(1281).setScale(0.2);
      b.fx.sfx("blipSoft", 0.7, 1.4);
      if (b.reduced) c.setScale(1).setY(1330);
      else {
        b.world.tweens.add({ targets: c, scale: 1, y: 1330, duration: 300, ease: "Back.easeOut" });
        b.world.tweens.addCounter({ from: 0, to: 12, duration: 1200, onUpdate: (tw) => c.setTexture(Math.floor(tw.getValue() ?? 0) % 2 ? "crab-a" : "crab-b") });
      }
      await b.fx.wait(1300);
      b.fx.sfx("door", 0.4, 1.6);
      b.world.tweens.add({ targets: c, scale: 0.2, y: 1270, duration: b.reduced ? 10 : 260, onComplete: () => c.destroy() });
    });
    for (const [x, y, k, flip] of [
      [260, 1000, "palm", false],
      [2770, 1140, "palm-b", true],
      [384, 1462, "palm-b", true],
      [2600, 1490, "palm", true],
    ] as [number, number, string, boolean][]) {
      b.prop(k, x, y, { origin: [0.5, 1], flip, anim: "sway", amp: 2, circle: 30, shadow: 120, react: "rustle", reactR: 80 });
    }
    b.prop("umbrella-a", 700, 1200, { origin: [0.5, 1], circle: 18, anim: "sway", amp: 1, shadow: 70, react: "rustle", reactR: 90, occlude: [0.98, 0.55, 0.45] });
    b.prop("lounge-a", 790, 1250, { origin: [0.5, 1], rect: [-92, -54, 184, 54], react: "bounce" });
    for (let i = 0; i < 2; i += 1) {
      const y = 1150 + i * 120;
      b.critter({ frames: ["crab-a", "crab-b"], x: 900 + i * 900, y, bounds: [700 + i * 700, y - 30, 1500 + i * 700, y + 30], mode: "walk", react: "flee", r: 230, scale: 1, speed: 60, sound: ["blipSoft", 0.25, 2.4], away: [6000, 9000] });
    }
    for (let i = 0; i < 3; i += 1) {
      b.critter({ frames: ["gull-sit", "gull-peck"], flyFrames: ["gull-a", "gull-b"], rest: "gull-sit", x: 2350 + i * 50, y: 420 + i * 120, bounds: [2340, 330, 2460, 720], mode: "walk", react: "fly", r: 220, scale: 0.5, speed: 25, sound: ["gull", 0.45, 1 + i * 0.1], away: [7000, 11000], faceLeft: false });
    }
    const siri = b.resident({
      frames: ["siri-a", "siri-b"],
      x: 1720,
      y: 1430,
      scale: 0.62,
      block: 40,
      name: b.text.scenery.siri,
      lines: b.text.scenery.siriLines,
      sound: ["blipSoft", 0.5, 1.7],
      r: 280,
      shadow: false,
      fidget: {
        every: [14000, 24000],
        frames: ["siri-a", "siri-b", "siri-a", "siri-b", "siri-a", "siri-b", "siri-a", "siri-b", "siri-a", "siri-b"],
        step: 150,
        run: () => {
          if (b.reduced) return;
          const dir = Math.random() < 0.5 ? -1 : 1;
          b.world.tweens.add({ targets: siri, x: 1720 + dir * 54, duration: 700, ease: "Sine.easeInOut", yoyo: true, hold: 120 });
        },
      },
    });
    followShadow(b, siri, 0.62);
    const walk = { y: 1270, from: 1300, to: 2480 };
    const lento = b.npc("lento", 2400, walk.y, { scale: 0.8, show: (st) => Boolean(st.flags.whistleReturned && !st.flags.ended), frames: s.flags.gotKey ? { normal: "walk-a-nokey", look: "walk-b-nokey", talk: "talk-nokey", happy: "happy-nokey", surprised: "happy-nokey" } : undefined });
    if (lento) {
      b.vars.lento = lento;
      let lx = 2400;
      let ld = -1;
      b.blocker((x, y) => Math.hypot(x - lento.x, (y - lento.y) * 1.4) < 56);
      b.onUpdate((t, dt) => {
        if (b.vars.lentoTalking || !lento.idle) return;
        const h = b.hero();
        if (h && Math.hypot(h.x - lento.x, h.y - lento.y) < 140) return;
        lx += ld * 9 * dt;
        if (lx < walk.from) ld = 1;
        if (lx > walk.to) ld = -1;
        lento.moveTo(lx, walk.y);
        lento.sprite.setFlipX(ld > 0);
        lento.walkFrame(`${Math.floor(t / 700) % 2 ? "walk-a" : "walk-b"}${b.s.flags.gotKey ? "-nokey" : ""}`, t);
      });
      b.spot({ id: "lento", x: 2400, y: walk.y + 50, r: 170, verb: b.text.verbs.talk, script: "lento", show: (st) => Boolean(st.flags.whistleReturned && !st.flags.ended), at: () => [lento.x, lento.y + 50], aside: 130 });
    }
    b.spot({ id: "marisa", x: 1420, y: 1090, r: 170, verb: b.text.verbs.talk, script: "marisa", aside: 110 });
    b.spot({ id: "shore", x: 1250, y: 680, r: 190, verb: (st) => (st.items.includes("remote") && !st.flags.gotOrder && !st.flags.seaPaused ? b.text.verbs.pauseSea : b.text.verbs.examine), script: "shore", show: (st) => !(st.flags.seaPaused && !st.flags.gotOrder) });
    b.spot({ id: "bottle", x: 1250, y: 560, r: 130, verb: b.text.verbs.take, script: "bottle", show: (st) => Boolean(st.flags.seaPaused && !st.flags.gotOrder), hint: "item" });
    b.spot({ id: "shell", x: 650, y: 900, r: 110, verb: b.text.verbs.examine, script: "shellToken", hint: "secret" });
    b.spot({ id: "kiosk", x: 1980, y: 990, r: 170, verb: b.text.verbs.examine, script: "kiosk" });
    b.spot({ id: "poster", x: 1752, y: 990, r: 110, verb: b.text.verbs.examine, script: "poster:surf", hint: "item" });
    b.spot({ id: "waveSign", x: 1050, y: 760, r: 110, verb: b.text.verbs.read, script: "waveSign" });
    b.spot({ id: "sandcastle", x: 1100, y: 1320, r: 130, verb: b.text.verbs.examine, script: "sandcastle", aside: 145 });
    b.spot({ id: "pierEnd", x: 2400, y: 330, r: 160, verb: b.text.verbs.look, script: "pierEnd", hit: () => island.getBounds() });
    b.spot({ id: "surf", x: 2670, y: 1000, r: 130, verb: b.text.verbs.examine, script: "surf" });
    b.spot({ id: "clique", x: 880, y: 890, r: 160, verb: b.text.verbs.talk, script: "clique", aside: 110 });
    b.spot({ id: "chips", x: 1530, y: 1100, r: 100, verb: b.text.verbs.examine, script: "chips" });
    b.greet("lento", b.text.scenery.lentoBeachGreet, 260);
    b.exit(0, 1130, 30, 180, "pool", "east");
    b.frame([0, 0, 3000, 680], [0, 640, 3000, 260]);
    b.frame([1674, 475, 572, 455], [1500, 900, 900, 380]);
    b.arrow(70, 1220, 180);
    b.spawn("west", 140, 1220, "s", 1);
    b.ambient([["gull", 0.5]], 3800, 7600);
    b.bed({ sound: "surf", vol: 1, every: [1000, 1600], near: 120, far: 900, floor: 0.35, dist: (_x, y) => Math.max(0, y - 640), when: () => !(b.vars.seaPaused || b.vars.seaFrozen) });
  },

  forest(b) {
    const s = b.s;
    b.size(2800, 1700, 600, 1675);
    b.tiles("forest-floor", 0, 0, 2800, 1700, 0);
    const shade = b.g(0.15);
    shade.fillStyle(0x1f4030, 0.55);
    shade.fillRect(0, 0, 2800, 520);
    const ground = b.g(0.2);
    const trail = band(ground, [[2800, 1150], [2400, 1180], [2000, 1090], [1650, 1020], [1300, 1040], [1050, 1010], [820, 880], [600, 690]], 150, 0xb8895a, HEX.ink, 0xd4a774);
    const water = b.g(0.25);
    const stream = band(water, [[600, 640], [900, 860], [1120, 1010], [1250, 1250], [1220, 1500], [1300, 1720]], 110, 0x3fa9dc, HEX.ink, 0x8fe3ff);
    const foam = b.g(0.26);
    b.onUpdate((t) => {
      if (b.vars.streamPaused) return;
      foam.clear();
      foam.lineStyle(4, 0xffffff, 0.7);
      for (let i = 0; i < stream.length - 4; i += 6) {
        const k = ((t / 30 + i * 7) % 60) / 60;
        const a = stream[i];
        const c = stream[i + 3];
        foam.lineBetween(a.x + (c.x - a.x) * k - 10, a.y + (c.y - a.y) * k, a.x + (c.x - a.x) * k + 10, a.y + (c.y - a.y) * k);
      }
    });
    const bed = trail.filter((p) => p.x <= 1790);
    const track = bed.map((p, i) => {
      const a = bed[Math.max(0, i - 1)];
      const c = bed[Math.min(bed.length - 1, i + 1)];
      const len = Math.hypot(c.x - a.x, c.y - a.y) || 1;
      return new Phaser.Math.Vector2(p.x + ((c.y - a.y) / len) * 24, p.y - ((c.x - a.x) / len) * 24);
    });
    const along = [0];
    for (let i = 1; i < track.length; i += 1) along.push(along[i - 1] + Phaser.Math.Distance.BetweenPoints(track[i - 1], track[i]));
    const span = along[along.length - 1];
    const overgrown = [0.22, 0.52, 0.79].map((f) => [f * span, f * span + 60] as [number, number]);
    const buried = (d: number) => overgrown.some(([a, c]) => d > a && d < c);
    const fadeOf = (d: number) => Math.max(0, Math.min(1, d / 60, (span - d) / 160 + 0.25));
    const trackAt = (d: number) => {
      let i = 1;
      while (i < track.length - 1 && along[i] < d) i += 1;
      const a = track[i - 1];
      const c = track[i];
      const k = (d - along[i - 1]) / (along[i] - along[i - 1] || 1);
      const len = Math.hypot(c.x - a.x, c.y - a.y) || 1;
      return { x: a.x + (c.x - a.x) * k, y: a.y + (c.y - a.y) * k, nx: -(c.y - a.y) / len, ny: ((c.x - a.x) / len) * 0.8 };
    };
    const rails = b.g(0.22);
    for (let d = 14; d < span - 10; d += 30) {
      if (buried(d)) continue;
      const { x, y, nx, ny } = trackAt(d);
      const a = fadeOf(d);
      rails.lineStyle(18, HEX.ink, 0.9 * a).lineBetween(x - nx * 36, y - ny * 36, x + nx * 36, y + ny * 36);
      rails.lineStyle(11, HEX.woodDeep, a).lineBetween(x - nx * 33, y - ny * 33, x + nx * 33, y + ny * 33);
    }
    for (const side of [-1, 1])
      for (const [w, c] of [
        [13, HEX.ink],
        [6, 0xc9d4e4],
      ] as [number, number][])
        for (let d = 0; d < span - 6; d += 6) {
          if (buried(d) || buried(d + 6)) continue;
          const p = trackAt(d);
          const q = trackAt(d + 6);
          rails.lineStyle(w, c, fadeOf(d)).lineBetween(p.x + p.nx * 21 * side, p.y + p.ny * 21 * side, q.x + q.nx * 21 * side, q.y + q.ny * 21 * side);
        }
    const weeds = b.g(0.23);
    for (const [a, c] of overgrown)
      for (const d of [a + 6, (a + c) / 2, c - 6]) {
        const { x, y } = trackAt(d);
        for (let k = 0; k < 6; k += 1) {
          const bx = x - 30 + k * 12 + Math.sin(d + k) * 4;
          const lean = (k - 2.5) * 4;
          const tall = 16 + ((k * 7 + Math.round(d)) % 3) * 6;
          weeds.lineStyle(6, HEX.ink, 1).lineBetween(bx, y + 10, bx + lean, y + 10 - tall);
          weeds.lineStyle(3, HEX.leaf, 1).lineBetween(bx, y + 10, bx + lean, y + 10 - tall);
        }
      }
    const onBridge = (x: number, y: number) => x > 850 && x < 1330 && y > 985 && y < 1070;
    const wet = (x: number, y: number) => polyDistance(stream, x, y).d < 52;
    b.blocker((x, y) => !onBridge(x, y) && polyDistance(stream, x, y).d < 74);
    b.surface((x, y) => {
      if (onBridge(x, y)) return { kind: "wood" };
      const w = polyDistance(stream, x, y);
      if (w.d < 112) return { kind: "grass", splash: Math.random() < 0.6 ? [w.x + (x - w.x) * 0.25, w.y + (y - w.y) * 0.25] : undefined };
      if (polyDistance(track, x, y).d < 34) return { kind: "wood" };
      if (polyDistance(trail, x, y).d < 70) return { kind: "dirt", color: 0xc9a173 };
      return null;
    });
    for (const [fx, fy] of [
      [820, 760],
      [1330, 1300],
      [1150, 1600],
    ] as [number, number][])
      b.critter({ frames: ["frog-a", "frog-b"], x: fx, y: fy, bounds: [fx - 130, fy - 80, fx + 130, fy + 80], mode: "hop", react: "hop", r: 210, scale: 0.42, sound: ["croak", 0.8, 1], water: wet, away: [5000, 9000] });
    b.critter({ frames: ["butterfly-a", "butterfly-b"], x: 2300, y: 1250, bounds: [1900, 1150, 2650, 1500], mode: "flutter", react: "fly", r: 170, scale: 0.5, depth: 4800, speed: 60, sound: ["flutter", 0.4, 1.1], away: [5000, 9000] });
    b.prop("boardwalk", 1090, 1090, { origin: [0.5, 1], depth: 0.4 });
    b.prop("cliff", 560, 620, { origin: [0.5, 1], depth: 300 });
    b.block(290, 300, 540, 288);
    b.prop("fall-pool", 560, 640, { origin: [0.5, 0.5], scale: 0.62, depth: 0.45 });
    b.blocker((x, y) => ((x - 560) / 196) ** 2 + ((y - 640) / 62) ** 2 < 1);
    const fall = b.world.add.tileSprite(470, 118, 180, 462, "waterfall-tile").setOrigin(0, 0).setDepth(301);
    const fallScan = b.world.add.tileSprite(470, 118, 180, 462, "scanlines").setOrigin(0, 0).setDepth(302).setAlpha(0);
    b.vars.fall = fall;
    b.vars.fallScan = fallScan;
    if (s.flags.fallPaused) {
      fall.setAlpha(0.3);
      fallScan.setAlpha(0.6);
    } else fall.setAlpha(0.94);
    b.onUpdate((t) => {
      if (!b.s.flags.fallPaused) fall.setTilePosition(0, -t / 2.2);
    });
    const mist: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < 6; i += 1) mist.push(b.glow(500 + i * 26, 600, 90, 60, 0xffffff, 0.3, 303));
    b.onUpdate((t) => {
      if (b.s.flags.fallPaused) return;
      mist.forEach((m, i) => m.setPosition(490 + i * 26 + Math.sin(t / 400 + i) * 14, 590 - ((t / 8 + i * 30) % 80)).setAlpha(0.3 - ((t / 8 + i * 30) % 80) / 300));
    });
    const buzzScan = b.world.add.tileSprite(470, 118, 180, 462, "scanlines").setOrigin(0, 0).setDepth(302).setAlpha(0);
    let buzzAt = -Infinity;
    let nextBuzz = 0;
    b.onUpdate((t) => {
      const since = t - buzzAt;
      buzzScan.setAlpha(b.s.flags.fallPaused || since > 420 ? 0 : b.reduced ? 0.3 : Math.floor(since / 80) % 2 ? 0 : 0.55);
      if (b.s.flags.fallPaused || !b.s.items.includes("order")) return;
      if (!nextBuzz) nextBuzz = t + 3000;
      if (t < nextBuzz) return;
      nextBuzz = t + 9000 + Math.random() * 4000;
      const h = b.hero();
      if (!h || h.busy) return;
      buzzAt = t;
      b.fx.sfx("bars", 0.06 + 0.3 * Math.max(0, 1 - Math.hypot(h.x - 560, h.y - 640) / 2200), 0.8);
    });
    let thoughtAt = -Infinity;
    b.onUpdate((t) => {
      const f = b.s.flags;
      const reg = b.world.registry;
      if (!f.gotOrder) {
        reg.remove("orderForestAt");
        return;
      }
      if (f.fallPaused || f.psiuRiddle) return;
      if (!reg.has("orderForestAt")) reg.set("orderForestAt", t);
      const h = b.hero();
      if (!h || h.busy || h.speed < 60 || polyDistance(stream, h.x, h.y).d > 170) return;
      if (t - (reg.get("orderForestAt") as number) < 60000 || t - thoughtAt < 90000) return;
      thoughtAt = t;
      b.think(b.text.lines.fall.thought, 560);
    });
    const trees: [string, number, number, boolean, number][] = [
      ["tree-a", 232, 760, false, 1],
      ["tree-b", 1000, 610, true, 0.9],
      ["tree-d", 1380, 560, false, 1.04],
      ["tree-a", 1820, 610, true, 0.88],
      ["tree-d", 2260, 620, false, 0.94],
      ["tree-c", 2600, 604, true, 1.06],
      ["tree-a", 300, 1340, true, 1.04],
      ["tree-d", 720, 1650, false, 0.98],
      ["tree-c", 1740, 1600, true, 0.92],
      ["tree-b", 2720, 1700, true, 1.08],
    ];
    for (const [k, x, y, flip, scale] of trees) {
      const tr = b.prop(k, x, y, { origin: [0.5, 1], flip, scale, rect: [-44, -26, 88, 26], anim: "sway", amp: 0.8, react: "rustle", reactR: 110 });
      if (y <= 760) tr.setTint(0xc6d0e2);
    }
    let leafAt = 1500;
    b.onUpdate((t) => {
      if (b.reduced || t < leafAt) return;
      leafAt = t + 1600 + Math.random() * 2200;
      const [tx, ty] = trees[Math.floor(Math.random() * trees.length)].slice(1) as [number, number];
      const leaf = b.world.add.image(tx + (Math.random() - 0.5) * 300, ty - 380 + Math.random() * 120, "leaf").setDepth(4650).setAngle(Math.random() * 180);
      b.world.tweens.add({ targets: leaf, y: leaf.y + 260, x: leaf.x + (Math.random() - 0.5) * 140, angle: leaf.angle + 220, alpha: { from: 1, to: 0 }, duration: 3200, ease: "Sine.easeIn", onComplete: () => leaf.destroy() });
    });
    const treehouse = b.prop("treehouse", 2480, 980, { origin: [0.5, 1], occlude: [0.98, 0.12, 0.4] });
    for (const [x, y, w, h, a, seed] of [
      [2392, 752, 50, 40, -7, 1],
      [2568, 750, 44, 46, 6, 2],
    ] as [number, number, number, number, number, number][]) {
      const map = b.world.add.graphics().setPosition(x, y).setAngle(a).setDepth(980.6);
      map.fillStyle(HEX.ink, 1).fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4);
      map.fillStyle(HEX.cream, 1).fillRect(-w / 2, -h / 2, w, h);
      map.lineStyle(2, HEX.woodDeep, 0.9);
      for (let k = 0; k < 6; k += 1) {
        const px = -w / 2 + 6 + k * ((w - 12) / 5);
        const py = Math.sin(k * 1.3 + seed) * (h / 4);
        map.lineBetween(px, py, px + 3, py + 1);
      }
      map.lineStyle(3, HEX.tomato, 1).lineBetween(w / 2 - 14, -h / 2 + 7, w / 2 - 6, -h / 2 + 15).lineBetween(w / 2 - 6, -h / 2 + 7, w / 2 - 14, -h / 2 + 15);
      map.fillStyle(HEX.ink, 1).fillCircle(0, -h / 2 + 2, 4.5);
      map.fillStyle(seed === 1 ? HEX.sun : HEX.sky, 1).fillCircle(0, -h / 2 + 2, 3);
    }
    const treeTv = b.world.add.rectangle(2480, 767, 44, 44, 0x9df0dc, 0).setDepth(980.5);
    b.act("treeTv", async () => {
      b.fx.sfx("bars", 0.2, 1.3);
      for (let i = 0; i < 8; i += 1) {
        treeTv.setFillStyle(i % 2 ? 0xffffff : 0x9df0dc, b.reduced ? 0.6 : 0.85);
        await b.fx.wait(90);
      }
      treeTv.setFillStyle(0x9df0dc, 0);
    });
    b.block(2390, 950, 50, 30);
    b.block(2530, 950, 50, 30);
    b.prop("ruin-arch", 1650, 1062, { origin: [0.5, 1] });
    const car = { x: 1916, y: 1122 };
    const ghostCar = b.prop("ghost-car", car.x, car.y, { origin: [0.5, 0.86], scale: 0.78, angle: -17, rect: [-80, -30, 160, 30], react: "jingle" });
    b.prop("fern", car.x - 70, car.y + 14, { origin: [0.5, 1], scale: 0.55, depth: car.y + 20 });
    b.prop("fern", car.x + 74, car.y + 10, { origin: [0.5, 1], scale: 0.45, flip: true, depth: car.y + 16 });
    const ghost = b.world.add.image(car.x - 6, car.y - 40, "ghost").setDepth(car.y - 1).setAlpha(0);
    let ghostAt = 7000;
    const peek = () => {
      b.world.tweens.killTweensOf(ghost);
      ghost.setPosition(car.x - 6, car.y - 40).setAlpha(0.9);
      b.world.tweens.add({ targets: ghost, y: car.y - 140, duration: 700, yoyo: true, hold: 900, ease: "Sine.easeOut", onComplete: () => ghost.setAlpha(0) });
      if (!b.reduced) b.world.tweens.add({ targets: ghostCar, angle: { from: -19, to: -15 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => ghostCar.setAngle(-17) });
    };
    b.onUpdate((t) => {
      if (b.reduced || t < ghostAt) return;
      ghostAt = t + 11000 + Math.random() * 8000;
      peek();
    });
    b.act("ghostPeek", async () => {
      b.fx.sfx("bars", 0.2, 0.6);
      if (!b.reduced) peek();
      ghostAt = b.world.time.now + 9000;
      await b.fx.wait(700);
    });
    b.spot({ id: "ghostCar", x: car.x, y: car.y + 50, r: 110, verb: b.text.verbs.examine, script: "ghostCar", hit: () => ghostCar.getBounds() });
    b.block(1474, 1036, 34, 26);
    b.block(1794, 1036, 34, 26);
    b.prop("placard", 1500, 1160, { origin: [0.5, 1], circle: 16 });
    b.prop("statue-404", 2050, 840, { origin: [0.5, 1], rect: [-100, -44, 200, 44], occlude: [0.96, 0.3, 0.42] });
    const flower = b.g(846);
    flower.lineStyle(5, HEX.ink, 1).lineBetween(1996, 846, 2024, 832);
    flower.lineStyle(2.5, 0x2f7d4a, 1).lineBetween(1996, 846, 2024, 832);
    flower.fillStyle(0x55a865, 1).fillEllipse(2008, 836, 12, 6);
    for (let k = 0; k < 5; k += 1) {
      const a = (k / 5) * Math.PI * 2;
      flower.fillStyle(HEX.ink, 1).fillCircle(2028 + Math.cos(a) * 6, 830 + Math.sin(a) * 6, 6.5);
    }
    for (let k = 0; k < 5; k += 1) {
      const a = (k / 5) * Math.PI * 2;
      flower.fillStyle(HEX.bubblegum, 1).fillCircle(2028 + Math.cos(a) * 6, 830 + Math.sin(a) * 6, 4.5);
    }
    flower.fillStyle(HEX.sun, 1).fillCircle(2028, 830, 3.5);
    b.act("flowerShine", async () => {
      b.fx.sfx("blipSoft", 0.5, 1.6);
      if (b.reduced) return;
      const sp = b.world.add.image(2030, 826, "twinkle").setDepth(5800).setScale(0.3);
      b.world.tweens.add({ targets: sp, scale: 1, angle: 90, alpha: { from: 1, to: 0 }, duration: 700, onComplete: () => sp.destroy() });
      await b.fx.wait(400);
    });
    b.prop("placard", 2190, 920, { origin: [0.5, 1], circle: 16 });
    const dish = b.prop("dish", 1250, 780, { origin: [0.5, 1], rect: [-70, -30, 140, 30] });
    const tip = b.glow(1250, 486, 46, 46, HEX.tomato, 0.5, 781);
    const waves = b.g(782);
    const signalOff = Boolean(s.flags.ended && s.ending === "off");
    b.onUpdate((t) => {
      tip.setAlpha(signalOff ? 0 : b.reduced ? 0.5 : Math.sin(t / 260) > 0.2 ? 0.85 : 0.2);
      waves.clear();
      if (b.reduced || signalOff) return;
      const k = (t % 4200) / 1400;
      for (let i = 0; i < 3; i += 1) {
        const v = k - i * 0.35;
        if (v < 0 || v > 1) continue;
        const r = 30 + v * 110;
        waves.lineStyle(5, HEX.screen, (1 - v) * 0.7);
        waves.beginPath();
        waves.arc(1250, 520, r, Phaser.Math.DegToRad(-150), Phaser.Math.DegToRad(-30));
        waves.strokePath();
      }
    });
    b.act("dishWobble", async () => {
      b.fx.sfx("bars", 0.4, 1.3);
      if (!b.reduced) b.world.tweens.add({ targets: dish, angle: { from: -5, to: 5 }, duration: 110, yoyo: true, repeat: 4, onComplete: () => dish.setAngle(0) });
      for (let i = 0; i < 6; i += 1) {
        const sp = b.world.add.image(1250 + (Math.random() - 0.5) * 120, 640 + Math.random() * 60, "spark").setDepth(5700).setTint(HEX.screen);
        b.world.tweens.add({ targets: sp, y: sp.y - 60, alpha: 0, duration: b.reduced ? 10 : 600, delay: i * 60, onComplete: () => sp.destroy() });
      }
      await b.fx.wait(700);
    });
    const deck = b.g(0.43);
    const ring = (rx: number, ry: number, from: number, to: number, cy = 1432) =>
      Array.from({ length: 33 }, (_, i) => {
        const a = from + ((to - from) * i) / 32;
        return { x: 1460 + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
      });
    const gapA = 0.25;
    const gapB = 0.95;
    deck.fillStyle(HEX.ink, 0.22).fillPoints([{ x: 1460, y: 1444 }, ...ring(158, 54, gapB, gapA + Math.PI * 2, 1444)], true);
    deck.fillStyle(HEX.ink, 1).fillPoints([{ x: 1460, y: 1432 }, ...ring(156, 52, gapB, gapA + Math.PI * 2)], true);
    deck.fillStyle(HEX.wood, 1).fillPoints([{ x: 1460, y: 1432 }, ...ring(151, 48, gapB + 0.02, gapA + Math.PI * 2 - 0.02)], true);
    deck.lineStyle(3, HEX.woodDeep, 0.8);
    for (let k = 0; k < 12; k += 1) {
      const a = gapB + 0.2 + k * 0.42;
      if (a > gapA + Math.PI * 2 - 0.1) break;
      deck.lineBetween(1460 + Math.cos(a) * 30, 1432 + Math.sin(a) * 10, 1460 + Math.cos(a) * 148, 1432 + Math.sin(a) * 47);
    }
    const rim = ring(151, 48, gapB + 0.02, gapA + Math.PI * 2 - 0.02);
    for (let k = 0; k < rim.length - 1; k += 1) {
      deck.lineStyle(9, k % 4 < 2 ? HEX.tomato : HEX.paper, 1).lineBetween(rim[k].x, rim[k].y, rim[k + 1].x, rim[k + 1].y);
    }
    rim.forEach((p, k) => {
      if (k % 4 !== 1) return;
      deck.fillStyle(HEX.ink, 1).fillCircle(p.x, p.y - 2, 5);
      deck.fillStyle(k % 12 === 5 ? HEX.inkSoft : HEX.sunPale, 1).fillCircle(p.x, p.y - 2, 3.2);
    });
    deck.lineStyle(3, HEX.ink, 0.7).lineBetween(1520, 1404, 1556, 1420).lineBetween(1556, 1420, 1570, 1415);
    const plank = b.world.add.graphics().setPosition(1648, 1470).setAngle(24).setDepth(0.44);
    plank.fillStyle(HEX.ink, 1).fillRoundedRect(-44, -9, 88, 18, 4);
    plank.fillStyle(HEX.wood, 1).fillRoundedRect(-40, -6, 80, 12, 3);
    plank.fillStyle(HEX.tomato, 1).fillRect(26, -6, 14, 12);
    const horse = b.prop("carousel-horse", 1460, 1420, { origin: [0.5, 1], rect: [-50, -24, 100, 24] });
    b.act("horseRide", async () => {
      b.fx.sfx("bell", 0.35, 1.8);
      b.fx.icon("ui-music", 1500, 1160);
      if (b.reduced) return;
      await new Promise<void>((r) => b.world.tweens.add({ targets: horse, y: 1406, duration: 260, yoyo: true, repeat: 2, ease: "Sine.easeInOut", onComplete: () => r() }));
      horse.setY(1420);
    });
    b.spot({ id: "horse", x: 1460, y: 1460, r: 110, verb: b.text.verbs.examine, script: "horse" });
    const booth = b.prop("ticket-booth", 2270, 1380, { origin: [0.5, 1], rect: [-140, -84, 280, 84], shadow: 300, occlude: [0.96, 0.3, 0.44] });
    const boothLight = b.glow(2270, 1018, 240, 90, HEX.sunPale, 0.3, 1382);
    b.onUpdate((t) => boothLight.setAlpha(b.reduced ? 0.3 : Math.floor(t / 500) % 4 === 0 ? 0.05 : 0.32));
    b.act("ticketPrint", async () => {
      b.fx.sfx("tick", 0.6, 1.2);
      const tk = b.world.add.image(2270, 1250, "ticket").setDepth(1383).setScale(0.3);
      if (b.reduced) tk.setScale(1).setY(1180);
      else await new Promise<void>((r) => b.world.tweens.add({ targets: tk, scale: 1, y: 1180, angle: -8, duration: 380, ease: "Back.easeOut", onComplete: () => r() }));
      b.fx.sfx("pick", 0.6);
      await b.fx.wait(900);
      b.world.tweens.add({ targets: tk, alpha: 0, y: 1140, duration: b.reduced ? 10 : 300, onComplete: () => tk.destroy() });
    });
    const posterGhost = b.prop("poster-ghost", 2270, 1184, { origin: [0.5, 0.5], scale: 0.5, depth: 1381 });
    b.prop("log", 2390, 1580, { origin: [0.5, 1], rect: [-110, -50, 220, 50] });
    b.prop("stump", 720, 1010, { origin: [0.5, 1], rect: [-66, -40, 132, 40] });
    b.npc("psiu", 720, 952, { scale: 0.8, depth: 1011, noShadow: true });
    b.prop("stump", 560, 1036, { origin: [0.5, 1], scale: 0.62, rect: [-40, -26, 80, 26] });
    b.seat({
      id: "stump",
      x: 548,
      y: 1040,
      lift: 32,
      stand: [548, 1104],
      rest: () => b.bark("psiu", b.s.flags.fallPaused ? b.text.scenery.psiuSeatQuiet : b.text.scenery.psiuSeat),
    });
    b.greet("psiu", b.text.scenery.psiuGreet, 240);
    const lap = { x: 300, y: 1340, rx: 150, ry: 46 };
    const cav = b.npc("cavuca", lap.x + Math.cos(1.2) * lap.rx, lap.y + Math.sin(1.2) * lap.ry, { scale: 0.78, notice: 220, show: (st) => !st.flags.ended });
    if (cav) walkLap(b, cav, lap, 1.2, b.text.scenery.cavucaGreet);
    const peeks: [number, number][] = [
      [160, 1480],
      [782, 1640],
      [1680, 1590],
      [2100, 1680],
      [1062, 600],
      [2560, 1000],
      [1960, 860],
    ];
    const onScreen = (x: number, y: number) => {
      const v = b.world.cameras.main.worldView;
      return x > v.x + 90 && x < v.right - 90 && y - 80 > v.y + 90 && y < v.bottom - 50;
    };
    const glint = (x: number, y: number) => {
      for (let i = 0; i < 5; i += 1) {
        const sp = b.world.add.image(x + (Math.random() - 0.5) * 70, y - 40 - Math.random() * 50, "spark").setDepth(5700).setTint(0xc9d4e4).setScale(0.6);
        b.world.tweens.add({ targets: sp, alpha: 0, scale: 1.1, angle: 90, duration: b.reduced ? 10 : 500, delay: i * 70, onComplete: () => sp.destroy() });
      }
    };
    const chi = b.npc("chiado", 356, 1330, { scale: 0.62, noShadow: true });
    let cstate: "hidden" | "peek" | "curious" = "hidden";
    let cnext = 2500;
    let cshown = 0;
    let still = 0;
    let hopAt = 0;
    const hide = (t: number, flee: boolean) => {
      if (!chi) return;
      cstate = "hidden";
      cnext = t + 4000 + Math.random() * 2500;
      if (flee) b.fx.sfx("blipSoft", 0.35, 2);
      if (b.reduced) chi.sprite.setAlpha(0);
      else b.world.tweens.add({ targets: chi.sprite, alpha: 0, x: chi.x + (flee ? 60 : 0), duration: 260 });
    };
    if (chi) {
      chi.sprite.setAlpha(0);
      b.onUpdate((t) => {
        if (b.vars.talking === "chiado") return;
        const h = b.hero();
        if (!h) return;
        if (cstate === "hidden") {
          if (t < cnext || h.busy) return;
          const opts = peeks.filter(([x, y]) => Math.hypot(x - h.x, y - h.y) > 420 && onScreen(x, y));
          if (!opts.length) {
            cnext = t + 1500;
            return;
          }
          const [px, py] = opts[Math.floor(Math.random() * opts.length)];
          chi.moveTo(px, py);
          chi.sprite.setDepth(py - 12);
          chi.setMood("look", 0, 0);
          cstate = "peek";
          cshown = t;
          still = 0;
          b.fx.sfx("bars", 0.22, 1.9);
          glint(px, py);
          if (b.reduced) chi.sprite.setAlpha(1);
          else b.world.tweens.add({ targets: chi.sprite, alpha: 1, duration: 400 });
          return;
        }
        const d = Math.hypot(chi.x - h.x, chi.y - h.y);
        if (cstate === "peek") {
          if (h.speed > 60 && d < 300) return hide(t, true);
          if (h.speed < 20 && onScreen(chi.x, chi.y)) {
            still = still || t;
            if (t - still > 1500) {
              cstate = "curious";
              chi.setMood("happy", 999999, t);
              b.fx.sfx("arcadeBeep", 0.3, 1.8);
            }
          } else still = 0;
          if (t - cshown > 14000) hide(t, false);
          return;
        }
        if (h.speed > 300 && d < 160) return hide(t, true);
        if (d > 140 && t > hopAt && h.speed < 20) {
          hopAt = t + 520;
          const k = Math.min(d > 500 ? 120 : 70, d - 120) / d;
          const nx = chi.x + (h.x - chi.x) * k;
          const ny = chi.y + (h.y - chi.y) * k;
          chi.sprite.setDepth(ny);
          if (b.reduced) chi.moveTo(nx, ny);
          else
            b.world.tweens.addCounter({
              from: 0,
              to: 1,
              duration: 260,
              onUpdate: (tw) => {
                const v = tw.getValue() ?? 0;
                chi.moveTo(chi.x + (nx - chi.x) * v, chi.y + (ny - chi.y) * v);
                chi.sprite.y = chi.y - Math.sin(v * Math.PI) * 24;
              },
            });
          b.fx.sfx("blipSoft", 0.2, 2.2);
        }
        if (d > 1300 || (!onScreen(chi.x, chi.y) && d > 600)) hide(t, false);
      });
      b.spot({ id: "chiado", x: 356, y: 1330, r: 200, verb: b.text.verbs.watch, script: "chiado", priority: true, show: () => cstate === "curious", at: () => [chi.x, chi.y + 30] });
      b.act("chiadoHello", async () => {
        b.fx.sfx("arcadeBeep", 0.5, 1.6);
        chi.playSeq(["happy", "surprised", "happy", "happy"], 200, b.world.time.now);
        if (!b.reduced) b.world.tweens.add({ targets: chi.sprite, y: chi.y - 30, duration: 160, yoyo: true, repeat: 1 });
        await b.fx.wait(700);
      });
      b.act("chiadoBye", async () => {
        b.fx.sfx("bars", 0.35, 1.8);
        for (let i = 0; i < 8; i += 1) {
          const sp = b.world.add.image(chi.x, chi.y - 40, "spark").setDepth(5700).setTint(0xc9d4e4);
          const a = (i / 8) * Math.PI * 2;
          b.world.tweens.add({ targets: sp, x: sp.x + Math.cos(a) * 90, y: sp.y + Math.sin(a) * 60, alpha: 0, duration: b.reduced ? 10 : 500, onComplete: () => sp.destroy() });
        }
        hide(b.world.time.now, false);
        await b.fx.wait(400);
      });
    }
    const testBars = () => {
      const g = b.g(0.27);
      const colors = [HEX.paper, HEX.sun, HEX.mint, HEX.lime, HEX.bubblegum, HEX.tomato, HEX.sky];
      const cell = 6;
      for (let x = 1100; x < 1330; x += cell)
        for (let y = 1090; y < 1250; y += cell) {
          if (polyDistance(stream, x + cell / 2, y + cell / 2).d > 44) continue;
          g.fillStyle(colors[Math.floor((x - 1100) / 30) % colors.length], 0.6);
          g.fillRect(x, y, cell, cell);
        }
      return g;
    };
    let stillBars: Phaser.GameObjects.Graphics | null = null;
    b.act("freeze:stream", () => {
      b.vars.streamPaused = true;
      stillBars = testBars();
    });
    b.act("thaw:stream", () => {
      b.vars.streamPaused = false;
      stillBars?.destroy();
      stillBars = null;
    });
    b.act("bridgeBars", async () => {
      const g = testBars().setAlpha(0);
      b.fx.sfx("bars", 0.35, 0.9);
      if (b.reduced) g.setAlpha(1);
      else b.world.tweens.add({ targets: g, alpha: 1, duration: 300, yoyo: true, hold: 900 });
      await b.fx.wait(1600);
      g.destroy();
    });
    const mush = b.prop("mushrooms", 420, 1190, { origin: [0.5, 1], rect: [-44, -16, 104, 16], shadow: 120, react: "bounce" });
    b.act("mushGlow", async () => {
      const gl = b.glow(430, 1150, 260, 200, 0xff8fc4, 0.7, 1191);
      b.fx.sfx("quest", 0.45, 1.25);
      const colors = [0xff8fc4, 0x8ff0d8, HEX.sunPale, 0x9fd4ff];
      for (let i = 0; i < 6; i += 1) {
        mush.setTint(colors[i % 4]);
        gl.setTint(colors[i % 4]);
        if (!b.reduced) b.world.tweens.add({ targets: mush, scaleY: { from: 0.86, to: 1 }, duration: 140 });
        await b.fx.wait(160);
      }
      mush.clearTint();
      b.world.tweens.add({ targets: gl, alpha: 0, duration: 300, onComplete: () => gl.destroy() });
    });
    b.prop("mushrooms", 1900, 1300, { origin: [0.5, 1], flip: true, rect: [-60, -16, 104, 16], shadow: 120, react: "bounce" });
    for (const [x, y] of [
      [600, 1420],
      [1900, 1240],
      [2560, 1640],
      [2130, 1660],
      [1540, 760],
      [180, 1100],
      [1390, 1180],
      [1060, 1350],
      [800, 1000],
    ] as [number, number][])
      b.prop("fern", x, y, { origin: [0.5, 1], anim: "sway", amp: 1.5, react: "rustle", reactR: 80 });
    for (const [x, y] of [
      [2470, 1290],
      [2010, 1230],
      [1560, 960],
      [960, 960],
      [740, 770],
    ] as [number, number][]) {
      b.prop("lantern-post", x, y, { origin: [0.5, 1], circle: 14, react: "wobble", reactR: 60 });
      const lg = b.glow(x + 50, y - 200, 200, 200, 0xffc46b, 0.4, y + 1);
      const pool = b.glow(x + 20, y + 6, 220, 70, 0xffc46b, 0.22, 1.4);
      let flick = 1;
      b.onUpdate((t) => {
        if (b.reduced) return;
        flick += (0.85 + Math.random() * 0.3 - flick) * 0.2;
        const a = (0.3 + Math.sin(t / 300 + x) * 0.05) * flick;
        lg.setAlpha(a);
        pool.setAlpha(a * 0.6);
      });
    }
    garland(b, [1150, 470], [1560, 450], 60, 4600);
    garland(b, [1940, 480], [2380, 490], 60, 4600);
    for (let i = 0; i < 16; i += 1) {
      const fx = 200 + Math.random() * 2400;
      const fy = 700 + Math.random() * 900;
      const ff = b.glow(fx, fy, 30, 30, 0xd8ff7a, 0.8, 4700);
      let ox = 0;
      let oy = 0;
      b.onUpdate((t, dt) => {
        const bx = fx + Math.sin(t / 1300 + i) * 40;
        const by = fy + Math.cos(t / 1700 + i * 2) * 30;
        const h = b.hero();
        if (h && !b.reduced) {
          const dx = bx + ox - h.x;
          const dy = by + oy - (h.y - 110);
          const d = Math.hypot(dx, dy);
          if (d < 170) {
            ox += (dx / (d || 1)) * 260 * dt;
            oy += (dy / (d || 1)) * 260 * dt;
          }
        }
        ox *= 1 - Math.min(1, dt * 0.4);
        oy *= 1 - Math.min(1, dt * 0.4);
        ff.setPosition(bx + ox, by + oy).setAlpha(b.reduced ? 0.6 : 0.3 + Math.max(0, Math.sin(t / 400 + i * 3)) * 0.6);
      });
    }
    b.spot({ id: "psiu", x: 720, y: 1060, r: 170, verb: b.text.verbs.talk, script: "psiu" });
    b.spot({ id: "mushrooms", x: 430, y: 1240, r: 100, verb: b.text.verbs.examine, script: "mushrooms", aside: 115 });
    b.spot({ id: "bridge", x: 1090, y: 1030, r: 100, verb: (st) => (pausable(st, "stream") ? b.text.verbs.pause : b.text.verbs.lookWater), script: "bridge" });
    b.spot({ id: "fall", x: 560, y: 650, r: 200, verb: (st) => (st.items.includes("remote") ? b.text.verbs.pauseFall : b.text.verbs.examine), script: "fall", show: (st) => !st.flags.fallPaused, hint: "item", hit: () => fall.getBounds() });
    b.spot({ id: "door", x: 560, y: 630, r: 160, verb: b.text.verbs.enter, script: "stationDoor", show: (st) => Boolean(st.flags.fallPaused), hit: () => fall.getBounds() });
    b.spot({ id: "booth", x: 2140, y: 1430, r: 100, verb: b.text.verbs.buyTicket, script: "booth", hit: () => booth.getBounds() });
    const doorGlow = b.glow(560, 450, 240, 320, HEX.screen, 0.1, 302.5);
    b.onUpdate((t) => {
      const open = Boolean(b.s.flags.fallPaused);
      const base = open ? 0.22 : 0.05;
      doorGlow.setAlpha(b.reduced ? base : base + Math.max(0, Math.sin(t / 700)) * (open ? 0.16 : 0.05));
    });
    b.act("fallFlicker", async () => {
      const scan = b.vars.fallScan as Phaser.GameObjects.TileSprite;
      b.fx.sfx("bars", 0.35, 0.8);
      for (let i = 0; i < 5; i += 1) {
        scan.setAlpha(i % 2 ? 0 : 0.55);
        await b.fx.wait(80);
      }
      scan.setAlpha(0);
    });
    b.spot({ id: "placardArch", x: 1500, y: 1195, r: 110, verb: b.text.verbs.read, script: "placardArch" });
    b.spot({ id: "placardStatue", x: 2190, y: 955, r: 110, verb: b.text.verbs.read, script: "placardStatue" });
    b.spot({ id: "dish", x: 1250, y: 820, r: 130, verb: b.text.verbs.read, script: "placardDish", hit: () => dish.getBounds() });
    b.spot({ id: "treehouse", x: 2480, y: 1010, r: 140, verb: b.text.verbs.examine, script: "treehouse", hit: () => treehouse.getBounds() });
    b.spot({ id: "poster", x: 2270, y: 1430, r: 120, verb: b.text.verbs.examine, script: "poster:ghost", hint: "item", hit: () => posterGhost.getBounds() });
    b.spot({ id: "log", x: 2390, y: 1620, r: 130, verb: b.text.verbs.examine, script: "logToken", hint: "secret" });
    b.exit(2756, 1000, 44, 300, "pool", "west");
    b.frame([270, 0, 580, 760], [180, 600, 900, 420]);
    b.frame([0, 0, 2800, 640], [900, 600, 1900, 300]);
    b.arrow(2730, 1150, 0);
    b.spawn("east", 2660, 1150, "s", -1);
    b.spawn("door", 560, 730, "f");
    b.ambient([["bird", 0.6]], 2600, 5200);
    b.bed({ sound: "waterfall", vol: 0.9, every: [900, 1300], near: 220, far: 1500, dist: (x, y) => Math.hypot(x - 560, y - 660), when: () => !b.s.flags.fallPaused });
    b.bed({ sound: "brook", vol: 1, every: [300, 600], near: 60, far: 160, dist: (x, y) => polyDistance(stream, x, y).d, when: () => !b.vars.streamPaused });
    b.bed({ sound: "cricket", vol: 0.55, every: [350, 900], near: 0, far: 1, dist: () => 0 });
  },

  station(b) {
    b.size(1920, 1080, 820, 1062);
    b.tiles("station-wall", 0, 0, 1920, 540, 0);
    b.tiles("station-floor", 0, 540, 1920, 540, 0.2);
    const w = b.g(0.5);
    w.fillStyle(HEX.ink, 1);
    w.fillRect(0, 530, 1920, 18);
    w.lineStyle(6, HEX.ink, 1);
    w.lineBetween(0, 548, 1920, 548);
    const stationWindow = b.prop("station-window", 220, 260, { origin: [0.5, 0.5], depth: "wall" });
    const monitorWall = b.prop("monitor-wall", 1000, 290, { origin: [0.5, 0.5], depth: "wall" });
    const calendarArt = b.prop("calendar", 1720, 300, { origin: [0.5, 0.5], depth: "wall" });
    b.prop("console", 1000, 770, { origin: [0.5, 1], rect: [-450, -170, 900, 170] });
    const mugArt = b.prop("mug", 1300, 548, { origin: [0.5, 1], depth: 771 });
    b.surface(() => ({ kind: "tile" }));
    const button = b.prop("big-button", 1660, 780, { origin: [0.5, 1], rect: [-110, -90, 220, 90] });
    const buttonGlow = b.glow(1660, 690, 300, 220, HEX.tomato, 0, 781);
    let buttonNear = false;
    b.near(1660, 860, 260, {
      enter: () => {
        buttonNear = true;
        b.fx.sfx("blip", 0.4, 0.7);
        if (!b.reduced) b.world.tweens.add({ targets: button, scaleY: { from: 0.94, to: 1 }, scaleX: { from: 1.04, to: 1 }, duration: 260, ease: "Back.easeOut" });
      },
      leave: () => {
        buttonNear = false;
      },
    });
    b.onUpdate((t) => buttonGlow.setAlpha(buttonNear ? (b.reduced ? 0.35 : 0.22 + Math.max(0, Math.sin(t / 220)) * 0.3) : Math.max(0, buttonGlow.alpha - 0.02)));
    const deck = b.prop("tape-deck", 330, 780, { origin: [0.5, 1], rect: [-150, -80, 300, 80], react: "jingle" });
    b.prop("chair", 1000, 920, { origin: [0.5, 1], circle: 40, react: "spin", reactR: 90 });
    const desk = b.g(770.4);
    const knobColors = [0xff7ad9, 0x5cf0ff, 0xffe39a, 0x7dffb2];
    const lampColors = [HEX.tomato, HEX.sun, HEX.mint, HEX.sky];
    b.onUpdate((t) => {
      desk.clear();
      for (let i = 0; i < 16; i += 1) {
        const x = 590 + i * 52;
        desk.fillStyle(i % 2 ? 0x2b2150 : 0x3a3157, 1).fillRoundedRect(x, 610, 30, 50, 4);
        desk.lineStyle(3.1, HEX.ink, 1).strokeRoundedRect(x, 610, 30, 50, 4);
        const k = b.reduced ? 0.5 : 0.5 + 0.45 * Math.sin(t / (1100 + i * 67) + i * 1.9);
        desk.fillStyle(knobColors[i % 4], 1).fillRoundedRect(x + 8, 614 + k * 32, 14, 10, 2);
        desk.lineStyle(1.55, HEX.ink, 1).strokeRoundedRect(x + 8, 614 + k * 32, 14, 10, 2);
      }
      if (b.reduced) return;
      const step = Math.floor(t / (b.vars.feedsLive ? 90 : 280)) % 12;
      for (const k of [step, (step + 6) % 12]) {
        const x = 620 + k * 70;
        desk.fillStyle(lampColors[k % 4], 0.3).fillCircle(x, 700, 22);
        desk.fillStyle(0xffffff, 0.5).fillCircle(x, 700, 13);
        desk.fillStyle(0xffffff, 0.9).fillCircle(x - 4, 696, 4);
      }
    });
    const reels = b.g(780.3);
    follow(b, reels, deck);
    let spin = 0;
    let spinFast = 0;
    b.onUpdate((t, dt) => {
      if (!b.reduced) spin += dt * (t < spinFast ? 9 : 1.4);
      reels.clear();
      for (const [cx, r] of [
        [-60, 24],
        [60, 17],
      ] as [number, number][]) {
        reels.fillStyle(0x5a3820, 1).fillCircle(cx, -115, r);
        reels.fillStyle(HEX.paper, 1).fillCircle(cx, -115, 11);
        reels.lineStyle(2.5, HEX.ink, 1).strokeCircle(cx, -115, 11);
        reels.lineStyle(3, HEX.ink, 1);
        for (let k = 0; k < 3; k += 1) {
          const a = spin + (k * Math.PI * 2) / 3;
          reels.lineBetween(cx + Math.cos(a) * 4, -115 + Math.sin(a) * 4, cx + Math.cos(a) * 10, -115 + Math.sin(a) * 10);
        }
      }
    });
    b.act("tapeRoll", async () => {
      spinFast = b.world.time.now + 1400;
      b.fx.sfx("bars", 0.2, 0.8);
      await b.fx.wait(700);
    });
    const steam = b.g(771.5);
    let puff = 0;
    b.onUpdate((t) => {
      steam.clear();
      const big = !b.reduced && t < puff;
      const n = big ? 4 : 2;
      for (let i = 0; i < n; i += 1) {
        const p = b.reduced ? 0.3 : (t / (big ? 700 : 1700) + i / n) % 1;
        const x0 = 1284 + (i % 2) * 16;
        const y0 = 472 - p * (big ? 60 : 34);
        steam.lineStyle(3, 0xc9d4e4, Math.min(1, p * 5) * (1 - p) * 0.9);
        steam.beginPath();
        for (let k = 0; k <= 6; k += 1) {
          const q = k / 6;
          const x = x0 + Math.sin(q * Math.PI * 1.5 + (b.reduced ? 0 : t / 400) + i) * 4;
          if (k === 0) steam.moveTo(x, y0);
          else steam.lineTo(x, y0 - q * 16);
        }
        steam.strokePath();
      }
    });
    b.act("mugPuff", async () => {
      puff = b.world.time.now + 1400;
      b.fx.sfx("blipSoft", 0.4, 0.7);
      await b.fx.wait(500);
    });
    const beacon = b.g(2.03);
    let blinkFast = 0;
    b.onUpdate((t) => {
      const on = b.s.ending !== "off" && (b.reduced || (t < blinkFast ? Math.floor(t / 120) % 2 === 0 : t % 1800 < 600));
      beacon.clear();
      if (!on) return;
      beacon.fillStyle(HEX.tomato, 0.35).fillCircle(220, 176, 18);
      beacon.fillStyle(HEX.tomato, 1).fillCircle(220, 176, 7);
      beacon.fillStyle(0xffffff, 0.8).fillCircle(218, 174, 2.5);
    });
    b.act("antennaBlink", async () => {
      blinkFast = b.world.time.now + 1500;
      b.fx.sfx("blip", 0.3, 1.6);
      await b.fx.wait(600);
    });
    b.act("calendarFlip", async () => {
      b.fx.sfx("tick", 0.6, 1.3);
      if (b.reduced) return;
      await new Promise<void>((r) =>
        b.world.tweens.add({
          targets: calendarArt,
          scaleY: 0.9,
          angle: 3,
          duration: 140,
          yoyo: true,
          repeat: 1,
          ease: "Sine.easeInOut",
          onComplete: () => {
            calendarArt.setAngle(0).setScale(1);
            r();
          },
        }),
      );
    });
    b.act("feedsBlink", async () => {
      b.fx.sfx("bars", 0.25, 1.5);
      const feeds = (b.vars.feeds as Phaser.GameObjects.Container[] | undefined) ?? [];
      feeds.forEach((f, i) => {
        const noise = f.getData("noise") as Phaser.GameObjects.TileSprite;
        b.world.time.delayedCall(b.reduced ? 0 : i * 90, () => {
          noise.setAlpha(0.85);
          b.world.tweens.add({ targets: noise, alpha: 0, duration: b.reduced ? 10 : 260 });
        });
      });
      await b.fx.wait(700);
    });
    b.act("buttonWobble", async () => {
      b.fx.sfx("blip", 0.5, 0.6);
      if (b.reduced) return;
      await new Promise<void>((r) => b.world.tweens.add({ targets: button, scaleY: 0.9, scaleX: 1.06, duration: 110, yoyo: true, repeat: 1, ease: "Quad.easeOut", onComplete: () => r() }));
      button.setScale(1);
    });
    let sixthOff = false;
    const cams = [650, 1000, 1350].map((cx) => {
      const bg = b.world.add.rectangle(0, 0, 292, 168, HEX.sun, 1);
      const deco = b.decoKey("deco-idle-f");
      const src = b.world.textures.get(deco).getSourceImage() as HTMLImageElement;
      const k = Math.min(138 / (src.height - 21), 250 / src.width);
      const face = b.world.add.image(0, 84, deco).setOrigin(0.5, 1 - 11 / src.height).setScale(k);
      const tag = b.world.add.text(-136, -78, b.text.world.here, { fontFamily: b.fonts.display, fontSize: "20px", color: CSS.ink });
      const offAir = Boolean(b.s.flags.ended) && b.s.ending === "off";
      const [dot, live] = liveTag(b.world, b.fonts.display, offAir ? b.text.world.offAir : b.text.world.live, 136, -78);
      if (offAir) dot.setTint(0x8f88a8);
      const scan = b.world.add.tileSprite(0, 0, 292, 168, "scanlines").setAlpha(0.35);
      const noise = b.world.add.tileSprite(0, 0, 292, 168, "static").setAlpha(0);
      const cont = b.world.add.container(cx, 403, [bg, face, tag, dot, live, scan, noise]).setDepth(2.55).setAlpha(0);
      return { cont, face, noise, cx, on: false, until: 0 };
    });
    b.onUpdate((t) => {
      const h = b.hero();
      const busy = Boolean(b.vars.feedsLive);
      for (const c of cams) {
        const want = !busy && Boolean(h) && Math.abs((h?.x ?? -9999) - c.cx) < 175;
        if (want && !c.on) {
          c.on = true;
          c.until = t + 260;
          b.fx.sfx("bars", 0.12, 1.9);
        }
        if (!want && c.on) c.on = false;
        const target = c.on ? 1 : 0;
        c.cont.setAlpha(c.cont.alpha + (target - c.cont.alpha) * 0.2);
        c.noise.setAlpha(t < c.until ? 0.85 : 0).setTilePosition(Math.random() * 200, Math.random() * 200);
        if (h && c.on) c.face.setFlipX(h.x < c.cx);
      }
      const sixth = (b.vars.feeds as Phaser.GameObjects.Container[] | undefined)?.find((f) => f.getData("id") === "deco");
      if (!sixth || busy) {
        sixthOff = false;
        return;
      }
      const off = cams.some((c) => c.on && c.cx !== 1350);
      const noise = sixth.getData("noise") as Phaser.GameObjects.TileSprite;
      if (off) noise.setAlpha(0.95).setTilePosition(Math.random() * 200, Math.random() * 200);
      else if (sixthOff) noise.setAlpha(0);
      sixthOff = off;
    });
    const wires = b.g(0.3);
    const wire = (points: [number, number][], color: number) => {
      const pts = spline(points, 14);
      for (const [w, c] of [
        [13, HEX.ink],
        [8, color],
      ] as [number, number][]) {
        wires.lineStyle(w, c, 1);
        wires.beginPath();
        wires.moveTo(pts[0].x, pts[0].y);
        for (const p of pts) wires.lineTo(p.x, p.y);
        wires.strokePath();
      }
    };
    wire([[436, 772], [470, 846], [528, 884], [586, 846], [600, 766]], HEX.tomato);
    wire([[452, 772], [494, 860], [552, 902], [610, 860], [622, 766]], HEX.sun);
    wire([[466, 772], [520, 874], [580, 918], [636, 870], [644, 766]], HEX.sky);
    wire([[1404, 766], [1440, 850], [1500, 884], [1556, 846], [1582, 776]], HEX.mint);
    wire([[1422, 766], [1466, 866], [1530, 902], [1590, 860], [1604, 776]], HEX.tomato);
    b.glow(1000, 300, 1200, 600, 0x5cf0ff, 0.12, 0.6);
    b.spot({ id: "console", x: 1000, y: 830, r: 220, verb: (st) => (st.items.includes("order") ? b.text.verbs.deliverOrder : b.text.verbs.examine), script: "console" });
    b.spot({ id: "button", x: 1660, y: 840, r: 140, verb: (st) => (st.items.includes("order") ? b.text.verbs.press : b.text.verbs.examine), script: "button", hit: () => button.getBounds() });
    b.spot({ id: "calendar", x: 1830, y: 860, r: 90, verb: b.text.verbs.examine, script: "calendar", hit: () => calendarArt.getBounds() });
    b.spot({ id: "monitors", x: 760, y: 840, r: 110, verb: b.text.verbs.lookScreens, script: "monitors", hit: () => monitorWall.getBounds() });
    b.spot({ id: "tape", x: 330, y: 840, r: 150, verb: b.text.verbs.examine, script: "tape" });
    b.spot({ id: "mug", x: 1320, y: 840, r: 100, verb: b.text.verbs.examine, script: "mug", hit: () => mugArt.getBounds() });
    b.spot({ id: "window", x: 220, y: 900, r: 90, verb: b.text.verbs.look, script: "stationWindow", hit: () => stationWindow.getBounds() });
    b.exit(840, 1040, 240, 40, "forest", "door");
    b.frame([450, 90, 1100, 420], [440, 740, 1120, 190], true);
    b.glow(960, 1080, 460, 140, 0xbff7ff, 0.35, 0.45);
    for (const [x, y, w, h] of [
      [1000, 770, 930, 44],
      [330, 780, 320, 30],
      [1660, 780, 240, 30],
      [1000, 920, 100, 20],
      [1560, 990, 180, 28],
      [170, 1012, 190, 24],
      [1730, 1012, 130, 22],
      [1850, 1030, 130, 22],
    ] as [number, number, number, number][])
      floorShadow(b, x, y, w, h);
    b.prop("tape-crate", 1560, 990, { origin: [0.5, 1], rect: [-78, -30, 156, 30], react: "jingle" });
    for (const [x, y, w] of [
      [1352, 552, 0.92],
      [1398, 556, 0.84],
    ] as [number, number, number][])
      b.prop("mug", x, y, { origin: [0.5, 1], depth: 770.9, scale: w, angle: x > 1380 ? 7 : -3 });
    const board = b.prop("corkboard", 170, 1012, { origin: [0.5, 1], rect: [-90, -26, 180, 26] });
    const sheet = b.world.add.container(160, 860).setDepth(1012.1).setAngle(-2);
    sheet.add(b.world.add.text(0, -53, b.text.scenery.boardHeader, { fontFamily: b.fonts.display, fontSize: "17px", color: CSS.paper }).setOrigin(0.5));
    const sheetG = b.world.add.graphics();
    sheet.add(sheetG);
    ["07:00", "12:00", "16:04", "20:00"].forEach((time, i) => {
      const y = -28 + i * 19;
      sheet.add(b.world.add.text(-58, y, time, { fontFamily: b.fonts.display, fontSize: "14px", color: CSS.ink }).setOrigin(0, 0.5));
      sheetG.lineStyle(2.5, HEX.inkSoft, 0.8).beginPath();
      for (let k = 0; k <= 8; k += 1) sheetG.lineTo(-6 + k * 7, y + Math.sin(k * 1.7 + i) * 2.5);
      sheetG.strokePath();
    });
    sheet.add(b.world.add.text(-58, 51, `04:04 ${b.text.world.offAir}`, { fontFamily: b.fonts.display, fontSize: "14px", color: CSS.tomato }).setOrigin(0, 0.5));
    const tapeColors = [HEX.tomato, HEX.sun, HEX.mint, HEX.sky, HEX.bubblegum, HEX.lime];
    const tapes: Phaser.GameObjects.Graphics[] = [];
    let ci = 0;
    for (const [x, y, n] of [
      [1724, 1012, 4],
      [1846, 1030, 3],
    ] as [number, number, number][]) {
      for (let i = 0; i < n; i += 1) {
        const g = b.world.add.graphics().setPosition(x + (i % 2 ? 5 : -4), y - i * 25).setAngle(i % 2 ? 3 : -2).setDepth(y + i * 0.01);
        g.fillStyle(HEX.plum800, 1).fillRoundedRect(-56, -25, 112, 25, 4);
        g.lineStyle(4, HEX.ink, 1).strokeRoundedRect(-56, -25, 112, 25, 4);
        g.fillStyle(HEX.paper, 1).fillRect(-44, -20, 70, 15);
        g.fillStyle(tapeColors[ci % tapeColors.length], 1).fillRect(-44, -20, 8, 15);
        g.lineStyle(2, HEX.ink, 0.75).beginPath();
        for (let k = 0; k <= 7; k += 1) g.lineTo(-32 + k * 7, -12 + Math.sin(k * 1.9 + ci) * 2);
        g.strokePath();
        g.fillStyle(HEX.ink, 1).fillRect(32, -17, 16, 9);
        tapes.push(g);
        ci += 1;
      }
    }
    b.block(1660, 976, 250, 54);
    b.act("tapesJingle", async () => {
      b.fx.sfx("tick", 0.5, 1.2);
      if (b.reduced) return;
      tapes.forEach((g, i) => b.world.tweens.add({ targets: g, x: g.x + (i % 2 ? 2 : -2), duration: 60, yoyo: true, repeat: 2, delay: i * 25 }));
      await b.fx.wait(300);
    });
    b.spot({ id: "board", x: 170, y: 1050, r: 110, verb: b.text.verbs.read, script: "stationBoard", hit: () => board.getBounds() });
    b.spot({ id: "tapes", x: 1786, y: 1052, r: 110, verb: b.text.verbs.examine, script: "stationTapes" });
    b.arrow(960, 1030, 90);
    b.spawn("door", 960, 990, "k");
    b.ambient(
      [
        ["hum", 0.6],
        ["arcadeBeep", 0.3],
      ],
      1600,
      3200,
    );
  },

  room404(b) {
    b.size(1920, 1080, 760, 1062);
    b.tiles("room-wall", 0, 0, 1920, 500, 0);
    b.tiles("room-floor", 0, 500, 1920, 580, 0.2);
    b.tiles("room-wainscot", 0, 356, 1920, 130, 0.1);
    b.tiles("room-frieze", 0, 0, 1920, 46, 0.1);
    const w = b.g(0.5);
    w.fillStyle(0x9c5f37, 1);
    w.fillRect(0, 484, 1920, 22);
    w.lineStyle(6, HEX.ink, 1);
    w.lineBetween(0, 506, 1920, 506);
    const sun = b.g(0.3);
    sun.fillStyle(0xfff6dc, 0.2);
    sun.fillPoints([new Phaser.Math.Vector2(262, 509), new Phaser.Math.Vector2(325, 509), new Phaser.Math.Vector2(284, 650), new Phaser.Math.Vector2(206, 650)], true);
    sun.fillPoints([new Phaser.Math.Vector2(335, 509), new Phaser.Math.Vector2(398, 509), new Phaser.Math.Vector2(372, 650), new Phaser.Math.Vector2(296, 650)], true);
    b.prop("lobby-window-b", 330, 470, { origin: [0.5, 1], depth: "wall" });
    const hooks = b.prop("room-hooks", 110, 196, { origin: [0.5, 0], depth: "wall" });
    b.prop("frame-night", 640, 236, { origin: [0.5, 0.5], depth: "wall", angle: -4 });
    b.prop("frame-cat", 1160, 240, { origin: [0.5, 0.5], depth: "wall", angle: 5 });
    const onAirGlow = b.glow(900, 200, 520, 260, 0xff5a4a, 0, 2.01);
    const onAir = b.prop("on-air", 900, 196, { origin: [0.5, 0.5], depth: 2.02 });
    const onAirWord = b.world.add.text(900, 200, b.text.scenery.onAir, { fontFamily: b.fonts.display, fontSize: "52px", color: "#a4506c" }).setOrigin(0.5).setDepth(2.03);
    b.prop("room-shelf", 1680, 330, { origin: [0.5, 1], depth: "wall" });
    b.prop("rug-room", 930, 972, { origin: [0.5, 0.5], depth: "floor", scale: 0.9, angle: -6 });
    const slippers = b.prop("slippers", 556, 906, { origin: [0.5, 0.5], depth: "floor" });
    b.onUpdate((t) => {
      if (b.reduced) return;
      hooks.setAngle(Math.sin(t / 1100) * 1.6);
      slippers.setAngle(Math.sin(t / 1700) * 1.5);
    });
    let globeAt = 2500;
    b.onUpdate((t) => {
      if (b.reduced || t < globeAt) return;
      globeAt = t + 2200 + Math.random() * 2000;
      const sp = b.world.add.image(1664 + Math.random() * 32, 230 + Math.random() * 24, "twinkle").setDepth(2.04).setScale(0.2);
      b.world.tweens.add({ targets: sp, scale: 0.55, angle: 90, alpha: { from: 1, to: 0 }, duration: 800, onComplete: () => sp.destroy() });
    });
    b.prop("plant-tall", 92, 772, { origin: [0.5, 1], scale: 0.62, rect: [-50, -24, 100, 24], react: "rustle" });
    const minibar = b.prop("minibar", 500, 774, { origin: [0.5, 1], rect: [-60, -24, 120, 24], react: "jingle" });
    b.act("minibarHum", async () => {
      if (b.reduced) return;
      await new Promise<void>((r) => b.world.tweens.add({ targets: minibar, scaleX: 1.04, scaleY: 0.97, duration: 90, yoyo: true, repeat: 2, onComplete: () => r() }));
      minibar.setScale(1);
    });
    b.prop("bed", 900, 840, { origin: [0.5, 1], rect: [-280, -330, 560, 330] });
    const stand = b.prop("nightstand", 1340, 800, { origin: [0.5, 1], rect: [-74, -50, 148, 50], react: "wobble" });
    const lamp = b.prop("lamp-bedside", 1298, 713, { origin: [0.5, 1], depth: 801 });
    const cart = b.prop("cartridge", 1364, 714, { origin: [0.5, 1], scale: 0.66, depth: 801.1, show: (st) => !st.items.includes("cartridge") });
    b.glow(1298, 626, 280, 230, 0xfff1c0, 0.3, 2.5);
    const onStand = [lamp, cart].map((img) => ({ img, x: img.x, y: img.y }));
    b.onUpdate(() => {
      const c = Math.cos(stand.rotation);
      const s = Math.sin(stand.rotation);
      for (const o of onStand) o.img.setPosition(stand.x + (o.x - stand.x) * c - (o.y - stand.y) * s, stand.y + (o.x - stand.x) * s + (o.y - stand.y) * c).setRotation(stand.rotation);
    });
    const fan = { x: 1262, y: 968 };
    b.prop("fan-stand", fan.x, fan.y, { origin: [0.5, 1], rect: [-46, -22, 92, 22] });
    const blades = b.world.add.image(0, 0, "fan-blades");
    const fanHead = b.world.add.container(fan.x, fan.y - 174, [b.world.add.image(0, 0, "fan-back"), blades, b.world.add.image(0, 0, "fan-cage")]).setDepth(fan.y + 0.5);
    let fanSpin = 1;
    if (!b.reduced) {
      b.world.tweens.add({ targets: fanHead, scaleX: 0.8, x: fan.x - 6, duration: 2600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      b.onUpdate((_t, dt) => blades.setAngle(blades.angle + dt * 600 * fanSpin));
    }
    const breeze = b.g(fan.y + 0.6);
    b.onUpdate((t) => {
      breeze.clear();
      if (b.reduced) return;
      for (let i = 0; i < 3; i += 1) {
        const p = (t / (1400 / fanSpin) + i / 3) % 1;
        const x0 = fan.x - 70 - p * 170;
        const y0 = fan.y - 206 + i * 26;
        breeze.lineStyle(3, HEX.white, (1 - p) * 0.7);
        breeze.beginPath();
        breeze.moveTo(x0, y0);
        breeze.lineTo(x0 - 26, y0 - 4);
        breeze.lineTo(x0 - 48, y0 + 2);
        breeze.strokePath();
      }
    });
    b.act("fanGust", async () => {
      b.fx.sfx("rustle", 0.5);
      fanSpin = 3.2;
      await b.fx.wait(1400);
      fanSpin = 1;
    });
    const tvAt = { x: 1650, y: 922 };
    b.prop("tv-room", tvAt.x, tvAt.y, { origin: [0.5, 1], rect: [-110, -70, 220, 70] });
    const tv = b.world.add.tileSprite(tvAt.x - 70, tvAt.y - 202, 112, 94, "static").setOrigin(0, 0).setDepth(tvAt.y + 1).setAlpha(0.9);
    b.onUpdate(() => tv.setTilePosition(Math.random() * 200, Math.random() * 200));
    const tvBars = b.g(tvAt.y + 1.5).setVisible(false);
    [HEX.paper, HEX.sun, HEX.mint, HEX.lime, HEX.bubblegum, HEX.tomato, HEX.sky].forEach((c, i) => tvBars.fillStyle(c, 1).fillRect(tvAt.x - 70 + i * 16, tvAt.y - 202, 16, 94));
    b.act("tvBars", async () => {
      b.fx.sfx("bars", 0.35, 1);
      tvBars.setVisible(true);
      await b.fx.wait(b.reduced ? 400 : 700);
      tvBars.setVisible(false);
      if (sleeper?.sprite.visible && b.npcOf("mascot") === sleeper) b.bark("mascot", b.text.scenery.tvMumble, "snore");
    });
    b.prop("luggage-room", 380, 1006, { origin: [0.5, 1], rect: [-96, -60, 192, 60], react: "jingle", angle: -7 });
    b.kickable("beachball", 1790, 860);
    const sleeper = b.npc("mascot", 700, 640, { scale: 0.48, depth: 841, noShadow: true, frames: { normal: "sleep", look: "sleep", talk: "sleep" } });
    let flickUntil = 0;
    b.onUpdate((t) => {
      const awake = Boolean(sleeper && !sleeper.sprite.visible);
      const lit = b.s.ending === "on" || awake || (t < flickUntil && Math.floor(t / 70) % 2 === 0);
      if (onAir.texture.key === (lit ? "on-air-lit" : "on-air")) return;
      onAir.setTexture(lit ? "on-air-lit" : "on-air");
      onAirWord.setColor(lit ? "#fff4e0" : "#a4506c");
      onAirGlow.setAlpha(lit ? 0.45 : 0);
    });
    b.vars.sleeper = sleeper;
    const zz = b.world.add.text(760, 560, "z", { fontFamily: b.fonts.display, fontSize: "44px", color: CSS.paper, stroke: CSS.ink, strokeThickness: 6 }).setDepth(842);
    b.vars.zz = zz;
    const mumbles = b.text.scenery.mumbles;
    let mumble = 0;
    let lean = 0;
    b.near(700, 900, 320, {
      cooldown: 14000,
      minSpeed: 120,
      enter: (t) => {
        const m = b.npcOf("mascot");
        if (!m || m !== sleeper || !m.sprite.visible) return;
        mumble = (mumble + 1) % mumbles.length;
        b.bark("mascot", mumbles[mumble], "snore");
        if (!b.reduced) {
          b.world.tweens.add({ targets: m.sprite, angle: { from: lean - 3, to: lean + 3 }, duration: 120, yoyo: true, repeat: 2, onComplete: () => m.sprite.setAngle(lean) });
          flickUntil = t + 420;
        }
        zz.setAlpha(0);
      },
    });
    b.blocker((x, y) => {
      const m = b.npcOf("mascot");
      return Boolean(m && m !== sleeper && m.sprite.visible && Math.hypot(x - m.x, (y - m.y) * 1.4) < 52);
    });
    b.onUpdate((t) => {
      const k = (t % 1800) / 1800;
      const gust = fanSpin > 1 ? 1.7 : 1;
      zz.setPosition(760 + Math.sin(k * 6) * 10 * gust, 560 - k * 80 * gust).setAlpha(sleeper?.sprite.visible ? 1 - k : 0).setScale((0.6 + k * 0.8) * gust);
    });
    let still = 0;
    let turnAt = 0;
    b.onUpdate((t) => {
      const h = b.hero();
      if (!sleeper || !sleeper.sprite.visible || b.npcOf("mascot") !== sleeper || !h || h.busy || h.speed > 15 || Math.hypot(h.x - 760, (h.y - 880) * 1.2) > 330) {
        still = 0;
        return;
      }
      still = still || t;
      if (t - still < 1600 || t < turnAt) return;
      turnAt = t + 12000;
      still = 0;
      lean = lean ? 0 : Math.random() < 0.5 ? -10 : 10;
      sleeper.sprite.setFlipX(lean > 0);
      if (b.reduced) sleeper.sprite.setAngle(lean);
      else b.world.tweens.add({ targets: sleeper.sprite, angle: lean, duration: 320, ease: "Back.easeOut" });
      b.fx.sfx("rustle", 0.4, 0.8);
      mumble = (mumble + 1) % mumbles.length;
      b.bark("mascot", mumbles[mumble], "snore");
      zz.setAlpha(0);
    });
    b.spot({ id: "mascot", x: 760, y: 900, r: 200, verb: b.text.verbs.talk, script: "mascot" });
    b.spot({ id: "cartridge", x: 1340, y: 860, r: 120, verb: b.text.verbs.take, script: "cartridge", show: (st) => !st.items.includes("cartridge"), hint: "secret" });
    b.spot({ id: "tv", x: tvAt.x, y: tvAt.y + 58, r: 120, verb: b.text.verbs.examine, script: "tv404" });
    b.spot({ id: "minibar", x: 500, y: 830, r: 110, verb: b.text.verbs.examine, script: "minibar" });
    b.spot({ id: "fan", x: fan.x, y: fan.y + 54, r: 90, verb: b.text.verbs.examine, script: "fan", aside: 110 });
    b.exit(840, 1040, 240, 40, "lobby", "door404");
    b.glow(960, 1080, 460, 140, 0xfff1c0, 0.35, 0.45);
    for (const [x, y, w, h] of [
      [900, 840, 600, 54],
      [1340, 800, 170, 26],
      [500, 774, 140, 24],
      [380, 1006, 240, 32],
      [tvAt.x, tvAt.y, 240, 30],
      [fan.x, fan.y, 110, 20],
      [92, 772, 90, 18],
    ] as [number, number, number, number][])
      floorShadow(b, x, y, w, h);
    b.arrow(960, 1030, 90);
    b.spawn("door", 960, 990, "k");
    b.ambient(
      [
        ["snore", 0.6],
        ["snore", 0.6],
        ["hum", 0.25],
      ],
      2400,
      3600,
    );
  },
};
