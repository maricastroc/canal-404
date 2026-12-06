import * as Phaser from "phaser";
import { HEAD_ANCHOR, HEAD_FRAME, RIDER_FRAMES, RIDER_HAIR, RIDER_HANDS, RIDER_HIPS, RIDER_NECKS } from "../kidArt";
import type { CartId } from "../sim/carts";
import { HEX } from "@/games/kit/colors";

export const ART_RES = 1.5;
export const HEAD_SCALE = 0.42;

export type RiderId = CartId;

export const EXPRESSIONS = ["normal", "strain", "wow", "happy", "panic", "dizzy", "smug", "sad"] as const;

export type Expression = (typeof EXPRESSIONS)[number];

export const ARM_POSES = ["steer", "up", "flail", "grip"] as const;

export type ArmPose = (typeof ARM_POSES)[number];

export type Reaction = "go" | "perfect" | "ok" | "crash" | "recover" | "hit" | "passed" | "passedBy" | "win" | "lose" | "prep";

type View = { key: string; x: number; y: number; w: number; h: number };

type Rig = {
  seat: [number, number];
  back: View;
  front: View;
  wheels: { key: string; x: number; r: number }[];
  fan?: [number, number];
  rope?: [number, number];
  flag: { x: number; y: number; mast: number; color: number };
  colors: number[];
};

export const RIGS: Record<RiderId, Rig> = {
  deco: {
    seat: [-30, -73],
    back: { key: "cart-deco-back", x: -110, y: -160, w: 230, h: 140 },
    front: { key: "cart-deco-front", x: -110, y: -160, w: 230, h: 140 },
    wheels: [
      { key: "wheel-mower", x: -58, r: 27 },
      { key: "wheel-bearing", x: 62, r: 17 },
    ],
    rope: [100, -108],
    flag: { x: -88, y: -100, mast: 128, color: 0xe8c27a },
    colors: [HEX.wood, HEX.woodDeep, HEX.tomato],
  },
  lina: {
    seat: [-22, -75],
    back: { key: "cart-lina-back", x: -180, y: -160, w: 290, h: 140 },
    front: { key: "cart-lina-front", x: -180, y: -160, w: 290, h: 140 },
    wheels: [
      { key: "wheel-caster", x: -58, r: 16 },
      { key: "wheel-caster", x: 64, r: 16 },
    ],
    fan: [-132, -104],
    flag: { x: -78, y: -100, mast: 132, color: HEX.steel },
    colors: [HEX.steel, HEX.mint, HEX.tomato],
  },
  bruno: {
    seat: [-24, -70],
    back: { key: "cart-bruno-back", x: -120, y: -210, w: 250, h: 190 },
    front: { key: "cart-bruno-front", x: -120, y: -210, w: 250, h: 190 },
    wheels: [
      { key: "wheel-neat", x: -58, r: 21 },
      { key: "wheel-neat", x: 62, r: 21 },
    ],
    flag: { x: -92, y: -194, mast: 54, color: HEX.white },
    colors: [HEX.sky, HEX.sunPale, HEX.tangerine],
  },
  mila: {
    seat: [-30, -95],
    back: { key: "cart-mila-back", x: -180, y: -270, w: 320, h: 250 },
    front: { key: "cart-mila-front", x: -130, y: -270, w: 270, h: 250 },
    wheels: [
      { key: "wheel-skate", x: -74, r: 13 },
      { key: "wheel-skate", x: 42, r: 13 },
      { key: "wheel-skate", x: -42, r: 13 },
      { key: "wheel-skate", x: 74, r: 13 },
    ],
    flag: { x: -92, y: -246, mast: 30, color: HEX.steel },
    colors: [HEX.white, HEX.plum500, HEX.bubblegum],
  },
};

type BodyPose = keyof (typeof RIDER_NECKS)["deco"];

const HAIRED = new Set(Object.keys(RIDER_HAIR));

