import * as Phaser from "phaser";
import { BALLOON_FONT, speechBalloon } from "../../kit/ui";
import type { RaceCopy } from "../copy";
import { BAG_SHIFTS, BAG_SWING, bagPhase } from "../sim/antena";
import type { AntenaSet, ArlindoSet, ArraiaSet, ChristmasSet, Course, FeiraSet } from "../sim/course";
import { heightAt, obstacleActive, type Obstacle } from "../sim/track";
import { CastPlanner, type Extra } from "./cast";
import { MIXER_X } from "./antena";
import { CIDINHA, feiraVendors, plankRamp, type FeiraVendor } from "./feira";
import { BLINK_HZ, BLINKERS, christmasCrowd, drawSanta, HOUSE_TINT, SANTA_ART, TWINKLES, type CrowdPerson } from "./christmas";
import { BAND_KEYS, bonfireSpots, CROWD_TINT, DANCER_KEYS, DECOR_TINT, festaPeople, FINISH_FANS, FIRE_ART, fireCast, type FireCast, KID_UNIT, PEOPLE_RES, stageSpot, standsSeats } from "./arraia";
import { campinhoSpots, FIELD_KIDS, floodlight } from "./campinho";
import { NEIGHBORS, SAMPLE_RES, type KiteSpot, type Resident, type SampleSpots } from "./sample";
import { BLEACHER_ROWS, BLEACHER_SEATS, BLEACHER_W, LANE_OFFSETS, LANES, STALL_W, STREET_SPOTS, VENDOR_SPOTS, type Builder, type Zone } from "./terrain";
import { CSS, HEX } from "@/games/kit/colors";
import { leanGraphics } from "./leanGraphics";
import { fillOval } from "./tris";

type Actor = {
  x: number;
  root: Phaser.GameObjects.Container;
  reset: () => void;
  update: (dt: number, t: number, px: number, speed: number) => void;
};

type Shout = { root: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; text: Phaser.GameObjects.Text; x: number; w: number; h: number; k: number; shift: number };

const CALL_LIFE = 1.9;
const CALL_POP = 0.32;
const CALL_WRAP = 400;
const CALL_LINE = 6;
const CALL_SHADOW = { x: 7, y: 9 };

const CALL_TONES: Record<string, { win: number; lose: number }> = {
  arlindo: { win: 0xf2a93b, lose: 0xfbe6c4 },
  feira: { win: HEX.tomato, lose: 0xffdcd4 },
  antena: { win: 0x43b864, lose: 0xd8f2df },
  arraia: { win: HEX.tangerine, lose: HEX.sunPale },
  christmas: { win: HEX.tomato, lose: 0xd8f2df },
  default: { win: HEX.sun, lose: HEX.paper },
};

function burstPoints(rx: number, ry: number) {
  const n = 15;
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 1 + ((i * 7) % 5) * 0.03 : 0.74;
    return new Phaser.Math.Vector2(Math.cos(a) * rx * r, Math.sin(a) * ry * r);
  });
}

function sparkle(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, fill: number) {
  const pts = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.32;
    return new Phaser.Math.Vector2(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  });
  g.fillStyle(fill, 1);
  g.fillPoints(pts, true);
  g.lineStyle(3, HEX.ink, 1);
  g.strokePoints(pts, true, true);
}

function drawBurst(g: Phaser.GameObjects.Graphics, rx: number, ry: number, fill: number) {
  const pts = burstPoints(rx, ry);
  g.fillStyle(HEX.ink, 1);
  g.fillPoints(pts.map((p) => new Phaser.Math.Vector2(p.x + CALL_SHADOW.x, p.y + CALL_SHADOW.y)), true);
  g.fillStyle(fill, 1);
  g.fillPoints(pts, true);
  g.fillStyle(0xffffff, 0.22);
  g.fillEllipse(-rx * 0.2, -ry * 0.38, rx * 1.1, ry * 0.5);
  g.lineStyle(CALL_LINE, HEX.ink, 1);
  g.strokePoints(pts, true, true);
  sparkle(g, -rx - 14, -ry * 0.45, 15, HEX.white);
  sparkle(g, rx + 12, -ry * 0.7, 12, HEX.sun);
  sparkle(g, rx * 0.78, ry + 8, 10, HEX.white);
  return { w: rx * 2 + 60, h: ry * 2 + 20 };
}

function drawBalloon(g: Phaser.GameObjects.Graphics, w: number, h: number, fill: number, size: number) {
  speechBalloon(g, -w / 2, -h / 2, w, h, { x: -w * 0.3, y: h / 2 + 30 }, { k: size / BALLOON_FONT, fill, ink: HEX.ink });
  return { w, h: h + 34 };
}

const BAG_SCALE = 0.75;
const BAG_LIFT = 6;

const CAT_PERCH = -148.5;
const CAT_FEET = { "cat-sleep": 64 / 70, "cat-scared": 96.25 / 100 } as const;

const VENDORS = [
  { id: "lady", idle: "lunch-lady", angry: "lunch-lady-angry", height: 228 },
  { id: "cook", idle: "x-cook", angry: "x-cook-huff", height: 240 },
];

function heightOf(scene: Phaser.Scene, key: string) {
  return scene.textures.get(key).getSourceImage().height || 200;
}

export class Ambient {
  bubbleMin = 0;
  bubbleTop = -Infinity;
  callY = 0;
  avoid: Phaser.Geom.Rectangle[] = [];
  private bubbles: Shout[] = [];
  private readonly b: Builder;
  private readonly layer: Phaser.GameObjects.Layer;
  private readonly copy: RaceCopy;
  private readonly actors: Actor[] = [];
  private readonly fans: { img: Phaser.GameObjects.Image; keys: [string, string]; cheer: number; x: number; base: number; phase: number; jump: number }[] = [];
  private lights: Phaser.GameObjects.Graphics | null = null;
  private lit = 0;
  private finishMascot: Phaser.GameObjects.Image | null = null;
  private finishBase = 0;
  private stage = { right: 0, roof: 0 };
  private call: { root: Phaser.GameObjects.Container; w: number; h: number; win: boolean; scale: number; life: number } | null = null;
  private readonly trackId: string;
  private finishJump = 0;
  private readonly cast = new CastPlanner(3800);
  private flockState: ((clean: boolean) => void) | null = null;

  private jetState: (() => void) | null = null;
  private readonly cheers: ((x: number, power: number) => void)[] = [];

  step = 0;
  lead = -Infinity;
  racers: number[] = [-Infinity, -Infinity, -Infinity, -Infinity];

  constructor(b: Builder, layer: Phaser.GameObjects.Layer, track: Course, zones: Zone[], copy: RaceCopy) {
    this.b = b;
    this.layer = layer;
    this.copy = copy;
    this.trackId = track.id;
    if (track.set?.kind === "antena") {
      this.hill(track, track.set);
      if (b.sampleSpots) this.neighbors(b.sampleSpots);
      for (const r of b.sampleSpots?.residents ?? []) this.dweller(r);
      for (const k of b.sampleSpots?.kites ?? []) this.kite(k);
      for (const x of b.sampleSpots?.lines ?? []) this.clothes(x);
      this.finish(track);
      this.campinho(track, b.sampleSpots);
      this.start(track);
      return;
    }
    if (track.set?.kind === "arraia") {
      for (const seat of standsSeats(this.b, track)) this.fan(seat.x, seat.y, seat.who, seat.depth, CROWD_TINT, 9);
      for (const p of festaPeople(this.b, track)) {
        if (p.kind === "fan") this.fan(p.x, p.y ?? this.b.backY(p.x) + 8, p.who, p.depth, DECOR_TINT, 7);
        else this.stroll(p.x, p.range, p.who, p.rate, p.speed, p.depth, DECOR_TINT);
      }
      this.quadrilha(track, track.set);
      this.bonfires(track);
      this.fireStretch(track);
      this.festaStage(track);
      FINISH_FANS.forEach((who, i) => {
        const x = track.finish - 1040 + i * 150;
        this.fan(x, this.b.backY(x) + 8, who, -4, CROWD_TINT, 14);
      });
      this.start(track);
      return;
    }
    if (track.set?.kind === "christmas") {
      this.santa(track, track.set);
      this.snow(track, track.set);
      this.twinkle();
      this.blink();
      for (const p of christmasCrowd(this.b, track)) {
        if (p.act === "walk") this.stroll(p.x, p.range, p.who, 2.4, 46, p.depth, HOUSE_TINT, p.lift);
        else this.lively(p);
      }
      this.finish(track);
      this.start(track);
      return;
    }
    if (track.set?.kind === "feira") {
      this.market(track, track.set);
      if (b.sampleSpots) this.neighbors(b.sampleSpots);
      this.finish(track);
      this.start(track);
      return;
    }
    if (track.set?.kind === "arlindo") {
      const set = track.set;
      this.dog(set.dog);
      this.b.taken.push([set.dog - 90, set.dog + 130]);
      this.resident(set.house);
      this.cat(set.cat);
      this.hose(track, set);
      this.truck(track, set);
      if (b.sampleSpots) this.neighbors(b.sampleSpots);
      this.finish(track);
      this.start(track);
      return;
    }
    const z = (key: Zone["key"]) => zones.find((q) => q.key === key)!;
    const street = z("street");
    const market = z("market");
    const works = z("works");
    const take = (x0: number, x1: number) => this.b.taken.push([x0, x1]);
    this.dog(street.x0 + 6000);
    this.resident(street.x0 + STREET_SPOTS.resident);
    this.cat(street.x0 + STREET_SPOTS.cat);
    take(street.x0 + 5910, street.x0 + 6130);
    take(street.x0 + STREET_SPOTS.resident - 190, street.x0 + STREET_SPOTS.resident + 190);
    take(street.x0 + STREET_SPOTS.cat - 140, street.x0 + STREET_SPOTS.cat + 140);
    for (const x of b.sample ? [market.x0 + 3000] : [street.x0 + 4200, street.x0 + 9600, market.x0 + 3000]) {
      this.clothes(x);
      take(x - 220, x + 225);
    }
    VENDOR_SPOTS.forEach((v, i) => this.vendor(market.x0 + v, i));
    this.chickens(market.x0 + 5600);
    take(market.x0 + 5600 - 260, market.x0 + 5600 + 70);
    for (const x of [market.x0 + 2200, works.x0 + 2600, works.x0 + 7400]) {
      this.spinner(x);
      take(x - 100, x + 110);
    }
    this.mixer(works.x0 + 4600);
    take(works.x0 + 4600 - 120, works.x0 + 4600 + 120);
    for (const x of b.sample ? [works.x0 + 900] : [street.x0 + 7400, works.x0 + 900]) {
      this.crowd(x, 3);
      take(x - 70, x + 250);
    }
    if (b.sampleSpots) this.neighbors(b.sampleSpots);
    this.finish(track);
    for (const x of this.b.bleachers) this.bleacher(x);
    for (const x of this.b.crowds) this.crowd(x, 3);
    this.start(track);
  }

