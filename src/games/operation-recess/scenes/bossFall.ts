import * as Phaser from "phaser";
import type { RecessSfx } from "../sounds";
import { HEX } from "@/games/kit/colors";

type V = { x: number; y: number };
type Ease = (k: number) => number;
type Key = readonly [ms: number, value: number, ease?: Ease];
type Face = "stern" | "shock" | "daze";

export type FallHost = {
  scene: Phaser.Scene;
  reduced: boolean;
  sfx: (name: RecessSfx, volume?: number) => void;
  dust: (x: number, y: number, dir: number) => void;
  word: (text: string, x: number, y: number, color: string, size?: number) => void;
  shush: string;
};

export type FallSetup = {
  x: number;
  y: number;
  t: number;
  facing: number;
  scale: number;
  depth: number;
  shadow: Phaser.GameObjects.Image;
  room: { left: number; right: number };
  ahead: number;
};

const SLEEVE = 0x6d6390;
const TROUSER = HEX.inkSoft;
const SKIN = 0xf2c9a6;
const WHITE = 0xffffff;
const ANCHOR = { x: 190, y: 412 };
const PIVOT = { x: 88, y: 412 };
const NECK = { x: 181, y: 172 };
const HEAD = { x: 96, y: 0, w: 170, h: 182 };
const GLASSES = { x: 180, y: 90 };
const STACHE = { x: 184, y: 132 };
const SHOE = { x: 97, y: 397, w: 66, h: 29, ankle: { x: 132, y: 404 } };
const CLIP = { w: 96, h: 132, ox: 48, oy: 70, center: { x: 282, y: 270 }, angle: 8, rest: 47 };
const ARMS = {
  back: { s: { x: 110, y: 186 }, l1: 49.2, l2: 40.8, hand: 4 },
  front: { s: { x: 250, y: 186 }, l1: 53.3, l2: 33.5, hand: 2 },
};
const ARM_W = { ink: 28, fill: 19, hand: 15 };
const LEGS = { back: { x: 140, y: 326 }, front: { x: 220, y: 326 }, l1: 37.2, l2: 37.2 };
const LEG_W = { ink: 32, fill: 23 };
const IDLE_SHIN = { back: 96.17, front: 83.83 };
const FLASH_MS = 70;
const FLIGHT = { at: 1120, ms: 560, arc: 170, beyond: 70, spin: -400, hop: 12, hopMs: 150 };
const REST = 1700;
const WALL_RELEASE = 960;
const SHIFT = { edge: 40, from: 1100, ms: 160 };
const SPLIT = 880;
const SIT = { rot: -10, gap: 56, floor: 410, contact: -28, legsFront: 1110 };
const BACK_POINTS = [{ x: 101, y: 106 }, { x: 88, y: 196 }, { x: 114, y: 60 }];
const BELLY = { x: 269, y: 300 };
const SHADOW = { w: 260, h: 40, pad: 40 };

const lin: Ease = (k) => k;
const inQ: Ease = (k) => k * k;
const outQ: Ease = (k) => 1 - (1 - k) * (1 - k);
const io: Ease = (k) => k * k * (3 - 2 * k);

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (d: number): V => ({ x: Math.cos(rad(d)), y: Math.sin(rad(d)) });
const rot = (p: V, d: number): V => {
  const c = Math.cos(rad(d));
  const s = Math.sin(rad(d));
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
};
const GRIP = rot({ x: -12.57, y: -6.07 }, -8);

function at(keys: readonly Key[], t: number) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i += 1) {
    const [t1, v1, e] = keys[i];
    if (t > t1) continue;
    const [t0, v0] = keys[i - 1];
    return v0 + (v1 - v0) * (e ?? io)((t - t0) / (t1 - t0));
  }
  return keys[keys.length - 1][1];
}