export function artFiles(): { key: string; file: string; scale: number }[] {
  const out: { key: string; file: string; scale: number }[] = [];
  for (const key of Object.keys(RIDER_FRAMES)) out.push({ key, file: key, scale: ART_RES });
  for (const who of Object.keys(RIGS) as RiderId[]) {
    for (const e of EXPRESSIONS) {
      out.push({ key: `${who}-head-${e}`, file: `${who}-head-${e}`, scale: HEAD_TEX_SCALE });
      if (HAIRED.has(who)) out.push({ key: `${who}-face-${e}`, file: `${who}-face-${e}`, scale: HEAD_TEX_SCALE });
    }
    if (HAIRED.has(who)) out.push({ key: `${who}-hair`, file: `${who}-hair`, scale: HEAD_TEX_SCALE });
    out.push({ key: `cart-${who}-back`, file: `cart-${who}-back`, scale: ART_RES });
    out.push({ key: `cart-${who}-front`, file: `cart-${who}-front`, scale: ART_RES });
  }
  for (const w of ["wheel-mower", "wheel-bearing", "wheel-caster", "wheel-neat", "wheel-skate", "fan-blades"]) out.push({ key: w, file: w, scale: ART_RES });
  return out;
}

export type CartPose = {
  x: number;
  y: number;
  angle: number;
  speed: number;
  crouch: boolean;
  charge: number;
  air: boolean;
  spin: number;
  accel: number;
  bigAir: boolean;
  brace: boolean;
  paddling: boolean;
  distance: number;
  crash: number;
  time: number;
  countdown?: boolean;
  pitch?: number;
};

const POSE_LIFT = [0, 0, 38, 78];
const POSE_FACE: Expression[] = ["normal", "happy", "wow", "smug"];
const POSE_BODY: BodyPose[] = ["seat", "open", "stand", "fly"];

const HEAD_TEX_SCALE = ART_RES * HEAD_SCALE * 1.6;
const HEAD_ORIGIN = [(HEAD_ANCHOR[0] - HEAD_FRAME[0]) / HEAD_FRAME[2], (HEAD_ANCHOR[1] - HEAD_FRAME[1]) / HEAD_FRAME[3]] as const;
const HELMET_LIFT = 61;
const PADDLE_SWING = 0.4;

const FLAG_LEN = 92;
const FLAG_H = 36;
const FLAG_STEPS = 8;

function part(scene: Phaser.Scene, key: string) {
  const [x, y, w, h] = RIDER_FRAMES[key];
  return scene.add.image(0, 0, key).setOrigin(-x / w, -y / h).setScale(1 / ART_RES);
}

function setPart(img: Phaser.GameObjects.Image, key: string) {
  const [x, y, w, h] = RIDER_FRAMES[key];
  img.setTexture(key).setOrigin(-x / w, -y / h);
}

function frontKey(who: RiderId, body: BodyPose | "paddle", arm: ArmPose) {
  return body === "seat" || body === "open" || body === "paddle" ? `${who}-arm-${arm}` : `${who}-arm-${arm}-${body}`;
}

function bodyKey(who: RiderId, body: BodyPose) {
  return body === "seat" ? `${who}-body` : `${who}-body-${body}`;
}

function image(scene: Phaser.Scene, view: View) {
  const img = scene.add.image(0, 0, view.key);
  img.setOrigin(-view.x / view.w, -view.y / view.h);
  img.setScale(1 / ART_RES);
  return img;
}

type Flyer = { img: Phaser.GameObjects.Image; x: number; y: number; vx: number; vy: number; spin: number; home: () => { x: number; y: number; r: number } };