  private market(track: Course, set: FeiraSet) {
    for (const v of feiraVendors(track)) this.feirante(v);
    this.cidinha(track, set);
    this.pigeons(track, set);
  }

  private feirante(v: FeiraVendor) {
    this.lively({ who: v.who, x: v.x, y: null, depth: -11.6, act: v.act, lift: 0, range: 0 }, null);
    this.b.taken.push([v.x - 90, v.x + 90]);
    const call = v.call?.(this.copy);
    if (!call) return;
    const top = this.b.backY(v.x) + 8 - v.who.height - 24;
    const root = this.add(this.b.scene.add.container(0, 0));
    let done = false;
    this.actors.push({
      x: v.x,
      root,
      reset: () => {
        done = false;
      },
      update: (_dt, _t, px) => {
        if (done || px < v.x - 900 || px > v.x) return;
        done = true;
        this.bubble(call, v.x, top, 30);
      },
    });
  }

  private cidinha(track: Course, set: FeiraSet) {
    const s = this.b.scene;
    const road = track.surfaces[0];
    const x0 = set.cidinha;
    const rp = set.trolley;
    const base = this.b.backY(x0) + 8;
    const root = this.add(s.add.container(0, 0));
    root.setDepth(-11.5);
    const lady = s.add.image(x0, base, CIDINHA.idle).setOrigin(0.5, 1);
    lady.setScale(CIDINHA.height / heightOf(s, CIDINHA.idle));
    root.add(lady);
    const tex = heightOf(s, "f-carrinho-feira");
    const trolley = this.add(s.add.image(x0 + 100, base, "f-carrinho-feira").setOrigin(0.5, 1 - (10 * SAMPLE_RES) / tex));
    trolley.setScale(118 / (tex - 20 * SAMPLE_RES));
    const ramp = this.add(plankRamp(s, track));
    ramp.setDepth(2.6);
    const spillX = rp.x1 + 150;
    const spillY = this.b.backY(spillX) + 8;
    const tipTex = heightOf(s, "f-carrinho-tombado");
    const tipped = this.add(s.add.image(spillX, spillY, "f-carrinho-tombado").setOrigin(0.5, 1 - (10 * SAMPLE_RES) / tipTex));
    tipped.setScale((118 / (tex - 20 * SAMPLE_RES)) * 0.92).setDepth(-11.4).setVisible(false);
    let tumble = 0;
    this.b.taken.push([x0 - 90, x0 + 170]);
    let state: "wait" | "roll" | "tipped" = "wait";
    let tx = x0 + 100;
    let tv = 0;
    let shout = 0;
    const home = () => {
      state = "wait";
      tx = x0 + 100;
      tv = 0;
      shout = 0;
      trolley.setVisible(true).setPosition(tx, base).setRotation(0).setDepth(-11.4);
      tipped.setVisible(false);
      tumble = 0;
      lady.setTexture(CIDINHA.idle);
    };
    home();
    this.actors.push({
      x: (x0 + rp.x1) / 2,
      root,
      reset: home,
      update: (dt, t, px, speed) => {
        const front = Math.max(px, this.lead);
        if (state === "wait" && front > x0 - 320) {
          state = "roll";
          tv = 260;
          shout = 2.2;
          this.bubble(this.copy.cidinha, x0, base - CIDINHA.height - 40, 32);
        }
        if (state === "roll") {
          tv = Math.min(2600, Math.max(tv + 750 * dt, front > tx - 700 ? speed * 1.25 : 0));
          tx += tv * dt;
          const y = heightAt(road, tx) + LANES.bruno + 2;
          const tilt = Math.atan2(heightAt(road, tx + 40) - heightAt(road, tx - 40), 80);
          trolley.setPosition(tx, y).setRotation(tilt + Math.sin(t * 30) * 0.04).setDepth(4.7);
          if (tx >= rp.x0 - 20 || front > rp.x0 - 260) {
            state = "tipped";
            trolley.setVisible(false);
            tipped.setVisible(true);
            tumble = 1;
          }
        }
        if (tumble > 0) {
          tumble = Math.max(0, tumble - dt * 3.5);
          tipped.setPosition(spillX - tumble * 120, spillY - Math.sin(tumble * Math.PI) * 46).setRotation(-tumble * 1.4);
        }
        if (shout > 0) {
          shout = Math.max(0, shout - dt);
          lady.setTexture(shout > 0 && Math.floor(t * 6) % 2 === 0 ? CIDINHA.cheer : CIDINHA.idle);
        }
      },
    });
  }

  private pigeons(track: Course, set: FeiraSet) {
    const s = this.b.scene;
    const road = track.surfaces[0];
    const f = set.flock;
    const root = this.add(s.add.container(0, 0));
    const lanes = [0, -30, -58, -86, -114];
    const depths = [7.5, 6.6, 5.9, 5.4, 4.9];
    const birds: { img: Phaser.GameObjects.Image; x: number; y: number; lane: number; vx: number; vy: number; phase: number; home: number }[] = [];
    for (let k = 0; k < 12; k += 1) {
      const lane = k % lanes.length;
      const x = f.x0 + 50 + ((k * 211) % (f.x1 - f.x0 - 100));
      const img = this.add(s.add.image(x, 0, "f-pombo-a").setOrigin(0.5, 0.85).setScale(0.62 / SAMPLE_RES));
      img.setDepth(depths[lane]).setFlipX(k % 3 === 0);
      birds.push({ img, x, y: 0, lane: lanes[lane], vx: 0, vy: 0, phase: k * 1.7, home: x });
    }
    let mode: "rest" | "calm" | "scatter" = "rest";
    let wait = 0;
    const place = () => {
      for (const bird of birds) {
        bird.x = bird.home;
        bird.y = heightAt(road, bird.x) + bird.lane;
        bird.vx = 0;
        bird.vy = 0;
        bird.img.setPosition(bird.x, bird.y).setTexture("f-pombo-a").setVisible(true).setRotation(0);
      }
    };
    place();
    const takeOff = (panic: boolean) => {
      mode = panic ? "scatter" : "calm";
      birds.forEach((bird, k) => {
        bird.vx = panic ? (k % 2 ? 1 : -1) * (200 + ((k * 97) % 260)) + 300 : 260 + ((k * 53) % 180);
        bird.vy = panic ? -(620 + ((k * 71) % 300)) : -(320 + ((k * 37) % 160));
      });
    };
    this.flockState = (clean) => {
      if (clean) {
        mode = "calm";
        wait = 0.35;
      } else takeOff(true);
    };
    this.actors.push({
      x: (f.x0 + f.x1) / 2,
      root,
      reset: () => {
        mode = "rest";
        wait = 0;
        place();
      },
      update: (dt, t) => {
        if (mode === "rest") {
          birds.forEach((bird) => bird.img.setTexture(Math.floor(t * 3 + bird.phase) % 3 === 0 ? "f-pombo-b" : "f-pombo-a"));
          return;
        }
        if (mode === "calm" && wait > 0) {
          wait -= dt;
          if (wait <= 0) takeOff(false);
          return;
        }
        birds.forEach((bird, k) => {
          bird.vy += (mode === "scatter" ? 260 : 120) * dt;
          bird.x += bird.vx * dt;
          bird.y += bird.vy * dt;
          bird.img.setPosition(bird.x, bird.y).setTexture(Math.floor(t * 14 + k) % 2 === 0 ? "f-pombo-voa-a" : "f-pombo-voa-b").setFlipX(bird.vx < 0);
          if (bird.y < heightAt(road, bird.home) - 1400) bird.img.setVisible(false);
        });
      },
    });
  }

  private hill(track: Course, set: AntenaSet) {
    set.bags.forEach((bx, i) => this.bag(track, bx, BAG_SHIFTS[i]));
    for (const sw of set.seesaws) this.seesaw(track, sw);
    this.mixer2(set.works.x0 + MIXER_X);
    this.frogs(track);
    this.jet(track, set);
  }

  private bag(track: Course, bx: number, shift: number) {
    const s = this.b.scene;
    const road = track.surfaces[0];
    const pivotY = this.b.backY(bx) - 833;
    const len = heightAt(road, bx) - BAG_LIFT - 120 * BAG_SCALE - pivotY;
    const root = this.add(s.add.container(0, 0));
    root.setDepth(8.2);
    const rope = s.add.graphics();
    const tex = heightOf(s, "a-saco-cimento");
    const img = s.add.image(bx, 0, "a-saco-cimento").setOrigin(0.5, 8 * SAMPLE_RES / tex).setScale(BAG_SCALE / SAMPLE_RES);
    root.add([rope, img]);
    const place = () => {
      const u = ((((this.step + bagPhase(shift)) % BAG_SWING.period) + BAG_SWING.period) % BAG_SWING.period) / BAG_SWING.period;
      const off = BAG_SWING.amp * Math.sin(u * Math.PI * 2);
      const a = Math.asin(Math.max(-0.95, Math.min(0.95, off / len)));
      const x = bx + off;
      const y = pivotY + len * Math.cos(a);
      rope.clear();
      rope.lineStyle(9, HEX.ink, 1);
      rope.beginPath();
      rope.moveTo(bx, pivotY);
      rope.lineTo(x, y);
      rope.strokePath();
      rope.lineStyle(4, HEX.steel, 1);
      rope.beginPath();
      rope.moveTo(bx, pivotY);
      rope.lineTo(x, y);
      rope.strokePath();
      img.setPosition(x, y).setRotation(-a);
    };
    place();
    this.actors.push({ x: bx, root, reset: place, update: place });
  }