const LIE = {
  rot: [[0, -7], [190, -13, outQ], [320, 3], [410, 0], [520, 0], [560, -2], [640, 3], [720, -4], [800, 3], [880, 1], [1000, -10], [1060, -6], [1100, -14], [1260, -90, inQ]],
  px: [[0, 0], [190, -30, outQ], [320, -26], [880, -26], [1100, -30], [1260, 184, inQ]],
  py: [[0, 0], [190, -3], [320, 0], [560, 0], [640, 8], [720, 4], [800, 10], [880, 6], [1000, 2], [1100, 0], [1180, -16, outQ], [1260, 0, inQ], [1320, -10, outQ], [1380, 0, inQ], [1420, -2, outQ], [1460, 0, inQ]],
  sx: [[0, 1], [380, 0.98], [500, 0.98], [540, 1], [640, 1.03], [880, 1], [1250, 0.95], [1265, 0.8, outQ], [1340, 1.05, outQ], [1420, 0.98], [1480, 1]],
  sy: [[0, 1], [380, 1.04], [500, 1.04], [540, 1], [640, 0.97], [880, 1], [1250, 1.06], [1265, 1.08], [1340, 0.97], [1420, 1.01], [1480, 1]],
  head: [[0, -12], [190, -6], [320, 7], [410, -1], [450, -5], [520, -5], [540, 5, outQ], [600, 0], [700, -4], [800, 4], [880, 0], [1000, -6], [1060, 4], [1100, -4], [1200, -12, inQ], [1250, -16], [1275, 10, outQ], [1360, -3], [1460, -6]],
  bs: [[0, -140], [100, -60, lin], [200, 30, lin], [300, 120, outQ], [380, 150], [520, 150], [560, 105, outQ], [880, 100], [1000, 20], [1060, -40], [1100, -10], [1180, -60], [1260, -40], [1360, 95, outQ]],
  be: [[0, -110], [100, -30, lin], [200, 60, lin], [300, 80, outQ], [380, 20], [520, 20], [560, 95, outQ], [880, 95], [1000, -20], [1060, -90], [1100, -40], [1180, -80], [1260, -60], [1360, 92, outQ]],
  fs: [[0, -50], [100, 10, lin], [200, 80, lin], [300, 80], [380, 70], [520, 70], [560, 75, outQ], [880, 85], [960, 30, lin], [1040, -40, lin], [1120, -100, lin], [1200, -150], [1260, -110], [1310, -5, inQ], [1360, 26, outQ], [1420, 20], [1900, 20], [2050, -5, outQ], [2380, -5], [2460, 24, inQ], [2520, 16, outQ], [2580, 20]],
  fe: [[0, -100], [100, -40, lin], [200, 50, lin], [300, 60], [380, -95], [520, -95], [560, 100, outQ], [880, 100], [960, 60, lin], [1040, -20, lin], [1120, -110, lin], [1200, -160], [1260, -150], [1310, -200, inQ], [1360, -218, outQ], [1420, -210], [1421, 150, lin], [1900, 150], [2050, -15, outQ], [2380, -15], [2460, 158, inQ], [2520, 145, outQ], [2580, 150]],
  clip: [[0, -20], [100, 30, lin], [200, 90, lin], [300, 120, outQ], [380, 2], [520, 2], [560, 25, outQ], [880, 15], [960, 0, lin], [1040, -40, lin], [1120, -90, lin]],
  bh: [[0, 96], [560, 96], [640, 84], [720, 104], [800, 84], [880, 96], [1100, 96], [1260, 30, inQ], [1290, 70, outQ], [1390, 119, inQ], [1440, 117, outQ]],
  bk: [[0, 96], [560, 96], [640, 110], [720, 84], [800, 110], [880, 96], [1100, 96], [1260, 15, inQ], [1290, 60, outQ], [1390, 119, inQ], [1440, 117, outQ]],
  bfoot: [[0, 1], [1200, 1], [1290, -1]],
  fh: [[0, 84], [100, 62, outQ], [190, 58], [300, 84, inQ], [560, 84], [640, 98], [720, 76], [800, 98], [880, 84], [1000, 66], [1060, 88], [1100, 60], [1260, -15, inQ], [1310, 20, outQ], [1390, 44]],
  fk: [[0, 84], [100, 92, outQ], [190, 96], [300, 84, inQ], [560, 84], [640, 70], [720, 92], [800, 70], [880, 84], [1000, 92], [1060, 80], [1100, 80], [1260, -30, inQ], [1310, 30, outQ], [1390, 62]],
  gx: [[0, 0], [1260, 0], [1360, -7, inQ]],
  gy: [[0, -4], [120, 0, outQ], [1260, 0], [1275, -10, outQ], [1360, 3, inQ], [1400, 2]],
  gr: [[0, -3], [150, 0], [1260, 0], [1275, -6], [1360, 13, outQ], [1420, 10]],
  msy: [[0, 1.35], [90, 0.85, outQ], [170, 1], [380, 1.12], [500, 1.12], [540, 1], [1260, 1], [1270, 1.5, outQ], [1330, 0.7], [1390, 1.15], [1460, 0.9], [1520, 0.95]],
  mr: [[0, 0], [1260, 0], [1300, 9], [1350, -8], [1400, 5], [1460, -4]],
} satisfies Record<string, readonly Key[]>;