export class CartView {
  readonly who: RiderId;
  readonly rig: Rig;
  readonly back: Phaser.GameObjects.Container;
  readonly front: Phaser.GameObjects.Container;
  readonly rider: Phaser.GameObjects.Container;
  private readonly scene: Phaser.Scene;
  private readonly layer: Phaser.GameObjects.Layer;
  private readonly backImg: Phaser.GameObjects.Image;
  private readonly frontImg: Phaser.GameObjects.Image;
  private readonly wheels: Phaser.GameObjects.Image[];
  private readonly fan?: Phaser.GameObjects.Image;
  private readonly body: Phaser.GameObjects.Image;
  private readonly head: Phaser.GameObjects.Image;
  private readonly arm: Phaser.GameObjects.Image;
  private readonly rope?: Phaser.GameObjects.Graphics;
  private readonly leg: Phaser.GameObjects.Image;
  private readonly hair: Phaser.GameObjects.Image | null;
  private readonly cheer: Phaser.GameObjects.Image;
  private readonly headKey: "head" | "face";
  private readonly images: Phaser.GameObjects.Image[];
  private squashT = 1;
  private squashAmount = 0;
  private stretchT = 1;
  private crouchBlend = 0;
  private crashSpin = 0;
  private tilt = 0;
  private tiltVel = 0;
  private lag = 0;
  private lagVel = 0;
  private lastAngle = 0;
  private wobble = 0;
  private bent = 0;
  private spinBlend = 0;
  private faceOverride: { expr: Expression; left: number } | null = null;
  private armOverride: { pose: ArmPose; left: number } | null = null;
  private hold: { expr: Expression; pose: ArmPose } | null = null;
  private poseLevel = 0;
  private poseBlend = 0;
  private flyBlend = 0;
  private shownExpr: Expression | null = null;
  private shownArm: ArmPose | null = null;
  private shownBody: BodyPose | "paddle" | "cheer" | null = null;
  private shownFront = "";
  private flyers: Flyer[] = [];
  private helmet: Phaser.GameObjects.Image | null = null;
  private helmetOn = false;
  private pennant: Phaser.GameObjects.Graphics | null = null;
  private pennantOn = false;
  private crashing = false;
  private floor: ((x: number, near: number) => number) | null = null;
  private crashNear = 0;
  private readonly box = new Phaser.Geom.Rectangle();
  private readonly baseScale: number;
  private elapsed = 0;
  label?: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Layer, who: RiderId, opts: { alpha?: number; ghost?: boolean; scale?: number } = {}) {
    this.scene = scene;
    this.layer = layer;
    this.who = who;
    this.rig = RIGS[who];
    this.baseScale = opts.scale ?? 1;
    this.back = scene.add.container(0, 0);
    this.front = scene.add.container(0, 0);
    this.rider = scene.add.container(0, 0);
    this.backImg = image(scene, this.rig.back);
    this.back.add(this.backImg);
    if (this.rig.fan) {
      this.fan = scene.add.image(this.rig.fan[0], this.rig.fan[1], "fan-blades").setScale(1 / ART_RES);
      this.back.add(this.fan);
    }
    this.frontImg = image(scene, this.rig.front);
    this.front.add(this.frontImg);
    this.wheels = this.rig.wheels.map((w) => scene.add.image(w.x, -w.r, w.key).setScale(1 / ART_RES));
    this.front.add(this.wheels);
    if (this.rig.rope) {
      this.rope = scene.add.graphics();
      layer.add(this.rope);
    }
    this.headKey = HAIRED.has(who) ? "face" : "head";
    const reach = RIDER_FRAMES[`${who}-leg`];
    this.leg = part(scene, `${who}-leg`).setPosition(RIDER_HIPS[who][0], -this.rig.seat[1] - reach[1] - reach[3]).setVisible(false);
    this.hair = HAIRED.has(who) ? scene.add.image(0, 0, `${who}-hair`).setScale(HEAD_SCALE / HEAD_TEX_SCALE) : null;
    if (this.hair) {
      const [hx, hy, hw, hh] = RIDER_HAIR[who]!;
      this.hair.setOrigin((HEAD_ANCHOR[0] - hx) / hw, (HEAD_ANCHOR[1] - hy) / hh);
    }
    this.body = part(scene, `${who}-body`);
    this.head = scene.add.image(0, 0, `${who}-${this.headKey}-normal`).setOrigin(HEAD_ORIGIN[0], HEAD_ORIGIN[1]).setScale(HEAD_SCALE / HEAD_TEX_SCALE);
    this.arm = part(scene, `${who}-arm-steer`);
    this.cheer = part(scene, `${who}-cheer`).setVisible(false);
    this.rider.add([this.leg, ...(this.hair ? [this.hair] : []), this.body, this.head, this.arm, this.cheer]);
    this.images = [this.backImg, this.frontImg, ...this.wheels, this.leg, ...(this.hair ? [this.hair] : []), this.body, this.head, this.arm, this.cheer, ...(this.fan ? [this.fan] : [])];
    layer.add(this.back);
    layer.add(this.rider);
    layer.add(this.front);
    if (opts.ghost) for (const img of this.images) img.setTintFill(0xffffff);
    this.setAlpha(opts.alpha ?? 1);
  }

  setDepth(depth: number) {
    this.back.setDepth(depth);
    this.rider.setDepth(depth + 0.1);
    this.front.setDepth(depth + 0.2);
    this.rope?.setDepth(depth + 0.3);
  }

  setVisible(visible: boolean) {
    this.back.setVisible(visible);
    this.front.setVisible(visible);
    this.rider.setVisible(visible);
    this.rope?.setVisible(visible);
    this.label?.setVisible(visible);
  }

  setAlpha(alpha: number) {
    this.back.setAlpha(alpha);
    this.front.setAlpha(alpha);
    this.rider.setAlpha(alpha);
    this.rope?.setAlpha(alpha);
  }

  land(strength: number) {
    this.squashT = 0;
    this.squashAmount = Math.min(1, strength);
    this.tiltVel += 5 * strength;
  }

  rough(strength: number) {
    this.land(strength);
    this.wobble = 0.24 * Math.min(1, strength + 0.4);
    this.bent = 1;
  }

  takeoff(power: number) {
    this.stretchT = 0;
    this.tiltVel -= 3 + power * 4;
  }

  setDusty(on: boolean) {
    for (const img of this.images) {
      if (on) img.setTint(0xe9e4da);
      else img.clearTint();
    }
  }

  setHelmet(on: boolean) {
    if (on && !this.helmet && this.scene.textures.exists("f-melancia-capacete")) {
      this.helmet = this.scene.add.image(0, 0, "f-melancia-capacete").setOrigin(0.5, 0.8).setScale(0.8);
      this.rider.add(this.helmet);
    }
    this.helmetOn = on;
    this.helmet?.setVisible(on);
  }

  setFloor(floor: (x: number, near: number) => number) {
    this.floor = floor;
  }

  private sink(objects: readonly Phaser.GameObjects.GameObject[]) {
    if (!this.floor) return 0;
    let lift = 0;
    for (const o of objects) {
      const img = o as Phaser.GameObjects.Image;
      if (!img.visible || typeof img.getBounds !== "function") continue;
      const b = img.getBounds(this.box);
      lift = Math.max(lift, b.bottom - this.floor(b.centerX, this.crashNear));
    }
    return lift;
  }

  setPennant(on: boolean) {
    this.pennantOn = on;
    if (on && !this.pennant) {
      this.pennant = this.scene.add.graphics();
      this.back.addAt(this.pennant, 0);
    }
    this.pennant?.setVisible(on && !this.crashing);
  }

  private drawPennant(speedK: number, time: number) {
    const g = this.pennant;
    if (!g) return;
    g.clear();
    const { x: mx, y: my, mast, color } = this.rig.flag;
    const top = my - mast;
    const freq = 6 + speedK * 14;
    const amp = 9 - speedK * 5;
    const upper: Phaser.Math.Vector2[] = [];
    const lower: Phaser.Math.Vector2[] = [];
    for (let i = 0; i <= FLAG_STEPS; i += 1) {
      const k = i / FLAG_STEPS;
      const wave = Math.sin(time * freq - i * 0.85) * amp * k;
      const droop = (1 - speedK) * 26 * k * k;
      const x = mx - 4 - FLAG_LEN * k * (1 - (1 - speedK) * 0.12);
      upper.push(new Phaser.Math.Vector2(x, top + wave + droop));
      lower.push(new Phaser.Math.Vector2(x, top + FLAG_H * (1 - k) + wave + droop));
    }
    g.lineStyle(10, HEX.ink, 1);
    g.lineBetween(mx, my, mx, top - 6);
    g.lineStyle(4, color, 1);
    g.lineBetween(mx, my - 3, mx, top - 4);
    const shape = [...upper, ...lower.slice(0, -1).reverse()];
    g.fillStyle(HEX.sun, 1);
    g.fillPoints(shape, true);
    g.lineStyle(3.5, HEX.paper, 0.85);
    g.strokePoints(upper.slice(0, -2).map((p, i) => new Phaser.Math.Vector2(p.x, p.y + 7 * (1 - i / FLAG_STEPS))), false);
    g.lineStyle(5, HEX.ink, 1);
    g.strokePoints(shape, true, true);
    g.fillStyle(HEX.ink, 1);
    g.fillCircle(mx, top - 8, 10);
    g.fillStyle(HEX.sun, 1);
    g.fillCircle(mx, top - 8, 6);
  }

  setPose(level: number) {
    this.poseLevel = level;
  }

  setHold(expr: Expression | null, pose: ArmPose = "steer") {
    this.hold = expr ? { expr, pose } : null;
  }

  react(kind: Reaction) {
    const face = (expr: Expression, left: number) => (this.faceOverride = { expr, left });
    const arm = (pose: ArmPose, left: number) => (this.armOverride = { pose, left });
    switch (kind) {
      case "go":
        face("happy", 0.7);
        arm("grip", 0.4);
        break;
      case "perfect":
        face("happy", 0.8);
        arm("up", 0.5);
        break;
      case "ok":
        face("panic", 0.45);
        arm("flail", 0.45);
        break;
      case "hit":
        face("wow", 0.5);
        break;
      case "recover":
        face("dizzy", 0.9);
        break;
      case "passed":
        face("smug", 1);
        break;
      case "passedBy":
        face("sad", 0.8);
        break;
      case "win":
        this.hold = { expr: "happy", pose: "up" };
        break;
      case "lose":
        this.hold = { expr: "sad", pose: "steer" };
        break;
      case "prep":
        break;
      case "crash":
        break;
    }
  }

  private setFace(expr: Expression) {
    if (expr === this.shownExpr) return;
    this.shownExpr = expr;
    this.head.setTexture(`${this.who}-${this.headKey}-${expr}`);
  }

  private setRig(body: BodyPose | "paddle" | "cheer", pose: ArmPose) {
    this.shownArm = pose;
    const cheering = body === "cheer";
    if (body !== this.shownBody) {
      this.shownBody = body;
      this.cheer.setVisible(cheering);
      for (const img of [this.body, this.head, this.arm, ...(this.hair ? [this.hair] : [])]) img.setVisible(!cheering);
      this.leg.setVisible(body === "paddle");
      if (!cheering) {
        setPart(this.body, body === "paddle" ? `${this.who}-body-paddle` : bodyKey(this.who, body));
        const [nx, ny] = RIDER_NECKS[this.who][body];
        this.head.setPosition(nx, ny);
        this.hair?.setPosition(nx, ny);
      }
    }
    if (cheering) return;
    const front = frontKey(this.who, body, pose);
    if (front !== this.shownFront) {
      this.shownFront = front;
      setPart(this.arm, front);
    }
  }

  private startCrash(x: number, y: number, angle: number, speed: number) {
    this.crashing = true;
    this.crashNear = y;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const make = (tex: string, lx: number, ly: number, view?: View, scale = 1 / ART_RES) => {
      const img = this.scene.add.image(0, 0, tex).setScale(scale * this.baseScale);
      if (view) img.setOrigin(-view.x / view.w, -view.y / view.h);
      this.layer.add(img);
      img.setDepth(this.front.depth + 0.5);
      const wx = x + lx * cos - ly * sin;
      const wy = y + lx * sin + ly * cos;
      return { img, x: wx, y: wy };
    };
    const back = make(this.rig.back.key, 0, 0, this.rig.back);
    this.backImg.setVisible(false);
    if (this.fan) this.fan.setVisible(false);
    this.pennant?.setVisible(false);
    const w = this.rig.wheels[1];
    const wheel = make(w.key, w.x, -w.r);
    this.wheels[1].setVisible(false);
    const vx = Math.max(250, speed * 0.45);
    this.flyers = [
      { ...back, vx: vx * 0.8, vy: -700, spin: -7, home: () => this.homeOf(0, 0) },
      { ...wheel, vx: vx * 1.2, vy: -420, spin: 14, home: () => this.homeOf(w.x, -w.r) },
    ];
  }

  private homeOf(lx: number, ly: number) {
    const a = this.front.rotation;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return { x: this.front.x + lx * c - ly * s, y: this.front.y + lx * s + ly * c, r: a };
  }

  private updateFlyers(dt: number, crash: number) {
    const back = crash > 0.72;
    for (const f of this.flyers) {
      if (back) {
        const h = f.home();
        const k = Math.min(1, dt * 14);
        f.x += (h.x - f.x) * k;
        f.y += (h.y - f.y) * k;
        f.img.rotation += (h.r - f.img.rotation) * k;
      } else {
        f.vy += 1900 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vx *= 1 - Math.min(1, dt * 1.5);
        f.img.rotation += f.spin * dt;
      }
      f.img.setPosition(f.x, f.y);
      const lift = back ? 0 : this.sink([f.img]);
      if (lift > 0) {
        f.y -= lift;
        f.img.setY(f.y);
        if (f.vy > 0) f.vy = -f.vy * 0.3;
        f.vx *= 0.8;
        f.spin *= 0.6;
      }
    }
  }

  private endCrash() {
    this.crashing = false;
    for (const f of this.flyers) f.img.destroy();
    this.flyers = [];
    this.backImg.setVisible(true);
    this.fan?.setVisible(true);
    this.pennant?.setVisible(this.pennantOn);
    this.wheels[1].setVisible(true);
  }

  update(input: CartPose, dt: number) {
    this.elapsed += dt;
    let pose = input;
    if (input.pitch) {
      const pivot = input.pitch < 0 ? this.rig.wheels[0].x : Math.max(...this.rig.wheels.map((w) => w.x));
      const ca = Math.cos(input.angle);
      const sa = Math.sin(input.angle);
      const px = input.x + pivot * ca;
      const py = input.y + pivot * sa;
      const na = input.angle + input.pitch;
      pose = { ...input, x: px - pivot * Math.cos(na), y: py - pivot * Math.sin(na), angle: na };
    }
    const crashing = pose.crash > 0;
    if (crashing && this.poseLevel > 0) this.poseLevel = 0;
    this.poseBlend += (POSE_LIFT[this.poseLevel] - this.poseBlend) * Math.min(1, dt * 12);
    this.flyBlend += ((this.poseLevel === 3 ? 1 : 0) - this.flyBlend) * Math.min(1, dt * 8);
    if (crashing && !this.crashing) this.startCrash(pose.x, pose.y, pose.angle, pose.speed);
    if (!crashing && this.crashing) this.endCrash();
    if (this.crashing) this.updateFlyers(dt, pose.crash);
    this.squashT = Math.min(1, this.squashT + dt / 0.22);
    this.stretchT = Math.min(1, this.stretchT + dt / 0.16);
    const crouchTarget = this.poseLevel > 0 ? 0 : pose.crouch || (pose.air && Math.abs(pose.spin) > 2.5) || pose.brace ? 1 : 0;
    this.crouchBlend += (crouchTarget - this.crouchBlend) * Math.min(1, dt * 16);
    this.spinBlend += ((Math.abs(pose.spin) > 2.5 ? 1 : 0) - this.spinBlend) * Math.min(1, dt * 10);
    const squash = Math.sin((1 - this.squashT) * Math.PI) * (1 - this.squashT) * this.squashAmount;
    const stretch = (1 - this.stretchT) * (1 - this.stretchT);
    const suspension = this.crouchBlend * 0.05;
    const sy = (1 - squash * 0.34 + stretch * 0.14 - suspension) * this.baseScale;
    const sx = (1 + squash * 0.2 - stretch * 0.08 + suspension * 0.4) * this.baseScale;
    if (crashing) this.crashSpin += dt * 13 * Math.max(0.15, 1 - pose.crash);
    else this.crashSpin = 0;
    this.wobble *= Math.max(0, 1 - dt * 3);
    this.bent = Math.max(0, this.bent - dt * 1.3);
    const rock = this.wobble * Math.sin(pose.time * 24);
    const tumble = crashing ? Math.sin(Math.min(1, pose.crash * 1.3) * Math.PI) * 0.9 + this.crashSpin * 0.2 * (pose.crash < 0.72 ? 1 : 0) : 0;
    const angle = pose.angle + tumble + rock;
    let dA = angle - this.lastAngle;
    while (dA > Math.PI) dA -= Math.PI * 2;
    while (dA < -Math.PI) dA += Math.PI * 2;
    this.lastAngle = angle;
    if (!crashing && dt > 0 && Math.abs(dA) < 0.6) this.lag -= dA * 0.55;
    const speedK = Math.min(1, pose.speed / 2200);
    const tiltTarget = this.crouchBlend * 0.36 - Math.max(-0.25, Math.min(0.25, pose.accel * 0.18)) - speedK * 0.08;
    const springSteps = Math.ceil(dt * 40);
    const h = springSteps > 0 ? dt / springSteps : 0;
    for (let i = 0; i < springSteps; i += 1) {
      this.lagVel += (-this.lag * 140 - this.lagVel * 14) * h;
      this.lag += this.lagVel * h;
      this.tiltVel += ((tiltTarget - this.tilt) * 90 - this.tiltVel * 11) * h;
      this.tilt += this.tiltVel * h;
    }
    let cy = pose.y + this.crouchBlend * 3;
    for (const c of [this.back, this.front]) {
      c.setPosition(pose.x, cy);
      c.setRotation(angle);
      c.setScale(sx, sy);
    }
    if (crashing) {
      const lift = this.sink(this.front.list);
      if (lift > 0) {
        cy -= lift;
        this.back.setY(cy);
        this.front.setY(cy);
      }
    }
    const spin = pose.distance / 22;
    this.rig.wheels.forEach((w, i) => {
      const img = this.wheels[i];
      img.setRotation((spin * 22) / w.r);
      const bend = i === 1 ? this.bent : 0;
      img.setScale((1 - bend * 0.28 * (0.5 + 0.5 * Math.sin(pose.time * 30))) / ART_RES, 1 / ART_RES);
    });
    if (this.fan) this.fan.setRotation(this.fan.rotation + dt * (4 + pose.speed / 90));
    if (this.pennantOn && !this.crashing) this.drawPennant(speedK, pose.time);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const seatX = this.rig.seat[0] * sx;
    const seatY = this.rig.seat[1] * sy;
    let rx = pose.x + seatX * cos - seatY * sin;
    let ry = cy + seatX * sin + seatY * cos;
    let rr = angle + this.tilt + this.lag;
    if (pose.countdown) ry += Math.abs(Math.sin(pose.time * 7)) * -4;
    if (pose.charge >= 1 && pose.crouch && !pose.air) rx += Math.sin(pose.time * 70) * 1.6;
    if (this.poseBlend > 0.5 && !crashing) {
      rx += this.poseBlend * Math.sin(angle);
      ry -= this.poseBlend * Math.cos(angle);
      const k = this.poseBlend / POSE_LIFT[3];
      rr += this.flyBlend * 1.2 - (1 - this.flyBlend) * k * 0.32 + Math.sin(pose.time * 9) * 0.04 * k;
    }
    if (crashing) {
      const u = pose.crash;
      const arc = Math.sin(Math.min(1, u * 1.25) * Math.PI);
      const back = u > 0.76 ? (u - 0.76) / 0.24 : 0;
      const hop = back > 0 ? Math.sin(back * Math.PI) * 70 : 0;
      rx += Math.min(1, u * 1.3) * 190 * (1 - back);
      ry += (-arc * 170 + Math.min(1, u * 1.3) * 30) * (1 - back) - hop;
      rr = angle + this.crashSpin * 1.1 * (1 - back);
    }
    this.rider.setPosition(rx, ry);
    this.rider.setRotation(rr);
    this.rider.setScale(sx, sy);
    if (crashing) {
      const lift = this.sink(this.rider.list);
      if (lift > 0) this.rider.setY(ry - lift);
    }
    if (this.faceOverride) {
      this.faceOverride.left -= dt;
      if (this.faceOverride.left <= 0) this.faceOverride = null;
    }
    if (this.armOverride) {
      this.armOverride.left -= dt;
      if (this.armOverride.left <= 0) this.armOverride = null;
    }
    let expr: Expression = "normal";
    let arm: ArmPose = "steer";
    if (crashing) {
      expr = pose.crash > 0.76 ? "dizzy" : "panic";
      arm = pose.crash > 0.76 ? "steer" : "flail";
    } else if (this.hold) {
      expr = this.hold.expr;
      arm = this.hold.pose;
    } else if (this.poseLevel > 0) {
      expr = POSE_FACE[this.poseLevel];
      arm = "up";
    } else if (pose.air) {
      expr = pose.brace ? "strain" : this.spinBlend > 0.5 ? "wow" : pose.bigAir ? "happy" : "wow";
      arm = pose.bigAir && this.spinBlend < 0.5 && !pose.brace ? "up" : "steer";
    } else if (pose.crouch) {
      expr = "strain";
      arm = "grip";
    } else if (pose.speed > 2000) {
      expr = "happy";
    }
    if (!crashing && !this.hold && this.poseLevel === 0 && this.faceOverride) expr = this.faceOverride.expr;
    if (!crashing && !this.hold && this.poseLevel === 0 && this.armOverride) arm = this.armOverride.pose;
    let body: BodyPose | "paddle" | "cheer" = this.crouchBlend > 0.5 ? "tuck" : "seat";
    if (crashing) body = pose.crash > 0.76 ? "seat" : "tumble";
    else if (this.hold?.pose === "up") body = "cheer";
    else if (this.poseLevel > 0) body = POSE_BODY[this.poseLevel];
    if (body === "seat" && arm === "up") body = "open";
    if (body === "seat" && pose.paddling && !crashing) body = "paddle";
    this.setFace(expr);
    this.setRig(body, arm);
    const neckTurn = body === "cheer" ? 0 : RIDER_NECKS[this.who][body === "paddle" ? "seat" : body][2];
    const headTurn = neckTurn - speedK * 0.12 + Math.sin(pose.time * (12 + speedK * 26)) * speedK * 0.05 + (crashing ? Math.sin(pose.time * 20) * 0.3 : 0);
    this.head.setRotation(headTurn);
    this.hair?.setRotation(headTurn);
    if (this.helmet) {
      this.helmet.setVisible(this.helmetOn && body !== "cheer");
      if (this.helmet.visible) this.helmet.setPosition(this.head.x + Math.sin(headTurn) * HELMET_LIFT, this.head.y - Math.cos(headTurn) * HELMET_LIFT).setRotation(headTurn);
    }
    if (body === "paddle") {
      const phase = Math.sin(pose.time * 14);
      this.leg.setRotation(PADDLE_SWING * (0.75 - phase));
    }
    if (this.rope && this.rig.rope) {
      this.rope.clear();
      const hand = RIDER_HANDS[this.shownFront];
      if (!crashing && hand && (this.shownArm === "steer" || this.shownArm === "grip")) {
        const [px, py] = this.rig.rope;
        const ax = px * sx;
        const ay = py * sy;
        const fx = pose.x + ax * cos - ay * sin;
        const fy = cy + ax * sin + ay * cos;
        const ra = Math.cos(rr);
        const rs = Math.sin(rr);
        const hx0 = hand[0] * sx;
        const hy0 = hand[1] * sy;
        const hx = rx + hx0 * ra - hy0 * rs;
        const hy = ry + hx0 * rs + hy0 * ra;
        this.rope.lineStyle(7, HEX.ink, 1);
        this.rope.beginPath();
        this.rope.moveTo(fx, fy);
        this.rope.lineTo(hx, hy);
        this.rope.strokePath();
        this.rope.lineStyle(3, 0xe8c27a, 1);
        this.rope.beginPath();
        this.rope.moveTo(fx, fy);
        this.rope.lineTo(hx, hy);
        this.rope.strokePath();
      }
    }
  }

  destroy() {
    for (const f of this.flyers) f.img.destroy();
    this.back.destroy();
    this.front.destroy();
    this.rider.destroy();
    this.rope?.destroy();
    this.label?.destroy();
  }
}