  private seesaw(track: Course, sw: { x0: number; pivot: number; x1: number }) {
    const s = this.b.scene;
    const road = track.surfaces[0];
    const py = heightAt(road, sw.pivot);
    const up = Math.atan2(py - heightAt(road, sw.x0), sw.pivot - sw.x0);
    const down = Math.atan2(heightAt(road, sw.x1) - py, sw.x1 - sw.pivot);
    const half = Math.max(sw.pivot - sw.x0, sw.x1 - sw.pivot) + 30;
    const lanes = LANE_OFFSETS;
    const depths = [7.55, 5.92, 4.92, 4.02];
    const planks = lanes.map((lane, i) => {
      const g = this.add(s.add.graphics());
      g.setDepth(depths[i]);
      g.setPosition(sw.pivot, py + lane - 4);
      g.fillStyle(HEX.ink, 1);
      g.fillRoundedRect(-half - 6, -16, half * 2 + 12, 24, 6);
      g.fillStyle(0xd99a57, 1);
      g.fillRoundedRect(-half, -12, half * 2, 16, 4);
      g.lineStyle(3, HEX.ink, 0.4);
      for (let k = -2; k <= 2; k += 1) {
        g.beginPath();
        g.moveTo(k * half * 0.4 - 12, -12);
        g.lineTo(k * half * 0.4 + 12, 4);
        g.strokePath();
      }
      const base = this.add(s.add.graphics());
      base.setDepth(depths[i] - 0.01);
      base.fillStyle(HEX.ink, 1);
      base.fillTriangle(sw.pivot - 40, heightAt(road, sw.pivot - 40) + lane + 30, sw.pivot + 40, heightAt(road, sw.pivot + 40) + lane + 30, sw.pivot, py + lane - 6);
      base.fillStyle(HEX.tomato, 1);
      base.fillTriangle(sw.pivot - 30, heightAt(road, sw.pivot - 30) + lane + 24, sw.pivot + 30, heightAt(road, sw.pivot + 30) + lane + 24, sw.pivot, py + lane + 2);
      return { g, angle: up, tipped: false };
    });
    const root = this.add(s.add.container(0, 0));
    this.actors.push({
      x: sw.pivot,
      root,
      reset: () => {
        for (const p of planks) {
          p.tipped = false;
          p.angle = up;
          p.g.setRotation(up);
        }
      },
      update: (dt) => {
        planks.forEach((p, i) => {
          if (!p.tipped && this.racers[i] > sw.pivot) p.tipped = true;
          const target = p.tipped ? down : up;
          p.angle += (target - p.angle) * Math.min(1, dt * 18);
          p.g.setRotation(p.angle);
        });
      },
    });
    for (const p of planks) p.g.setRotation(up);
  }

  private mixer2(x0: number) {
    const s = this.b.scene;
    const base = this.b.floorY(x0 - 120, x0 + 120);
    const root = this.add(s.add.container(x0 - 20, base - 150));
    root.setDepth(-8.1);
    const drum = s.add.image(0, 0, "a-betoneira-tambor").setScale(0.8 / SAMPLE_RES);
    root.add(drum);
    this.actors.push({ x: x0, root, reset: () => undefined, update: (_dt, t) => drum.setRotation(Math.sin(t * 2) * 0.05).setScale((0.8 / SAMPLE_RES) * (1 + Math.sin(t * 6) * 0.01), 0.8 / SAMPLE_RES) });
  }

  private frogs(track: Course) {
    const s = this.b.scene;
    const sewer = track.surfaces[1];
    if (!sewer) return;
    const root = this.add(s.add.container(0, 0));
    root.setDepth(0.12);
    const frogs = [700, 1500, 2300, 3200].filter((d) => sewer.x0 + d < sewer.x1 - 300).map((d) => {
      const x = sewer.x0 + d;
      const img = s.add.image(x, heightAt(sewer, x) + 4, "a-sapo-a").setOrigin(0.5, 0.9).setScale(0.8 / SAMPLE_RES);
      root.add(img);
      return { img, x, jump: 0, done: false };
    });
    this.actors.push({
      x: (sewer.x0 + sewer.x1) / 2,
      root,
      reset: () => {
        for (const f of frogs) {
          f.jump = 0;
          f.done = false;
          f.img.setTexture("a-sapo-a").setPosition(f.x, heightAt(sewer, f.x) + 4);
        }
      },
      update: (dt, _t, px) => {
        for (const f of frogs) {
          if (!f.done && px > f.x - 380 && px < f.x) {
            f.done = true;
            f.jump = 1;
            this.bubble(this.copy.croak, f.x, heightAt(sewer, f.x) - 120, 26);
          }
          if (f.jump > 0) {
            f.jump = Math.max(0, f.jump - dt * 1.4);
            const k = 1 - f.jump;
            f.img.setTexture(f.jump > 0.1 ? "a-sapo-b" : "a-sapo-a");
            f.img.setPosition(f.x - k * 160, heightAt(sewer, f.x) + 4 - Math.sin(k * Math.PI) * 200);
          }
        }
      },
    });
  }

  private jet(track: Course, set: AntenaSet) {
    const s = this.b.scene;
    const road = track.surfaces[0];
    const ex = set.exit;
    const ey = heightAt(road, ex) - 30;
    const sewer = track.surfaces.find((q) => q.kind === "sewer");
    const pipe = sewer ? heightAt(sewer, Math.min(ex, sewer.x1)) - ey : 36;
    const root = this.add(s.add.container(ex, ey));
    root.setDepth(7.3);
    const g = s.add.graphics();
    root.add(g);
    let burst = 0;
    this.jetState = () => {
      burst = 1.4;
    };
    this.actors.push({
      x: ex,
      root,
      reset: () => {
        burst = 0;
      },
      update: (dt, t) => {
        burst = Math.max(0, burst - dt);
        const h = 60 + burst * 520;
        const k = Math.min(1, burst / 1.4);
        g.clear();
        if (k > 0) {
          const w = 44 + k * 56;
          g.fillStyle(0x8fd4f7, 0.25 + k * 0.5);
          g.fillRoundedRect(-w / 2, -h, w, h + pipe, w / 2);
          g.fillStyle(0xe4f6fd, k * 0.7);
          g.fillRoundedRect(-w / 6, -h + 14, w / 3, h + pipe - 20, w / 6);
          for (let i = 0; i < 7; i += 1) {
            const a = (i / 7) * Math.PI * 2 + t * 3;
            const r = 10 + k * 8;
            g.fillStyle(0xbfe7f6, 0.8 * k);
            fillOval(g, Math.cos(a) * w * 0.7, -h + Math.sin(a) * 18, r * 2, r * 2, 18);
          }
        }
        for (let i = 0; i < 9 + Math.round(k * 12); i += 1) {
          const a = t * 9 + i * 0.7;
          const y = -((t * 260 + i * 37) % h);
          const r = 7 + burst * 9;
          g.fillStyle(0x8fd4f7, 0.85);
          fillOval(g, Math.sin(a) * (12 + burst * 30) * (1 - y / -h), y, r * 2, r * 2, 18);
        }
        g.fillStyle(0xbfe7f6, 0.7);
        g.fillEllipse(0, 6, 120 + burst * 80, 22);
      },
    });
  }

  jetBurst() {
    this.jetState?.();
  }

  flock(clean: boolean) {
    this.flockState?.(clean);
  }

  waiting(spots: { x: number; depth: number }[]) {
    for (const spot of spots) this.crowd(spot.x, 1, spot.depth);
  }

  private add<T extends Phaser.GameObjects.GameObject>(obj: T) {
    this.layer.add(obj);
    return obj;
  }

  private bubble(text: string, x: number, y: number, size = 34) {
    const s = this.b.scene;
    const t = s.add.text(0, 0, text, { fontFamily: this.b.fonts.display, fontSize: `${size}px`, color: CSS.ink, padding: { x: 2, y: 4 } }).setOrigin(0.5, 0.5);
    const w = t.width + 22;
    const h = t.height + 4;
    const k = size / BALLOON_FONT;
    const g = s.add.graphics();
    t.setY(-h / 2);
    const root = this.add(s.add.container(x, y, [g, t]));
    const scale = this.bubbleMin > size ? this.bubbleMin / size : 1;
    root.setDepth(-1).setScale(scale);
    const entry: Shout = { root, g, text: t, x, w, h, k, shift: NaN };
    this.shiftBubble(entry, 0);
    if (this.bubbleMin > 0) this.bubbles.push(entry);
    s.tweens.add({ targets: root, y: y - 40 * scale, alpha: 0, duration: 800, delay: 300, onComplete: () => root.destroy() });
  }

  private shiftBubble(b: Shout, x: number) {
    if (Math.abs(x - b.shift) < 0.5) return;
    b.shift = x;
    b.text.setX(x);
    b.g.clear();
    speechBalloon(b.g, x - b.w / 2, -b.h, b.w, b.h, { x: 0, y: 24 * b.k }, { k: b.k });
    leanGraphics(b.g);
  }

  private dog(x0: number) {
    const s = this.b.scene;
    const base = this.b.backY(x0) + 12;
    const root = this.add(s.add.container(x0, base));
    root.setDepth(-2);
    const img = s.add.image(0, 0, "dog-sit").setOrigin(0.5, 1).setScale(0.6);
    root.add(img);
    let state: "wait" | "run" | "done" = "wait";
    let t0 = 0;
    let x = x0;
    let barkT = 0;
    this.actors.push({
      x: x0,
      root,
      reset: () => {
        state = "wait";
        x = x0;
        root.setPosition(x0, base);
        img.setTexture("dog-sit");
      },
      update: (dt, t, px, speed) => {
        if (state === "wait" && px > x0 - 260 && px < x0 + 600) {
          state = "run";
          t0 = t;
          barkT = 0;
        }
        if (state === "run") {
          const run = Math.min(1150, Math.max(500, speed * 0.82));
          x += run * dt;
          root.setPosition(x, this.b.backY(x) + 12);
          img.setTexture(Math.floor(t * 12) % 2 === 0 ? "dog-a" : "dog-b");
          barkT -= dt;
          if (barkT <= 0) {
            barkT = 0.55;
            this.bubble(this.copy.bark, x + 70, this.b.backY(x) - 120, 30);
          }
          if (t - t0 > 2.6) {
            state = "done";
            img.setTexture("dog-sit");
          }
        }
      },
    });
  }