type Track = keyof typeof LIE;
type Tracks = Record<Track, readonly Key[]>;
type Pose = Record<Track, number> & { face: Face; shift: number };

const early = (key: Track) => LIE[key].filter(([ms]) => ms <= SPLIT);

function wallTracks(sit: { px: number; py: number }, contact: number): Tracks {
  const w = (key: Track, rest: Key[]): Key[] => [...early(key), ...rest];
  return {
    ...LIE,
    rot: w("rot", [[1000, contact, inQ], [1060, contact + 7, outQ], [1180, SIT.rot], [1240, SIT.rot + 3], [1320, SIT.rot]]),
    px: w("px", [[1000, -26], [1180, sit.px, inQ]]),
    py: w("py", [[1000, 0], [1180, sit.py, inQ], [1230, sit.py - 8, outQ], [1290, sit.py, inQ]]),
    sx: w("sx", [[1170, 1], [1185, 1.08, outQ], [1260, 0.97], [1340, 1]]),
    sy: w("sy", [[1170, 1.03], [1185, 0.88, outQ], [1260, 1.03], [1340, 1]]),
    head: w("head", [[990, -10, inQ], [1010, 12, outQ], [1100, 4], [1190, -4], [1230, 16, outQ], [1320, 11], [1400, 13]]),
    bs: w("bs", [[990, -60], [1100, 30], [1200, 100], [1260, 96]]),
    be: w("be", [[990, -80], [1100, 50], [1200, 95], [1260, 92]]),
    fs: w("fs", [[960, -30], [1100, 40], [1200, 78], [1260, 74], [1900, 74], [2050, -5, outQ], [2380, -5], [2460, 80, inQ], [2520, 70, outQ], [2580, 74]]),
    fe: w("fe", [[960, -60], [1100, 60], [1200, 100], [1260, 96], [1900, 96], [2050, -15, outQ], [2380, -15], [2460, 102, inQ], [2520, 92, outQ], [2580, 96]]),
    clip: w("clip", [[960, -40]]),
    bh: w("bh", [[1000, 70], [1180, 8, inQ], [1220, 0, outQ], [1300, 6]]),
    bk: w("bk", [[1000, 80], [1180, 8, inQ], [1220, -4, outQ], [1300, 4]]),
    bfoot: [[0, 1], [1080, 1], [1170, -1]],
    fh: w("fh", [[1000, 50], [1180, -14, inQ], [1220, -24, outQ], [1300, -16]]),
    fk: w("fk", [[1000, 70], [1180, -10, inQ], [1220, -20, outQ], [1300, -12]]),
    gx: w("gx", [[1000, 0], [1010, 4], [1300, 5]]),
    gy: w("gy", [[1000, 0], [1010, -9, outQ], [1100, 2], [1180, 2], [1195, -6], [1300, 3]]),
    gr: w("gr", [[1000, 0], [1010, -8], [1120, 9], [1300, 12]]),
    msy: w("msy", [[1000, 1], [1010, 1.4, outQ], [1070, 0.8], [1130, 1.05], [1180, 1], [1190, 1.4, outQ], [1250, 0.75], [1320, 1.1], [1400, 0.92], [1460, 0.95]]),
    mr: w("mr", [[1180, 0], [1220, 8], [1270, -7], [1330, 4], [1400, -4]]),
  };
}

const FACES: [until: number, face: Face][] = [
  [260, "shock"],
  [520, "stern"],
  [770, "shock"],
  [Infinity, "daze"],
];