  private hose(track: Course, set: ArlindoSet) {
    const s = this.b.scene;
    const o = track.obstacles.find((q) => q.kind === "hose") as Obstacle;
    const road = track.surfaces[0];
    const root = this.add(s.add.container(0, 0));
    root.setDepth(7.7);
    const g = s.add.graphics();
    root.add(g);
    const sx = set.house + 120;
    const sy = this.b.backY(sx) - 60;
    const ex = set.hose;
    const ey = heightAt(road, ex) - 6;
    this.actors.push({
      x: (sx + ex) / 2,
      root,
      reset: () => g.clear(),
      update: (_dt, t) => {
        g.clear();
        const active = obstacleActive(o, this.step);
        const soon = !active && obstacleActive(o, this.step + 50);
        if (!active && !soon) return;
        const k = active ? 1 : 0.35;
        const wob = Math.sin(t * 18) * 10;
        const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(sx, sy), new Phaser.Math.Vector2((sx + ex) / 2, sy - 170 * k + wob), new Phaser.Math.Vector2(active ? ex : sx + (ex - sx) * 0.25, active ? ey : sy + 60));
        g.lineStyle(16 * k + 4, HEX.ink, 0.35);
        curve.draw(g, 28);
        g.lineStyle(14 * k, 0x8fd4f7, 0.92);
        curve.draw(g, 28);
        g.lineStyle(4 * k + 1, 0xffffff, 0.75);
        curve.draw(g, 28);
        if (!active) return;
        for (let i = 0; i < 7; i += 1) {
          const a = t * 7 + i * 0.9;
          g.fillStyle(0x8fd4f7, 0.9);
          fillOval(g, ex + Math.cos(a) * (22 + i * 4), ey - Math.abs(Math.sin(a)) * (30 + i * 6), 12, 12, 12);
        }
        g.fillStyle(0x8fd4f7, 0.55);
        g.fillEllipse(ex, ey + 8, 140, 18);
      },
    });
  }

  private santa(track: Course, set: ChristmasSet) {
    const s = this.b.scene;
    const o = track.obstacles.find((q) => q.kind === "hose") as Obstacle;
    const w = o.window!;
    const road = track.surfaces[0];
    const bx = set.santa + SANTA_ART.base;
    const by = this.b.backY(bx) + 6;
    const fx = set.santa - SANTA_ART.h / 2;
    const fy = heightAt(road, fx) + 6;
    const root = this.add(s.add.container(bx, by));
    if (!s.textures.exists("xl-santa")) {
      const g = s.make.graphics({ x: 0, y: 0 }, false);
      g.translateCanvas(160, 330);
      drawSanta(g, 0);
      g.generateTexture("xl-santa", 320, 340);
      g.destroy();
    }
    const img = s.add.image(0, 0, "xl-santa").setOrigin(0.5, 330 / 340);
    root.add(img);
    const shadow = this.add(s.add.ellipse(bx, by + 4, 150, 22, HEX.ink, 0.25));
    shadow.setDepth(-4.4);
    const lead = 60;
    const draw = (t: number) => {
      const ph = (((this.step + w.phase) % w.period) + w.period) % w.period;
      let k = 0;
      if (ph < w.on) k = 1;
      else if (ph >= w.period - lead) k = (ph - (w.period - lead)) / lead;
      else if (ph < w.on + lead) k = 1 - (ph - w.on) / lead;
      const ease = k * k * (3 - 2 * k);
      const fall = Math.min(1, ease * 1.25);
      const land = Math.max(0, ease * 1.6 - 0.6);
      root.setPosition(bx + (fx - bx) * land, by + (fy - by) * land);
      root.setRotation(1.52 * fall + Math.sin(t * 1.7) * 0.04 * (1 - ease));
      root.setScale((1 - 0.5 * land) * (1 + Math.sin(t * 3.1) * 0.012), (1 - 0.08 * land) * (1 - Math.sin(t * 3.1) * 0.012));
      root.setDepth(land > 0.3 ? 7.7 : -4.3);
    };
    this.actors.push({ x: set.santa, root, reset: () => draw(0), update: (_dt, t) => draw(t) });
    draw(0);
  }

  private twinkle() {
    const s = this.b.scene;
    for (const tw of TWINKLES.get(s) ?? []) {
      const root = this.add(s.add.container(0, 0));
      const set = (t: number) => {
        const k = 0.5 + 0.5 * Math.sin(t * 2.1 + tw.phase);
        tw.even.setAlpha(0.35 + 0.65 * k);
        tw.odd.setAlpha(1 - 0.65 * k);
      };
      this.actors.push({ x: tw.x, root, reset: () => set(0), update: (_dt, t) => set(t) });
      set(0);
    }
    TWINKLES.delete(s);
  }

  private blink() {
    const s = this.b.scene;
    for (const bl of BLINKERS.get(s) ?? []) {
      const root = this.add(s.add.container(0, 0));
      const set = (t: number) => {
        const on = Math.floor(t * BLINK_HZ) % 2 === 0;
        for (const g of bl.even) g.setVisible(on);
        for (const g of bl.odd) g.setVisible(!on);
      };
      this.actors.push({ x: bl.x, root, reset: () => set(0), update: (_dt, t) => set(t) });
      set(0);
    }
    BLINKERS.delete(s);
  }

  private snow(track: Course, set: ChristmasSet) {
    const s = this.b.scene;
    const x0 = set.machine - 600;
    const x1 = (set.foam[set.foam.length - 1]?.x1 ?? set.machine) + 700;
    if (!s.textures.exists("xl-flake")) {
      const g = s.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(10, 10, 9);
      g.generateTexture("xl-flake", 20, 20);
      g.destroy();
    }
    const root = this.add(s.add.container(0, 0));
    root.setDepth(9.6);
    const flakes = Array.from({ length: 70 }, (_, i) => ({ u: (i * 0.618) % 1, h: (i * 0.383) % 1, sp: 0.6 + ((i * 0.27) % 0.8), img: s.add.image(0, 0, "xl-flake").setScale((3 + (i % 4) * 1.6) / 9) }));
    root.add(flakes.map((f) => f.img));
    const road = track.surfaces[0];
    const place = (t: number) => {
      for (const f of flakes) {
        const x = x0 + ((f.u + t * 0.02 * f.sp) % 1) * (x1 - x0);
        const top = heightAt(road, x) - 760;
        const y = top + ((f.h + t * 0.09 * f.sp) % 1) * 760 + Math.sin(t * 2 + f.u * 20) * 10;
        f.img.setPosition(x + Math.sin(t * 1.3 + f.h * 9) * 16, y);
      }
    };
    this.actors.push({ x: (x0 + x1) / 2, root, reset: () => place(0), update: (_dt, t) => place(t) });
  }

  private quadrilha(track: Course, set: ArraiaSet) {
    const s = this.b.scene;
    const o = track.obstacles.find((q) => q.kind === "hose") as Obstacle;
    const w = o.window!;
    const road = track.surfaces[0];
    const root = this.add(s.add.container(0, 0));
    const lead = 50;
    const spots = [-150, -90, -30, 30, 90, 150];
    const scale = (KID_UNIT / PEOPLE_RES) * 0.92;
    const dancers = DANCER_KEYS.map(([a]) => s.add.image(0, 0, a).setOrigin(0.5, 1));
    root.add(dancers);
    const draw = (t: number) => {
      const ph = (((this.step + w.phase) % w.period) + w.period) % w.period;
      let k = 0;
      if (ph < w.on) k = 1;
      else if (ph >= w.period - lead) k = (ph - (w.period - lead)) / lead;
      else if (ph < w.on + lead) k = 1 - (ph - w.on) / lead;
      const ease = k * k * (3 - 2 * k);
      root.setDepth(ease > 0.5 ? 7.7 : -3.2);
      spots.forEach((dx, i) => {
        const x = set.quad + dx;
        const back = this.b.backY(x) + 8;
        const front = heightAt(road, x) + 4;
        const y = back + (front - back) * ease;
        const hop = Math.abs(Math.sin(t * 7 + i * 1.3)) * (4 + 8 * ease);
        const img = dancers[i];
        img.setTexture(DANCER_KEYS[i][Math.floor(t * 3.5 + i * 0.5) % 2]);
        img.setPosition(x, y - hop).setScale(scale * (0.8 + 0.2 * ease));
      });
    };
    this.actors.push({ x: set.quad, root, reset: () => draw(0), update: (_dt, t) => draw(t) });
    draw(0);
  }

  private bonfires(track: Course) {
    const s = this.b.scene;
    const k = FIRE_ART.scale / SAMPLE_RES;
    for (const [i, x] of bonfireSpots(track).entries()) {
      const ground = this.b.floorY(x - 120, x + 120) + 6;
      const base = ground - FIRE_ART.lift;
      const root = this.add(s.add.container(0, 0));
      root.setDepth(-6.42);
      const mound = s.add.graphics();
      const half = 150;
      mound.fillStyle(HEX.ink, 1);
      mound.fillRect(x - half - 4, base - 4, half * 2 + 8, ground - base + 40);
      mound.fillStyle(0x7f7d96, 1);
      mound.fillRect(x - half, base, half * 2, ground - base + 36);
      for (let row = 0; base + 14 + row * 26 < ground + 30; row += 1) {
        const y = base + 14 + row * 26;
        for (let sx = x - half + (row % 2) * 22; sx < x + half - 10; sx += 44) {
          mound.fillStyle(HEX.ink, 1);
          mound.fillRoundedRect(sx + 2, y - 10, 40, 22, 8);
          mound.fillStyle(row % 2 ? 0xa7a5bc : 0x9896b0, 1);
          mound.fillRoundedRect(sx + 5, y - 7, 34, 16, 6);
        }
      }
      mound.fillStyle(HEX.ink, 1);
      mound.fillRect(x - half - 8, base - 10, half * 2 + 16, 16);
      mound.fillStyle(0x6b4a3a, 1);
      mound.fillRect(x - half - 4, base - 6, half * 2 + 8, 8);
      const glow = s.add.graphics();
      glow.setBlendMode(Phaser.BlendModes.ADD);
      const logs = s.add.image(x, base, "j-fogueira");
      const src = logs.texture.getSourceImage();
      logs.setOrigin(0.5, 1 - (8 * SAMPLE_RES) / (src.height || 100)).setScale(k);
      const flame = s.add.image(x, base - (FIRE_ART.h - FIRE_ART.top) * FIRE_ART.scale, "j-fogo-a");
      const fsrc = flame.texture.getSourceImage();
      flame.setOrigin(0.5, 1 - (8 * SAMPLE_RES) / (fsrc.height || 100)).setScale(k);
      root.add([mound, glow, flame, logs]);
      for (let r = 250; r >= 50; r -= 25) {
        glow.fillStyle(0xffb347, 0.028);
        glow.fillCircle(x, base - 110, r);
      }
      leanGraphics(glow);
      const paint = (t: number) => {
        glow.setAlpha(0.85 + 0.15 * Math.sin(t * 2.2 + i));
        flame.setTexture(Math.floor(t * 5 + i) % 2 === 0 ? "j-fogo-a" : "j-fogo-b");
        flame.setScale(k, k * (0.96 + 0.04 * Math.sin(t * 6 + i * 2)));
      };
      this.actors.push({ x, root, reset: () => paint(0), update: (_dt, t) => paint(t) });
      paint(0);
    }
  }

  private fireStretch(track: Course) {
    for (const p of fireCast(this.b, track)) {
      if (p.kind === "lively") this.lively({ who: p.who, x: p.x, y: null, depth: p.depth, act: p.act, lift: 0, range: 0 }, DECOR_TINT);
      else if (p.kind === "climb") this.climber(p);
      else this.steam(p);
    }
  }

  private climber(p: Extract<FireCast, { kind: "climb" }>) {
    const s = this.b.scene;
    const img = s.add.image(p.x, p.ground, p.who.idle).setOrigin(0.5, 1).setTint(DECOR_TINT);
    const k = p.who.height / heightOf(s, p.who.idle);
    img.setScale(k);
    const root = this.add(s.add.container(0, 0, [img]));
    root.setDepth(p.depth);
    const period = 4.6;
    const place = (t: number) => {
      const u = (t % period) / period;
      const climbing = u < 0.8;
      const pull = climbing && Math.floor(t / 0.42) % 2 === 1;
      const rise = climbing ? u / 0.8 : (1 - (u - 0.8) / 0.2) ** 2;
      img.setTexture(pull ? p.who.cheer : p.who.idle);
      img.setPosition(p.x + (climbing ? 0 : Math.sin(t * 40) * 1.5), p.ground - p.low - (p.high - p.low) * rise - (pull ? 3 : 0));
    };
    this.actors.push({ x: p.x, root, reset: () => place(0), update: (_dt, t) => place(t) });
    place(0);
  }

  private steam(p: Extract<FireCast, { kind: "steam" }>) {
    const s = this.b.scene;
    const puffs = s.add.graphics();
    const glow = s.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    const root = this.add(s.add.container(0, 0, [glow, puffs]));
    root.setDepth(-4.24);
    for (let r = 46; r >= 14; r -= 16) {
      glow.fillStyle(0xffa040, 0.07);
      glow.fillCircle(p.x, p.glow, r);
    }
    leanGraphics(glow);
    const draw = (t: number) => {
      puffs.clear();
      for (let k = 0; k < 4; k += 1) {
        const u = (t * 0.42 + k / 4) % 1;
        const r = 7 + u * 11;
        puffs.fillStyle(0xf4f0ff, 0.26 * (1 - u) * Math.min(1, u * 6));
        fillOval(puffs, p.x - 26 - u * 26 + Math.sin(u * 5 + k * 1.7) * 6, p.y - 4 - u * 60, r * 2, r * 2, 16);
      }
      glow.setAlpha(0.8 + 0.2 * Math.sin(t * 7) * Math.sin(t * 3.1));
    };
    this.actors.push({ x: p.x, root, reset: () => draw(0), update: (_dt, t) => draw(t) });
    draw(0);
  }

  private festaStage(track: Course) {
    const s = this.b.scene;
    const spot = stageSpot(this.b, track);
    const root = this.add(s.add.container(0, 0));
    root.setDepth(-6.45);
    const scale = (KID_UNIT / PEOPLE_RES) * 0.86;
    const players = BAND_KEYS.map(([a], i) => s.add.image(spot.band[i], spot.deck + 4, a).setOrigin(0.5, 1).setScale(scale));
    root.add(players);
    this.actors.push({
      x: spot.host,
      root,
      reset: () => undefined,
      update: (_dt, t) => players.forEach((p, i) => p.setTexture(BAND_KEYS[i][Math.floor(t * 4 + i * 0.7) % 2])),
    });
    this.finishBase = spot.deck + 2;
    this.stage = { right: spot.right, roof: spot.roof };
    this.finishMascot = this.add(s.add.image(spot.host, this.finishBase, "mascot-cheer").setOrigin(0.5, 1).setScale(0.46));
    this.finishMascot.setDepth(-6.44);
  }

  private truck(track: Course, set: ArlindoSet) {
    const s = this.b.scene;
    const o = track.obstacles.find((q) => q.kind === "truck") as Obstacle;
    const w = o.window!;
    const road = track.surfaces[0];
    const root = this.add(s.add.container(0, 0));
    const img = s.add.image(set.truck, 0, "s-caminhao").setOrigin(0.5, 1);
    root.add(img);
    const parkY = this.b.backY(set.truck) + 6;
    const roadY = heightAt(road, set.truck) + 4;
    const parkTilt = Math.atan2(this.b.backY(set.truck + 60) - this.b.backY(set.truck - 60), 120);
    const roadTilt = Math.atan2(heightAt(road, set.truck + 60) - heightAt(road, set.truck - 60), 120);
    const lead = 60;
    let beeped = -1;
    const place = () => {
      const ph = (((this.step + w.phase) % w.period) + w.period) % w.period;
      let k = 0;
      if (ph < w.on) k = 1;
      else if (ph >= w.period - lead) k = (ph - (w.period - lead)) / lead;
      else if (ph < w.on + lead) k = 1 - (ph - w.on) / lead;
      const ease = k * k * (3 - 2 * k);
      img.setY(parkY + (roadY - parkY) * ease);
      img.setRotation(parkTilt + (roadTilt - parkTilt) * ease);
      img.setScale(((0.78 + 0.06 * ease) / SAMPLE_RES));
      root.setDepth(ease > 0.5 ? 7.55 : -6.6);
      return { ph, k };
    };
    this.actors.push({
      x: set.truck,
      root,
      reset: () => {
        beeped = -1;
        place();
      },
      update: (_dt, t, px) => {
        const { ph, k } = place();
        const warn = k > 0 || ph >= w.period - lead - 80;
        img.setTexture(warn && Math.floor(t * 4) % 2 === 0 ? "s-caminhao-luz" : "s-caminhao");
        const cycle = Math.floor((this.step + w.phase) / w.period);
        if (ph >= w.period - lead - 80 && beeped !== cycle && Math.abs(px - set.truck) < 2600) {
          beeped = cycle;
          this.bubble(this.copy.beep, set.truck - 120, parkY - 300, 30);
        }
      },
    });
    place();
  }

  private neighbors(spots: SampleSpots) {
    const s = this.b.scene;
    for (const n of spots.neighbors) {
      if (n.act) this.lively({ who: NEIGHBORS[n.who], x: n.x, y: null, depth: n.depth ?? -4, act: n.act, lift: n.lift ?? 0, range: 0 }, null);
      else this.fan(n.x, this.b.backY(n.x) + 8 - (n.lift ?? 0), NEIGHBORS[n.who], n.depth ?? -4);
      this.b.taken.push([n.x - 80, n.x + 80]);
    }
    const k = spots.kite;
    if (!k) return;
    const depth = k.depth ?? -4.2;
    const kite = this.add(s.add.image(k.x, k.y, k.key ?? "s-pipa").setScale(0.62 / SAMPLE_RES).setDepth(depth));
    const string = this.add(s.add.graphics());
    string.setDepth(depth + 0.1);
    string.lineStyle(2.5, HEX.ink, 0.8);
    const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(k.handX, k.handY), new Phaser.Math.Vector2((k.handX + k.x) / 2 - 60, (k.handY + k.y) / 2 + 40), new Phaser.Math.Vector2(k.x, k.y + 40));
    curve.draw(string, 20);
    s.tweens.add({ targets: kite, y: k.y - 18, angle: 7, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.inOut" });
  }

  private resident(x0: number) {
    const s = this.b.scene;
    const base = this.b.floorY(x0 - 160, x0 + 160) + 4;
    const root = this.add(s.add.container(x0, base));
    root.setDepth(-19);
    const facade = this.b.sample ? s.add.image(0, 0, "s-facade-arlindo").setOrigin(0.5, 408 / 416).setScale(1 / SAMPLE_RES) : null;
    const wall = s.add.graphics();
    wall.setVisible(!facade);
    wall.fillStyle(HEX.ink, 1);
    wall.fillRect(-150, -292, 300, 296);
    wall.fillTriangle(-176, -286, 176, -286, 0, -372);
    wall.fillStyle(0xf4a3c0, 1);
    wall.fillRect(-144, -286, 288, 286);
    wall.fillStyle(0xd8573f, 1);
    wall.fillTriangle(-164, -292, 164, -292, 0, -364);
    wall.fillStyle(HEX.ink, 1);
    wall.fillRect(-150, -150, 300, 8);
    wall.fillRect(-112, -118, 66, 122);
    wall.fillStyle(HEX.woodDeep, 1);
    wall.fillRect(-106, -112, 54, 116);
    wall.fillStyle(HEX.sun, 1);
    wall.fillCircle(-60, -54, 5);
    wall.fillStyle(HEX.ink, 1);
    wall.fillRect(10, -118, 104, 78);
    wall.fillStyle(0xfff3c8, 1);
    wall.fillRect(16, -112, 92, 66);
    wall.fillStyle(HEX.ink, 1);
    wall.fillRect(60, -112, 4, 66);
    wall.fillRect(-74, -262, 148, 112);
    wall.fillStyle(HEX.inkSoft, 1);
    wall.fillRect(-68, -256, 136, 102);
    const man = s.add.image(0, -150, "arlindo").setOrigin(0.5, 1).setScale(0.74);
    const frame = s.add.graphics();
    frame.fillStyle(HEX.ink, 1);
    frame.fillRect(-80, -266, 160, 10);
    frame.fillRect(-80, -266, 10, 116);
    frame.fillRect(70, -266, 10, 116);
    frame.fillStyle(HEX.mint, 1);
    frame.fillRect(-98, -262, 18, 108);
    frame.fillRect(80, -262, 18, 108);
    const sill = s.add.graphics();
    sill.fillStyle(HEX.ink, 1);
    sill.fillRect(-90, -158, 180, 22);
    sill.fillStyle(HEX.woodDeep, 1);
    sill.fillRect(-84, -154, 168, 14);
    for (let k = 0; k < 5; k += 1) {
      sill.fillStyle(HEX.ink, 1);
      sill.fillCircle(-60 + k * 30, -162, 11);
      sill.fillStyle([HEX.tomato, HEX.sun, HEX.bubblegum][k % 3], 1);
      sill.fillCircle(-60 + k * 30, -162, 7);
    }
    root.add(facade ? [facade, wall, man, frame, sill] : [wall, man, frame, sill]);
    let done = false;
    let jump = 0;
    this.actors.push({
      x: x0,
      root,
      reset: () => {
        done = false;
        jump = 0;
        man.setY(-150);
      },
      update: (dt, _t, px, speed) => {
        if (!done && Math.abs(px - x0) < 240 && speed > 900) {
          done = true;
          jump = 1;
          this.bubble(this.copy.startled, x0 + 60, base - 400, 34);
        }
        if (jump > 0) {
          jump = Math.max(0, jump - dt * 1.6);
          man.setY(-150 - Math.sin(jump * Math.PI) * 14);
        }
      },
    });
  }

  private cat(x0: number) {
    const s = this.b.scene;
    const base = this.b.floorY(x0 - 120, x0 + 120);
    const root = this.add(s.add.container(x0, base));
    root.setDepth(-9);
    root.setScale(0.75);
    const wall = s.add.graphics();
    wall.fillStyle(HEX.ink, 1);
    wall.fillRect(-160, -150, 320, 160);
    wall.fillStyle(0xd8573f, 1);
    wall.fillRect(-152, -144, 304, 150);
    wall.lineStyle(3, HEX.ink, 0.3);
    for (let k = 1; k < 5; k += 1) {
      wall.beginPath();
      wall.moveTo(-152, -144 + k * 30);
      wall.lineTo(152, -144 + k * 30);
      wall.strokePath();
    }
    const cat = s.add.image(10, CAT_PERCH, "cat-sleep").setScale(1.15);
    const pose = (key: keyof typeof CAT_FEET) => cat.setTexture(key).setOrigin(0.5, CAT_FEET[key]);
    pose("cat-sleep");
    root.add([wall, cat]);
    let done = false;
    let jump = 0;
    this.actors.push({
      x: x0,
      root,
      reset: () => {
        done = false;
        jump = 0;
        pose("cat-sleep");
        cat.setY(CAT_PERCH).setScale(1.15);
      },
      update: (dt, _t, px, speed) => {
        if (!done && Math.abs(px - x0) < 300 && speed > 600) {
          done = true;
          jump = 1;
          pose("cat-scared");
        }
        if (jump > 0) {
          jump = Math.max(0, jump - dt * 3.2);
          const hop = Math.sin(jump * Math.PI);
          cat.setY(CAT_PERCH - hop * 22).setScale(1.15 * (1 + hop * 0.04), 1.15 * (1 - hop * 0.04));
        }
      },
    });
  }

  private clothes(x0: number) {
    const s = this.b.scene;
    const base = this.b.backY(x0);
    const root = this.add(s.add.container(x0, base));
    root.setDepth(-10);
    const posts = s.add.graphics();
    posts.fillStyle(HEX.ink, 1);
    for (const px of [-200, 200]) posts.fillRect(px, -280, 12, 286 + this.b.backY(x0 + px + 6) - base);
    posts.lineStyle(4, HEX.ink, 1);
    posts.beginPath();
    posts.moveTo(-194, -270);
    posts.lineTo(206, -270);
    posts.strokePath();
    root.add(posts);
    const colors = [HEX.sun, 0x6fb6ff, 0xf27aa8, 0xffffff, 0x3fc6a8, HEX.tomato];
    const pieces: Phaser.GameObjects.Graphics[] = [];
    for (let k = 0; k < 6; k += 1) {
      const g = s.add.graphics();
      const w = 40 + (k % 3) * 10;
      const h = 54 + (k % 2) * 20;
      g.fillStyle(HEX.ink, 1);
      g.fillRect(-w / 2 - 4, -2, w + 8, h + 6);
      g.fillStyle(colors[k], 1);
      g.fillRect(-w / 2, 2, w, h - 2);
      g.setPosition(-160 + k * 62, -270);
      pieces.push(g);
      root.add(g);
    }
    let gust = 0;
    this.actors.push({
      x: x0,
      root,
      reset: () => {
        gust = 0;
      },
      update: (dt, t, px, speed) => {
        const near = Math.max(0, 1 - Math.abs(px - x0) / 700);
        gust = Math.max(gust * (1 - dt * 1.2), near * Math.min(1, speed / 1600));
        pieces.forEach((p, k) => p.setRotation(Math.sin(t * (2 + gust * 9) + k) * (0.06 + gust * 0.5) - gust * 0.35));
      },
    });
  }

  private vendor(x0: number, index: number) {
    const s = this.b.scene;
    const who = VENDORS[index];
    if (!who) {
      const stallX = x0 - 140;
      const floor = this.b.floorY(stallX, stallX + STALL_W);
      const kid = this.cast.take("bust", stallX + STALL_W / 2);
      if (kid) this.fan(stallX + STALL_W / 2, floor - 80, kid, -12.5);
      return;
    }
    this.cast.claim(who.id, x0);
    const base = this.b.backY(x0 + 170) + 6;
    const root = this.add(s.add.container(x0 + 170, base));
    root.setDepth(-13);
    const lady = s.add.image(0, 0, who.idle).setOrigin(0.5, 1);
    lady.setScale(who.height / heightOf(s, who.idle));
    root.add(lady);
    let done = false;
    let fruit: { g: Phaser.GameObjects.Graphics; x: number; y: number; vx: number; vy: number } | null = null;
    this.actors.push({
      x: x0,
      root,
      reset: () => {
        done = false;
        lady.setTexture(who.idle);
        fruit?.g.destroy();
        fruit = null;
      },
      update: (dt, _t, px, speed) => {
        if (!done && Math.abs(px - (x0 + 170)) < 260 && speed > 700) {
          done = true;
          lady.setTexture(who.angry);
          this.bubble(this.copy.holdIt, x0 + 170, base - lady.displayHeight - 50, 30);
          const g = this.add(s.add.graphics());
          g.fillStyle(HEX.ink, 1);
          g.fillCircle(0, 0, 17);
          g.fillStyle(HEX.tangerine, 1);
          g.fillCircle(0, 0, 13);
          g.setDepth(-1);
          fruit = { g, x: x0 + 210, y: base - lady.displayHeight * 0.55, vx: 260, vy: -380 };
        }
        if (fruit) {
          fruit.vy += 1800 * dt;
          fruit.x += fruit.vx * dt;
          fruit.y += fruit.vy * dt;
          const floor = this.b.backY(fruit.x) + 30;
          if (fruit.y > floor) {
            fruit.y = floor;
            fruit.vy *= -0.45;
            fruit.vx *= 0.9;
          }
          fruit.g.setPosition(fruit.x, fruit.y);
          fruit.g.rotation += fruit.vx * dt * 0.02;
        }
      },
    });
  }

  private chickens(x0: number) {
    const s = this.b.scene;
    const root = this.add(s.add.container(0, 0));
    root.setDepth(-3);
    const birds = [0, 1, 2].map((i) => {
      const img = s.add.image(x0 - i * 90, this.b.backY(x0 - i * 90) + 8, "chicken-a").setOrigin(0.5, 1).setScale(0.58);
      root.add(img);
      return { img, x: x0 - i * 90, speed: 520 + i * 110 };
    });
    let run = false;
    let t0 = 0;
    this.actors.push({
      x: x0,
      root,
      reset: () => {
        run = false;
        birds.forEach((b, i) => {
          b.x = x0 - i * 90;
          b.img.setPosition(b.x, this.b.backY(b.x) + 8).setVisible(true).setTexture("chicken-a");
        });
      },
      update: (dt, t, px) => {
        if (!run && px > x0 - 1100) {
          run = true;
          t0 = t;
          this.bubble(this.copy.cluck, x0, this.b.backY(x0) - 110, 28);
        }
        if (!run) {
          birds.forEach((b, i) => b.img.setY(this.b.backY(b.x) + 8 - Math.abs(Math.sin(t * 3 + i)) * 4));
          return;
        }
        birds.forEach((b, i) => {
          b.x += b.speed * dt;
          b.img.setPosition(b.x, this.b.backY(b.x) + 8 - Math.abs(Math.sin(t * 16 + i)) * 18);
          b.img.setTexture(Math.floor(t * 14 + i) % 2 === 0 ? "chicken-a" : "chicken-b");
          if (t - t0 > 3.2) b.img.setVisible(false);
        });
      },
    });
  }

  private spinner(x0: number) {
    const s = this.b.scene;
    const base = this.b.backY(x0);
    const root = this.add(s.add.container(x0, base));
    root.setDepth(-7);
    const pole = s.add.graphics();
    pole.fillStyle(HEX.ink, 1);
    pole.fillRect(-6, -240, 12, 240);
    const plate = s.add.graphics();
    plate.fillStyle(HEX.ink, 1);
    plate.fillTriangle(-70, -26, 40, -26, 40, 26);
    plate.fillRect(-70, -26, 110, 52);
    plate.fillTriangle(40, -46, 90, 0, 40, 46);
    plate.fillStyle(HEX.tangerine, 1);
    plate.fillRect(-64, -20, 104, 40);
    plate.fillTriangle(44, -36, 80, 0, 44, 36);
    plate.setPosition(0, -250);
    root.add([pole, plate]);
    let angle = 0;
    let vel = 0;
    this.actors.push({
      x: x0,
      root,
      reset: () => {
        angle = 0;
        vel = 0;
      },
      update: (dt, _t, px, speed) => {
        const near = Math.max(0, 1 - Math.abs(px - x0) / 500);
        vel += near * speed * 0.012 * dt * 60 * dt;
        vel *= 1 - Math.min(1, dt * 0.8);
        angle += vel * dt * 10;
        plate.setScale(Math.cos(angle), 1);
      },
    });
  }

  private mixer(x0: number) {
    const s = this.b.scene;
    const base = this.b.floorY(x0 - 90, x0 + 90);
    const root = this.add(s.add.container(x0, base));
    root.setDepth(-12);
    const body = s.add.graphics();
    body.fillStyle(HEX.ink, 1);
    body.fillRect(-90, -60, 180, 30);
    body.fillCircle(-60, -20, 24);
    body.fillCircle(60, -20, 24);
    body.fillStyle(HEX.steel, 1);
    body.fillCircle(-60, -20, 16);
    body.fillCircle(60, -20, 16);
    const drum = s.add.graphics();
    drum.setPosition(0, -130);
    root.add([body, drum]);
    this.actors.push({
      x: x0,
      root,
      reset: () => undefined,
      update: (_dt, t) => {
        drum.clear();
        drum.fillStyle(HEX.ink, 1);
        fillOval(drum, 0, 0, 200, 150, 32);
        drum.fillStyle(HEX.tangerine, 1);
        fillOval(drum, 0, 0, 188, 138, 32);
        drum.lineStyle(10, HEX.ink, 0.7);
        for (let k = 0; k < 3; k += 1) {
          const a = t * 3 + (k * Math.PI * 2) / 3;
          const xx = Math.cos(a) * 80;
          drum.beginPath();
          drum.moveTo(xx, -60);
          drum.lineTo(xx * 0.8, 60);
          drum.strokePath();
        }
      },
    });
  }

  private lively(p: CrowdPerson, tint: number | null = HOUSE_TINT) {
    const s = this.b.scene;
    const e = p.who;
    const img = s.add.image(0, 0, e.idle).setOrigin(0.5, 1);
    if (tint !== null) img.setTint(tint);
    const k = e.height / heightOf(s, e.idle);
    img.setScale(k);
    const root = this.add(s.add.container(0, 0, [img]));
    root.setDepth(p.depth);
    const seed = Math.abs(Math.sin(p.x * 12.9898)) % 1;
    const ground = (p.y ?? this.b.backY(p.x) + 8) - p.lift;
    const place = (t: number) => {
      const w = t + seed * 10;
      let x = p.x;
      let y = ground;
      let rot = 0;
      let sx = 1;
      let sy = 1;
      let cheer = false;
      if (p.act === "hop") {
        const period = 0.9 + seed * 0.5;
        const u = (w / period) % 1;
        const air = u < 0.32 ? Math.sin((u / 0.32) * Math.PI) : 0;
        y -= air * (9 + seed * 5);
        cheer = air > 0.18;
        if (u >= 0.32 && u < 0.42) {
          sy = 0.92;
          sx = 1.06;
        }
      } else if (p.act === "dance") {
        rot = Math.sin(w * 4.4) * 0.07;
        x += Math.sin(w * 2.2) * 5;
        y -= Math.abs(Math.sin(w * 4.4)) * 4;
        cheer = Math.floor(w * 2.2) % 2 === 0;
      } else if (p.act === "bounce") {
        y -= Math.abs(Math.sin(w * 5.4)) * 5;
        cheer = Math.floor(w * 2.7) % 2 === 0;
      } else if (p.act === "wave") {
        y -= Math.abs(Math.sin(w * 3.2)) * 2;
        cheer = Math.floor(w * 3.2) % 2 === 0;
      } else if (p.act === "sway") {
        rot = Math.sin(w * 2.4) * 0.07;
        cheer = Math.floor(w * 1.6) % 2 === 0;
      } else cheer = Math.floor(w * 1.9) % 2 === 0;
      img.setTexture(cheer ? e.cheer : e.idle).setPosition(x, y).setRotation(rot).setScale(k * sx, k * sy);
    };
    this.actors.push({ x: p.x, root, reset: () => place(0), update: (_dt, t) => place(t) });
    place(0);
  }

  private stroll(x0: number, range: number, e: Extra, rate: number, speed: number, depth: number, tint: number, lift = 0) {
    const s = this.b.scene;
    const img = s.add.image(0, 0, e.idle).setOrigin(0.5, 1);
    img.setScale(e.height / heightOf(s, e.idle)).setTint(tint);
    const root = this.add(s.add.container(0, 0, [img]));
    root.setDepth(depth);
    const period = range > 0 && speed > 0 ? (4 * range) / speed : 0;
    const offset = (x0 * 0.0007) % 1;
    const place = (t: number) => {
      let x = x0;
      let dir = 1;
      if (period > 0) {
        const u = (t / period + offset) % 1;
        x = x0 + (u < 0.5 ? u * 4 - 1 : 3 - u * 4) * range;
        dir = u < 0.5 ? 1 : -1;
      }
      img.setPosition(x, this.b.backY(x) + 8 - lift).setFlipX(dir < 0);
      img.setTexture(Math.floor(t * rate + offset * 7) % 2 === 0 ? e.idle : e.cheer);
    };
    this.actors.push({ x: x0, root, reset: () => place(0), update: (_dt, t) => place(t) });
    place(0);
  }

  private fan(x: number, y: number, e: Extra, depth: number, tint?: number, jump = 24) {
    const s = this.b.scene;
    const img = this.add(s.add.image(x, y, e.idle).setOrigin(0.5, 1));
    img.setScale(e.height / heightOf(s, e.idle));
    img.setDepth(depth);
    if (tint !== undefined) img.setTint(tint);
    this.fans.push({ img, keys: [e.idle, e.cheer], cheer: 0, x, base: y, phase: x * 0.013, jump });
  }

  private bleacher(x0: number) {
    const y = this.b.floorY(x0 - 6, x0 + BLEACHER_W);
    BLEACHER_SEATS.forEach((seats, row) => {
      for (const sx of seats) {
        const e = this.cast.take("bust", x0 + sx);
        if (e) this.fan(x0 + sx, y - BLEACHER_ROWS[row], e, row === 0 ? -16.5 : -16.7);
      }
    });
  }

  private crowd(x0: number, n: number, depth = -4) {
    for (let k = 0; k < n; k += 1) {
      const x = x0 + k * 92;
      const e = this.cast.take("full", x);
      if (e) this.fan(x, this.b.backY(x) + 8, e, depth);
    }
  }

  private start(track: Course) {
    const s = this.b.scene;
    const x = track.start + 120;
    const base = this.b.backY(x);
    const root = this.add(s.add.container(x + 470, base));
    root.setDepth(-3);
    const shadow = s.add.ellipse(0, 20, 96, 16, HEX.ink, 0.28);
    const mascot = s.add.image(0, 20, "mascot-wave").setOrigin(0.5, 1).setScale(0.5);
    root.add([shadow, mascot]);
    this.actors.push({ x, root, reset: () => undefined, update: (_dt, t) => mascot.setRotation(Math.sin(t * 4) * 0.05) });
    this.lights = this.add(s.add.graphics());
    this.lights.setDepth(-2.8);
    this.lights.setPosition(x + 300, base - 210);
    this.drawLights();
  }

  private finish(track: Course) {
    const s = this.b.scene;
    const x = track.finish + 260;
    const y = this.b.backY(x);
    this.add(s.add.ellipse(x, y + 20, 96, 16, HEX.ink, 0.28)).setDepth(-3.01);
    this.finishBase = y + 20;
    this.finishMascot = this.add(s.add.image(x, this.finishBase, "mascot-cheer").setOrigin(0.5, 1).setScale(0.5));
    this.finishMascot.setDepth(-3);
    if (!track.set) this.crowd(track.finish - 520, 3);
  }

  private campinho(track: Course, spots: SampleSpots | null) {
    const s = this.b.scene;
    const at = campinhoSpots(track);
    this.fan(at.keeper, this.b.backY(at.keeper) + 8, FIELD_KIDS.keeper, -4);
    this.fan(at.striker, this.b.backY(at.striker) + 8, FIELD_KIDS.striker, -4);
    const towers = spots?.floodlights ?? [];
    if (!towers.length) return;
    const lights = towers.map((p, i) => floodlight(s, p.x, p.y, i === 0 ? 1 : -1, i === 0 ? 0.28 : 0));
    for (const l of lights) {
      this.add(l.lit);
      this.add(l.beam);
      this.add(l.pool);
    }
    const root = this.add(s.add.container(0, 0));
    const trigger = track.finish - 180;
    let since = -1;
    const show = (t: number) => {
      for (const l of lights) {
        const local = t - l.delay;
        const glow = Math.max(0, Math.min(1, local / 0.5));
        l.lit.setVisible(local >= 0);
        l.beam.setAlpha(glow * 0.8);
        l.pool.setAlpha(glow);
      }
    };
    this.actors.push({
      x: at.field,
      root,
      reset: () => {
        since = -1;
        for (const l of lights) {
          l.lit.setVisible(false);
          l.beam.setAlpha(0);
          l.pool.setAlpha(0);
        }
      },
      update: (dt, _t, px) => {
        if (since < 0 && px >= trigger) since = 0;
        if (since < 0) return;
        since += dt;
        show(since);
      },
    });
  }

  private drawLights() {
    const g = this.lights;
    if (!g) return;
    g.clear();
    g.fillStyle(HEX.ink, 1);
    g.fillRoundedRect(-120, -38, 240, 76, 18);
    for (let k = 0; k < 3; k += 1) {
      const on = this.lit > k;
      const go = this.lit >= 4;
      g.fillStyle(go ? HEX.mint : on ? HEX.tomato : HEX.inkSoft, 1);
      g.fillCircle(-72 + k * 72, 0, 26);
    }
  }

  setLights(n: number) {
    if (n === this.lit) return;
    this.lit = n;
    this.drawLights();
  }

  cheer(x: number, power = 1) {
    for (const f of this.fans) if (Math.abs(f.x - x) < 1700) f.cheer = Math.max(f.cheer, 0.8 + power * 0.6);
    for (const c of this.cheers) c(x, power);
  }

  private kite(k: KiteSpot) {
    const s = this.b.scene;
    const depth = k.depth ?? -4.2;
    const kite = this.add(s.add.image(k.x, k.y, k.key ?? "s-pipa").setScale(0.62 / SAMPLE_RES).setDepth(depth));
    const string = this.add(s.add.graphics());
    string.setDepth(depth + 0.1);
    string.lineStyle(2.5, HEX.ink, 0.8);
    const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(k.handX, k.handY), new Phaser.Math.Vector2((k.handX + k.x) / 2 - 60, (k.handY + k.y) / 2 + 40), new Phaser.Math.Vector2(k.x, k.y + 40));
    curve.draw(string, 20);
    s.tweens.add({ targets: kite, y: k.y - 14, angle: -6, duration: 1500 + (k.x % 400), yoyo: true, repeat: -1, ease: "Sine.inOut" });
  }

  private dweller(r: Resident) {
    const s = this.b.scene;
    const e = r.who;
    const img = s.add.image(0, 0, e.idle).setOrigin(0.5, 1);
    const k = e.height / heightOf(s, e.idle);
    img.setScale(k).setFlipX(!!r.flip);
    const root = this.add(s.add.container(0, 0, [img]));
    root.setDepth(r.depth);
    const seed = Math.abs(Math.sin(r.x * 12.9898)) % 1;
    const life = 1.5;
    let since = -1;
    let party = 0;
    let called = false;
    const place = (t: number, px: number) => {
      const w = t + seed * 10;
      let x = r.x;
      let y = r.y;
      let rot = 0;
      let react = false;
      if (r.act === "bob") y -= Math.abs(Math.sin(w * 2.1)) * 2;
      else if (r.act === "sway") rot = Math.sin(w * 2) * 0.045;
      else if (r.act === "hop") {
        const u = (w / (0.95 + seed * 0.4)) % 1;
        y -= u < 0.3 ? Math.sin((u / 0.3) * Math.PI) * (8 + seed * 4) : 0;
        react = u < 0.3 && u > 0.06;
      } else if (r.act === "dance") {
        rot = Math.sin(w * 4.2) * 0.06;
        x += Math.sin(w * 2.1) * 4;
        y -= Math.abs(Math.sin(w * 4.2)) * 3;
        react = Math.floor(w * 2.1) % 2 === 0;
      } else if (r.act === "frames") react = Math.floor(w * 1.7) % 2 === 0;
      const busy = r.react !== "none" && since >= 0 && since < life;
      if (busy || party > 0) {
        const u = busy ? since : 0;
        if (party > 0 || r.react === "cheer") {
          y = r.y - Math.abs(Math.sin(t * 8 + seed * 3)) * 11;
          react = Math.floor(t * 6 + seed * 5) % 2 === 0;
        } else if (r.react === "startle") {
          y = r.y - (u < 0.3 ? Math.sin((u / 0.3) * Math.PI) * 13 : 0);
          rot = -0.09 * Math.max(0, 1 - u / 0.9);
          react = true;
        } else {
          react = true;
          rot = 0;
        }
      }
      const flip = r.follow ? px > r.x + 30 : !!r.flip;
      img.setTexture(react ? e.cheer : e.idle).setPosition(x, y).setRotation(rot).setFlipX(flip);
    };
    this.cheers.push((x, power) => {
      if (r.react !== "none" && r.react !== "film" && r.who.id !== "morador-caramelo" && Math.abs(x - r.x) < 1300 && power >= 0.9) party = Math.max(party, 0.8 + power * 0.4);
    });
    this.actors.push({
      x: r.x,
      root,
      reset: () => {
        since = -1;
        party = 0;
        called = false;
        place(0, -Infinity);
      },
      update: (dt, t, px) => {
        if (since < 0 && px > r.x - 560 && px < r.x + 120) since = 0;
        if (since >= 0) since += dt;
        party = Math.max(0, party - dt);
        if (r.call && !called && since > 0.05) {
          called = true;
          this.bubble(r.call, r.x + 20, r.y - e.height - 10, 28);
        }
        place(t, px);
      },
    });
    place(0, -Infinity);
  }

  get stageHost() {
    const m = this.finishMascot;
    if (!m) return null;
    const top = this.finishBase - m.displayHeight;
    if (this.trackId === "arraia") return { x: m.x, top, base: this.finishBase, right: this.stage.right, roof: this.stage.roof };
    if (this.trackId === "christmas") return { x: m.x, top, base: this.finishBase, right: m.x + m.displayWidth / 2, roof: top };
    return null;
  }

  hostHop() {
    this.finishJump = 1.1;
  }

  finishLine(call: string, win: boolean) {
    this.finishJump = 1.6;
    this.cheer(this.finishMascot?.x ?? 0, 1.5);
    this.call?.root.destroy();
    const scene = this.b.scene;
    const size = 44;
    const text = scene.add.text(0, 0, call, { fontFamily: this.b.fonts.display, fontSize: `${size}px`, color: win ? CSS.white : CSS.ink, align: "center", lineSpacing: -6, wordWrap: { width: CALL_WRAP }, ...(win ? { stroke: CSS.ink, strokeThickness: 10 } : {}) }).setOrigin(0.5, 0.5);
    const tone = CALL_TONES[this.trackId] ?? CALL_TONES.default;
    const g = scene.add.graphics();
    const box = win ? drawBurst(g, text.width / 2 + 52, text.height / 2 + 42, tone.win) : drawBalloon(g, text.width + 56, text.height + 30, tone.lose, size);
    const root = scene.add.container(0, 0, [g, text]).setDepth(11).setAlpha(0);
    this.add(root);
    this.call = { root, w: box.w, h: box.h, win, scale: this.bubbleMin > size ? this.bubbleMin / size : 1, life: 0 };
  }

  private updateCall(dt: number, camX: number, halfW: number) {
    const c = this.call;
    if (!c) return;
    c.life += dt;
    if (c.life >= CALL_LIFE) {
      c.root.destroy();
      this.call = null;
      return;
    }
    const k = Math.min(1, c.life / CALL_POP);
    const pop = c.win ? 0.45 + 0.55 * Phaser.Math.Easing.Back.Out(k) : 0.9 + 0.1 * Phaser.Math.Easing.Sine.Out(k);
    const scale = c.scale * pop;
    const half = (c.w * scale) / 2 + 20;
    const x = Phaser.Math.Clamp(camX + halfW * 0.22, camX - halfW + half, Math.max(camX - halfW + half, camX + halfW - half));
    const drop = c.win ? 0 : (1 - Phaser.Math.Easing.Bounce.Out(k)) * -36 * c.scale;
    const wiggle = c.win ? Math.sin(c.life * 15) * 0.05 * Math.max(0, 1 - c.life / 1.1) : Math.sin(c.life * 3) * 0.015;
    c.root.setPosition(x, this.callY - (c.h / 2) * c.scale + drop);
    c.root.setScale(scale).setRotation((c.win ? -0.06 : 0.05) + wiggle);
    c.root.setAlpha(Math.min(1, c.life / 0.12, Math.max(0, (CALL_LIFE - c.life) / 0.5)));
  }

  reset() {
    for (const a of this.actors) a.reset();
    for (const f of this.fans) f.cheer = 0;
    this.finishJump = 0;
    this.call?.root.destroy();
    this.call = null;
    this.setLights(0);
  }

  update(dt: number, t: number, px: number, speed: number, camX: number, halfW: number) {
    this.updateCall(dt, camX, halfW);
    if (this.bubbles.length) {
      this.bubbles = this.bubbles.filter((b) => b.root.active);
      for (const b of this.bubbles) {
        const scale = b.root.scaleX;
        const half = (b.w * scale) / 2 + this.bubbleMin * 0.5;
        const h = b.h * scale;
        const x = Phaser.Math.Clamp(b.x, camX - halfW + half, Math.max(camX - halfW + half, camX + halfW - half));
        this.shiftBubble(b, (x - b.x) / scale);
        if (b.root.y - h < this.bubbleTop) b.root.y = this.bubbleTop + h;
        if (this.avoid.some((a) => x + half > a.x && x - half < a.right && b.root.y > a.y && b.root.y - h < a.bottom)) b.root.setAlpha(Math.min(b.root.alpha, 0.2));
      }
    }
    for (const a of this.actors) {
      const on = Math.abs(a.x - camX) < halfW + 2600;
      a.root.setVisible(on);
      if (on) a.update(dt, t, px, speed);
    }
    for (const f of this.fans) {
      const on = Math.abs(f.x - camX) < halfW + 400;
      f.img.setVisible(on);
      if (!on) continue;
      f.cheer = Math.max(0, f.cheer - dt);
      const cheering = f.cheer > 0;
      f.img.setTexture(cheering && Math.floor(t * 6 + f.phase) % 2 === 0 ? f.keys[1] : f.keys[0]);
      f.img.setY(f.base - (cheering ? Math.abs(Math.sin(t * 9 + f.phase)) * f.jump : Math.abs(Math.sin(t * 2 + f.phase)) * 3));
    }
    if (this.finishMascot) {
      this.finishJump = Math.max(0, this.finishJump - dt);
      const jump = this.finishJump > 0 ? Math.abs(Math.sin(t * 10)) * 40 : 0;
      this.finishMascot.setY(this.finishBase - jump);
    }
  }
}