const CUES: Record<"lie" | "wall", [ms: number, name: string][]> = {
  lie: [
    [300, "step"],
    [640, "creak"],
    [1010, "topple"],
    [1260, "impact"],
    [1390, "legs"],
    [2050, "shush"],
    [2460, "flop"],
  ],
  wall: [
    [300, "step"],
    [640, "creak"],
    [880, "topple"],
    [1000, "bonk"],
    [1180, "sit"],
    [2050, "shush"],
    [2460, "flop"],
  ],
};

const TWITCH = [1850, 2650];

export class InspectorFall {
  private root: Phaser.GameObjects.Container;
  private body: Phaser.GameObjects.Container;
  private head: Phaser.GameObjects.Container;
  private face: Phaser.GameObjects.Image;
  private glasses: Phaser.GameObjects.Image;
  private stache: Phaser.GameObjects.Image;
  private shoeB: Phaser.GameObjects.Image;
  private shoeF: Phaser.GameObjects.Image;
  private clip: Phaser.GameObjects.Image;
  private images: Phaser.GameObjects.Image[];
  private legs: Phaser.GameObjects.Graphics;
  private torso: Phaser.GameObjects.Image;
  private inner: Phaser.GameObjects.Container;
  private legsFront = false;
  private armB: Phaser.GameObjects.Graphics;
  private armF: Phaser.GameObjects.Graphics;
  private handF: Phaser.GameObjects.Graphics;
  private flying: Phaser.GameObjects.Image;
  private flight: { from: V; a0: number; a1: number; land: V; landed: boolean; bounced: boolean } | null = null;
  private fired = new Set<string>();
  private flashUntil: number;
  private flashing = false;
  private slide = 0;
  private belly = false;
  private mode: "lie" | "wall" = "lie";
  private tracks: Tracks = LIE;
  private readonly f: number;
  private readonly k: number;
  private readonly t0: number;
  private readonly x0: number;
  private readonly y0: number;
  private readonly shadow: Phaser.GameObjects.Image;
  private ft = 0;
  private releaseAt: number = FLIGHT.at;
  private restSpan: { left: number; right: number };

  constructor(
    private host: FallHost,
    setup: FallSetup,
  ) {
    const scene = host.scene;
    this.f = setup.facing >= 0 ? 1 : -1;
    this.k = setup.scale;
    this.t0 = setup.t;
    this.x0 = setup.x;
    this.y0 = setup.y;
    this.shadow = setup.shadow;
    this.flashUntil = host.reduced ? 0 : scene.time.now + FLASH_MS;
    const img = (key: string, x: number, y: number, ox = 0, oy = 0) => new Phaser.GameObjects.Image(scene, x, y, key).setOrigin(ox, oy);
    this.legs = new Phaser.GameObjects.Graphics(scene);
    this.shoeB = img("boss-rig-shoe", SHOE.ankle.x, SHOE.ankle.y, (SHOE.ankle.x - SHOE.x) / SHOE.w, (SHOE.ankle.y - SHOE.y) / SHOE.h);
    this.shoeF = img("boss-rig-shoe", 360 - SHOE.ankle.x, SHOE.ankle.y, (SHOE.ankle.x - SHOE.x) / SHOE.w, (SHOE.ankle.y - SHOE.y) / SHOE.h).setScale(-1, 1);
    this.armB = new Phaser.GameObjects.Graphics(scene);
    const torso = img("boss-rig-torso", 84, 164);
    this.armF = new Phaser.GameObjects.Graphics(scene);
    this.clip = img("boss-rig-clip", CLIP.center.x, CLIP.center.y, CLIP.ox / CLIP.w, CLIP.oy / CLIP.h);
    this.handF = new Phaser.GameObjects.Graphics(scene);
    const hx = (NECK.x - HEAD.x) / HEAD.w;
    const hy = (NECK.y - HEAD.y) / HEAD.h;
    const skull = img("boss-rig-head", 0, 0, hx, hy);
    this.face = img("boss-rig-face-shock", 0, 0, hx, hy);
    this.glasses = img("boss-rig-glasses", GLASSES.x - NECK.x, GLASSES.y - NECK.y, (GLASSES.x - HEAD.x) / HEAD.w, (GLASSES.y - HEAD.y) / HEAD.h);
    const nose = img("boss-rig-nose", 0, 0, hx, hy);
    this.stache = img("boss-rig-stache", STACHE.x - NECK.x, STACHE.y - NECK.y, (STACHE.x - HEAD.x) / HEAD.w, (STACHE.y - HEAD.y) / HEAD.h);
    this.head = new Phaser.GameObjects.Container(scene, NECK.x, NECK.y, [skull, this.face, this.glasses, nose, this.stache]);
    this.torso = torso;
    const inner = new Phaser.GameObjects.Container(scene, -PIVOT.x, -PIVOT.y, [this.legs, this.shoeB, this.shoeF, this.armB, torso, this.armF, this.clip, this.handF, this.head]);
    this.inner = inner;
    this.body = new Phaser.GameObjects.Container(scene, 0, 0, [inner]);
    this.root = scene.add.container(setup.x, setup.y, [this.body]).setDepth(setup.depth).setScale(this.f * this.k, this.k);
    this.images = [this.shoeB, this.shoeF, torso, this.clip, skull, this.face, this.glasses, nose, this.stache];
    this.flying = scene.add.image(0, 0, "boss-rig-clip").setOrigin(CLIP.ox / CLIP.w, CLIP.oy / CLIP.h).setScale(this.k).setFlipX(this.f < 0).setDepth(setup.depth + 0.2).setVisible(false);
    this.restSpan = this.extent(this.pose(REST));
    this.fitRoom(setup.room, setup.ahead);
    this.restSpan = this.withClip(this.extent(this.pose(REST)));
    this.releaseAt = this.mode === "wall" ? WALL_RELEASE : FLIGHT.at;
    if (host.reduced) {
      this.ft = REST;
      this.apply(this.pose(REST));
      this.placeRestingClip();
      return;
    }
    this.apply(this.pose(0));
  }

  get rest() {
    return this.restSpan;
  }

  private extent(p: Pose) {
    const pts = [this.toWorld({ x: NECK.x, y: 4 }, p), this.toWorld({ x: 98, y: 106 }, p), this.toWorld({ x: 264, y: 106 }, p), this.toWorld({ x: 88, y: 196 }, p), this.toWorld({ x: 272, y: 196 }, p), this.toWorld({ x: 94, y: 330 }, p), this.toWorld({ x: 266, y: 330 }, p)];
    for (const side of ["back", "front"] as const) {
      const leg = this.leg(side, p);
      pts.push(this.toWorld(leg.a, p));
    }
    const xs = pts.map((q) => q.x);
    return { left: Math.min(...xs) - 30, right: Math.max(...xs) + 30 };
  }

  private withClip(s: { left: number; right: number }) {
    if (this.belly || this.mode === "wall") return s;
    const reach = FLIGHT.beyond + CLIP.oy * this.k + 10;
    return this.f > 0 ? { left: s.left - reach, right: s.right } : { left: s.left, right: s.right + reach };
  }

  private fitRoom(room: { left: number; right: number }, ahead: number) {
    const wall = this.f > 0 ? room.left : room.right;
    const limit = wall + this.f * SHIFT.edge;
    const s = this.restSpan;
    const back = this.f > 0 ? s.left : s.right;
    const over = (edge: number) => (this.f > 0 ? limit - edge : edge - limit);
    const cap = Math.max(0, ahead);
    const withClip = over(back - this.f * (FLIGHT.beyond + CLIP.oy * this.k));
    if (withClip <= cap) {
      this.slide = Math.max(0, withClip) / this.k;
      return;
    }
    const bare = over(back);
    if (bare <= cap) {
      this.belly = true;
      this.slide = Math.max(0, bare) / this.k;
      return;
    }
    this.mode = "wall";
    const wallG = ANCHOR.x + (wall - this.x0) / (this.f * this.k);
    const backX = (r: number) => Math.min(...BACK_POINTS.map((q) => PIVOT.x + rot({ x: q.x - PIVOT.x, y: q.y - PIVOT.y }, r).x));
    const hem = PIVOT.y + rot({ x: 94 - PIVOT.x, y: 330 - PIVOT.y }, SIT.rot).y;
    const sit = { px: wallG + SIT.gap - backX(SIT.rot), py: SIT.floor - hem };
    let contact = SIT.contact;
    for (let r = 0; r >= SIT.contact; r -= 1) {
      if (backX(r) - 26 > wallG + SIT.gap) continue;
      contact = Math.min(r, -8);
      break;
    }
    this.tracks = wallTracks(sit, contact);
  }

  private pose(ft: number): Pose {
    const p = {} as Pose;
    for (const key of Object.keys(this.tracks) as Track[]) p[key] = at(this.tracks[key], ft);
    p.face = FACES.find(([until]) => ft < until)![1];
    p.shift = this.slide * inQ(Phaser.Math.Clamp((ft - SHIFT.from) / SHIFT.ms, 0, 1));
    p.px += p.shift;
    if (ft > 1500) {
      p.msy *= 1 + 0.05 * Math.sin((ft - 1500) / 170);
      p.sx *= 1 + 0.012 * Math.sin((ft - 1500) / 260);
    }
    for (const at0 of TWITCH) {
      const k = (ft - at0) / 220;
      if (k > 0 && k < 1) p.fk += 14 * Math.sin(k * Math.PI * 3) * (1 - k);
    }
    if (ft > 2050 && ft < 2380) p.fs += 3 * Math.sin((ft - 2050) / 22);
    return p;
  }

  private toWorld(q: V, p: Pose): V {
    const d = rot({ x: (q.x - PIVOT.x) * p.sx, y: (q.y - PIVOT.y) * p.sy }, p.rot);
    const lx = PIVOT.x - ANCHOR.x + p.px + d.x;
    const ly = PIVOT.y - ANCHOR.y + p.py + d.y;
    return { x: this.x0 + this.f * this.k * lx, y: this.y0 + this.k * ly };
  }

  private arm(side: "back" | "front", p: Pose) {
    const a = ARMS[side];
    const s1 = side === "back" ? p.bs : p.fs;
    const s2 = side === "back" ? p.be : p.fe;
    const d1 = dir(s1);
    const d2 = dir(s2);
    const c = { x: a.s.x + d1.x * a.l1, y: a.s.y + d1.y * a.l1 };
    const h = { x: c.x + d2.x * a.l2, y: c.y + d2.y * a.l2 };
    const pts: V[] = [];
    for (let i = 0; i <= 10; i += 1) {
      const k = i / 10;
      const u = 1 - k;
      pts.push({ x: u * u * a.s.x + 2 * u * k * c.x + k * k * h.x, y: u * u * a.s.y + 2 * u * k * c.y + k * k * h.y });
    }
    return { pts, hand: { x: h.x + d2.x * a.hand, y: h.y + d2.y * a.hand }, fore: s2 };
  }

  private leg(side: "back" | "front", p: Pose) {
    const hip = LEGS[side];
    const t1 = side === "back" ? p.bh : p.fh;
    const t2 = side === "back" ? p.bk : p.fk;
    const d1 = dir(t1);
    const d2 = dir(t2);
    const knee = { x: hip.x + d1.x * LEGS.l1, y: hip.y + d1.y * LEGS.l1 };
    const a = { x: knee.x + d2.x * LEGS.l2, y: knee.y + d2.y * LEGS.l2 };
    return { pts: [hip, knee, a], a, shin: t2 };
  }

  private stroke(g: Phaser.GameObjects.Graphics, pts: V[], w: number, color: number) {
    g.lineStyle(w, color, 1);
    g.strokePoints(pts, false, false);
    g.fillStyle(color, 1);
    for (const q of pts) g.fillCircle(q.x, q.y, w / 2);
  }

  private limb(g: Phaser.GameObjects.Graphics, pts: V[], w: { ink: number; fill: number }, color: number, flash: boolean) {
    this.stroke(g, pts, w.ink, flash ? WHITE : HEX.ink);
    this.stroke(g, pts, w.fill, flash ? WHITE : color);
  }

  private hand(g: Phaser.GameObjects.Graphics, h: V, flash: boolean) {
    g.fillStyle(flash ? WHITE : SKIN, 1);
    g.fillCircle(h.x, h.y, ARM_W.hand);
    g.lineStyle(4, flash ? WHITE : HEX.ink, 1);
    g.strokeCircle(h.x, h.y, ARM_W.hand);
  }

  private finger(g: Phaser.GameObjects.Graphics, h: V, fore: number, lift: number) {
    if (lift <= 0) return;
    const d = dir(fore - 12);
    const from = { x: h.x + d.x * 8, y: h.y + d.y * 8 };
    const to = { x: h.x + d.x * (8 + 20 * lift), y: h.y + d.y * (8 + 20 * lift) };
    this.stroke(g, [from, to], 13, HEX.ink);
    this.stroke(g, [from, to], 6, SKIN);
  }

  private clipPose(p: Pose, hand: V) {
    const off = rot(GRIP, p.clip);
    return { x: hand.x - off.x, y: hand.y - off.y, angle: p.clip };
  }

  private apply(p: Pose) {
    const flash = this.host.scene.time.now < this.flashUntil;
    if (!this.legsFront && this.mode === "wall" && this.ft >= SIT.legsFront) {
      this.legsFront = true;
      for (const part of [this.shoeF, this.shoeB, this.legs]) this.inner.moveAbove(part, this.torso);
    }
    this.body.setPosition(PIVOT.x - ANCHOR.x + p.px, PIVOT.y - ANCHOR.y + p.py).setRotation(rad(p.rot)).setScale(p.sx, p.sy);
    this.head.setRotation(rad(p.head));
    const face = `boss-rig-face-${p.face}`;
    if (this.face.texture.key !== face) this.face.setTexture(face);
    this.glasses.setPosition(GLASSES.x - NECK.x + p.gx, GLASSES.y - NECK.y + p.gy).setRotation(rad(p.gr));
    this.stache.setScale(1 + (p.msy - 1) * 0.25, p.msy).setRotation(rad(p.mr));
    if (flash !== this.flashing) {
      this.flashing = flash;
      for (const im of this.images) {
        if (flash) im.setTintFill(WHITE);
        else im.clearTint();
      }
    }
    this.legs.clear();
    const lb = this.leg("back", p);
    const lf = this.leg("front", p);
    this.limb(this.legs, lb.pts, LEG_W, TROUSER, flash);
    this.limb(this.legs, lf.pts, LEG_W, TROUSER, flash);
    this.shoeB.setPosition(lb.a.x, lb.a.y).setRotation(rad(lb.shin - IDLE_SHIN.back)).setScale(p.bfoot, 1);
    this.shoeF.setPosition(lf.a.x, lf.a.y).setRotation(rad(lf.shin - IDLE_SHIN.front));
    this.armB.clear();
    const ab = this.arm("back", p);
    this.limb(this.armB, ab.pts, ARM_W, SLEEVE, flash);
    this.hand(this.armB, ab.hand, flash);
    this.armF.clear();
    const af = this.arm("front", p);
    this.limb(this.armF, af.pts, ARM_W, SLEEVE, flash);
    this.handF.clear();
    this.hand(this.handF, af.hand, flash);
    this.finger(this.handF, af.hand, af.fore, Phaser.Math.Clamp((this.ft - 1980) / 70, 0, 1) * Phaser.Math.Clamp((2420 - this.ft) / 40, 0, 1));
    if (this.ft < this.releaseAt) {
      const c = this.clipPose(p, af.hand);
      this.clip.setPosition(c.x, c.y).setRotation(rad(c.angle)).setVisible(true);
    } else this.clip.setVisible(false);
    this.placeShadow(p);
  }

  private placeShadow(p: Pose) {
    const e = this.extent(p);
    const w = Math.max(SHADOW.w, e.right - e.left - 60 + SHADOW.pad);
    this.shadow.setPosition((e.left + e.right) / 2, this.shadow.y).setDisplaySize(w, SHADOW.h);
  }

  private release(p: Pose) {
    const af = this.arm("front", p);
    const c = this.clipPose(p, af.hand);
    const from = this.toWorld(c, p);
    const a0 = p.rot + c.angle;
    const land = this.clipRest();
    const target = a0 + FLIGHT.spin;
    const a1 = Math.round((target - 90) / 180) * 180 + 90;
    this.flight = { from, a0, a1, land, landed: false, bounced: false };
    this.flying.setVisible(true);
  }

  private flyClip(ft: number) {
    const fl = this.flight;
    if (!fl) return;
    const k = (ft - this.releaseAt) / FLIGHT.ms;
    if (k < 1) {
      const x = fl.from.x + (fl.land.x - fl.from.x) * outQ(k);
      const y = fl.from.y + (fl.land.y - fl.from.y) * k - FLIGHT.arc * 4 * k * (1 - k);
      this.flying.setPosition(x, y).setAngle(this.f * (fl.a0 + (fl.a1 - fl.a0) * outQ(k)));
      return;
    }
    if (!fl.landed) {
      fl.landed = true;
      this.host.sfx("clack", 0.8);
      if (!this.belly && this.mode === "lie") this.host.dust(fl.land.x, this.y0, -this.f);
    }
    const after = ft - this.releaseAt - FLIGHT.ms;
    const hk = Phaser.Math.Clamp(after / FLIGHT.hopMs, 0, 1);
    const hop = Math.sin(hk * Math.PI) * FLIGHT.hop * (1 - hk * 0.3);
    if (hk >= 1 && !fl.bounced) {
      fl.bounced = true;
      this.host.sfx("clack", 0.35);
    }
    const wob = hk < 1 ? Math.sin(hk * Math.PI * 2) * 7 * (1 - hk) : 0;
    this.flying.setPosition(fl.land.x - this.f * 10 * outQ(hk), fl.land.y - hop).setAngle(this.f * (fl.a1 + wob));
  }

  private clipRest(): V {
    const rest = this.pose(REST);
    if (this.mode === "wall") {
      const lf = this.leg("front", rest);
      const lap = this.toWorld(lf.pts[1], rest);
      return { x: lap.x, y: lap.y - (LEG_W.ink / 2 + CLIP.rest) * this.k };
    }
    if (this.belly) {
      const top = this.toWorld(BELLY, rest);
      return { x: top.x, y: top.y - CLIP.rest * this.k };
    }
    const s = this.extent(rest);
    const back = this.f > 0 ? s.left : s.right;
    return { x: back - this.f * FLIGHT.beyond, y: this.y0 - 2 - CLIP.rest * this.k };
  }

  private placeRestingClip() {
    const at0 = this.clipRest();
    this.flying.setVisible(true).setPosition(at0.x - this.f * 10, at0.y).setAngle(this.f * -90);
  }

  private cue(name: string, p: Pose) {
    const h = this.host;
    const scene = h.scene;
    if (name === "step") {
      h.sfx("step", 0.6);
      return;
    }
    if (name === "creak") {
      h.sfx("creak", 0.55);
      return;
    }
    if (name === "topple") {
      h.sfx("topple", 0.9);
      return;
    }
    if (name === "impact") {
      h.sfx("flop", 1);
      scene.cameras.main.shake(170, 0.007);
      for (const q of [{ x: NECK.x, y: 60 }, { x: 180, y: 250 }, { x: 180, y: 380 }]) {
        const w = this.toWorld(q, p);
        h.dust(w.x, this.y0, w.x < this.x0 ? 1 : -1);
        h.dust(w.x, this.y0, w.x < this.x0 ? -1 : 1);
      }
      return;
    }
    if (name === "bonk") {
      h.sfx("crash", 0.45);
      scene.cameras.main.shake(110, 0.004);
      return;
    }
    if (name === "sit") {
      h.sfx("flop", 1);
      scene.cameras.main.shake(150, 0.006);
      for (const side of ["back", "front"] as const) {
        const w = this.toWorld(this.leg(side, p).pts[0], p);
        h.dust(w.x, this.y0, side === "back" ? this.f : -this.f);
      }
      return;
    }
    if (name === "legs") {
      h.sfx("land", 0.7);
      const lb = this.leg("back", p);
      const w = this.toWorld(lb.a, p);
      h.dust(w.x, this.y0, -this.f);
      return;
    }
    if (name === "shush") {
      h.sfx("whistle", 0.18);
      const af = this.arm("front", p);
      const w = this.toWorld(af.hand, p);
      h.word(h.shush, w.x + this.f * 20, w.y - 60, "#cfe4ff", 30);
      return;
    }
    if (name === "flop") h.sfx("squash", 0.4);
  }

  update(t: number) {
    if (this.host.reduced) return;
    const ft = Math.max(0, t - this.t0);
    this.ft = ft;
    const p = this.pose(ft);
    if (!this.flight && ft >= this.releaseAt) this.release(this.pose(this.releaseAt));
    this.apply(p);
    this.flyClip(ft);
    for (const [ms, name] of CUES[this.mode]) {
      if (ft < ms || this.fired.has(name)) continue;
      this.fired.add(name);
      this.cue(name, p);
    }
  }
}
