import * as Phaser from "phaser";
import { rectButton } from "@/games/kit/button";
import { cartoonText, fitText, plate } from "@/games/kit/ui";
import type { TalentCopy } from "../copy";
import type { BandMember, SongId } from "../song/notation";
import { IconPool, MEMBER_COLOR, RING_GAP, TALLY_GAP, drawBeatLine, drawBurst, drawCall, drawEcho, drawNote, drawRegion, drawRingBase, drawRingFront, drawSparks, drawTail, drawTailEnd, drawTally, drawTrack, ghostAlpha, ribbon, type Spark } from "./lane";
import { CSS, HEX } from "@/games/kit/colors";
import { portraitDisc } from "@/games/kit/dialog";
import { ART_FILES } from "./artManifest";

export type CardButtonId = "primary";
export type CardMode = "row" | "stacked" | "phone";
export type DemoKind = "learn" | "tap" | "hold" | "echo" | "offbeat" | "static" | "medley";

export type CardContent = {
  kicker: string;
  title: string;
  lead: string;
  faces: readonly string[];
  demo: DemoKind | null;
  how: string;
  primary: { label: string; icon: string } | null;
  footer: string;
  footerIcon?: string;
};

const AVATAR_R: Record<CardMode, number> = { row: 46, stacked: 52, phone: 96 };
const BAND_R: Record<CardMode, number> = { row: 36, stacked: 40, phone: 62 };
const BAND_GAP = 14;
const MAX_FACES = 4;
const PHONE_DEMO = { w: 330, minH: 580 };
const AVATAR_GAP = 14;
const AVATAR_FRAME: Record<string, { fill: number; drop: number }> = { "host-happy": { fill: 1.55, drop: 0.72 } };
const AVATAR_FIT = { fill: 0.98, drop: 0.14 };
const NECK_Y = -111;

export const DEMO_OF: Record<SongId, DemoKind> = { theme: "tap", signoff: "hold", recess: "echo", street: "offbeat", static: "static", medley: "medley", encore: "medley" };

type DemoItem = { beat: number; kind: "tap" | "hold" | "call" | "echo"; end?: number; who: BandMember };
type DemoSpec = { loop: number; items: DemoItem[]; regions?: { from: number; to: number; kind: "call" | "echo" | "static" }[]; strongBeats?: boolean; listen?: [number, number]; tapHere?: boolean };

const DEMOS: Record<DemoKind, DemoSpec> = {
  learn: { loop: 2, items: [{ beat: 0, kind: "tap", who: "deco" }], tapHere: true },
  tap: { loop: 4, items: [0, 1, 2, 3].map((beat) => ({ beat, kind: "tap", who: "deco" })) },
  hold: {
    loop: 6,
    items: [
      { beat: 0, kind: "hold", end: 2.5, who: "lina" },
      { beat: 4, kind: "tap", who: "lina" },
    ],
  },
  echo: {
    loop: 8,
    items: [
      { beat: 0, kind: "call", who: "mila" },
      { beat: 1, kind: "call", who: "mila" },
      { beat: 2, kind: "call", who: "mila" },
      { beat: 4, kind: "echo", who: "mila" },
      { beat: 5, kind: "echo", who: "mila" },
      { beat: 6, kind: "echo", who: "mila" },
    ],
    regions: [
      { from: 0, to: 4, kind: "call" },
      { from: 4, to: 8, kind: "echo" },
    ],
    listen: [-0.5, 2.3],
  },
  offbeat: { loop: 4, items: [0.5, 1.5, 2.5, 3.5].map((beat) => ({ beat, kind: "tap", who: "bruno" })), strongBeats: true },
  static: { loop: 8, items: [0, 1, 2, 3, 4, 5, 6, 7].map((beat) => ({ beat, kind: "tap", who: "404" })), regions: [{ from: 3, to: 7, kind: "static" }] },
  medley: {
    loop: 6,
    items: [
      { beat: 0, kind: "tap", who: "deco" },
      { beat: 1, kind: "tap", who: "bruno" },
      { beat: 2, kind: "hold", end: 3.5, who: "lina" },
      { beat: 4.5, kind: "tap", who: "mila" },
    ],
  },
};

const BEAT_MS = 540;
const PRESS_MS = 150;
const POPUP_RISE = 16;

function wrapLines(text: Phaser.GameObjects.Text, content: string, max: number) {
  text.setWordWrapWidth(max);
  const count = text.getWrappedText(content).length;
  if (count < 2) return content;
  const sentences = content.match(/[^.!?]+[.!?]+/g)?.map((s) => s.trim()) ?? [];
  const widthOf = (line: string) => (text.getWrappedText(line).length === 1 ? text.setText(line).width : Infinity);
  const found = { lines: null as string[] | null, width: Infinity };
  const split = (from: number, left: number, lines: string[]) => {
    if (left === 1) {
      const all = [...lines, sentences.slice(from).join(" ")];
      const widest = Math.max(...all.map(widthOf));
      if (widest < found.width) Object.assign(found, { lines: all, width: widest });
      return;
    }
    for (let end = from + 1; end <= sentences.length - left + 1; end += 1) split(end, left - 1, [...lines, sentences.slice(from, end).join(" ")]);
  };
  if (sentences.length >= count && sentences.join(" ") === content.trim()) split(0, count, []);
  if (found.lines) return found.lines.join("\n");
  let lo = max / 2;
  let hi = max;
  while (hi - lo > 4) {
    const mid = (lo + hi) / 2;
    text.setWordWrapWidth(mid);
    if (text.getWrappedText(content).length > count) lo = mid;
    else hi = mid;
  }
  text.setWordWrapWidth(hi);
  const lines = text.getWrappedText(content);
  text.setWordWrapWidth(max);
  return lines.join("\n");
}

type Geometry = { w: number; h: number; hitX: number; laneY: number; r: number; ppb: number };

class DemoLane {
  readonly root: Phaser.GameObjects.Container;
  private g: Phaser.GameObjects.Graphics;
  private icons: IconPool;
  private ghostG: Phaser.GameObjects.Graphics;
  private ghostIcons: IconPool;
  private front: Phaser.GameObjects.Graphics;
  private hand: Phaser.GameObjects.Image;
  private ear: Phaser.GameObjects.Container;
  private popup: Phaser.GameObjects.Text;
  private popupBg: Phaser.GameObjects.Graphics;
  private popupBox: Phaser.GameObjects.Container;
  private tags: Phaser.GameObjects.Text[] = [];
  private noise: Phaser.GameObjects.TileSprite;
  private kind: DemoKind = "tap";
  private t0 = 0;
  private last = 0;
  private sparks: Spark[] = [];
  private flash = { born: -Infinity, color: HEX.sun };
  private popupBorn = -Infinity;
  private pressUntil = -Infinity;
  private geo: Geometry = { w: 0, h: 0, hitX: 0, laneY: 0, r: 0, ppb: 0 };

  constructor(
    private scene: Phaser.Scene,
    private copy: TalentCopy,
    private fonts: { display: string; body: string },
    private reduced: boolean,
    private vertical: boolean,
    tagSize: number,
  ) {
    const upright = vertical ? Math.PI / 2 : 0;
    this.g = scene.add.graphics();
    this.noise = scene.add.tileSprite(0, 0, 10, 10, "talent-static").setOrigin(0, 0.5).setTileScale(3).setVisible(false);
    this.ghostG = scene.add.graphics();
    this.front = scene.add.graphics();
    this.hand = scene.add.image(0, 0, "icon-pointer").setOrigin(0.5, 0).setRotation(upright);
    this.ear = scene.add.container(0, 0, [scene.add.image(0, 0, "icon-ear-ink"), scene.add.image(0, 0, "icon-ear")]).setVisible(false).setRotation(upright);
    this.popup = cartoonText(scene, 0, 0, "", { size: Math.round(tagSize * 1.3), color: CSS.sun, font: fonts.display, stroke: 0.22, shadow: false }).setOrigin(0.5);
    this.popupBg = scene.add.graphics();
    this.popupBox = scene.add.container(0, 0, [this.popupBg, this.popup]).setRotation(upright).setVisible(false);
    this.popup.setText(copy.marks.perfect);
    for (let i = 0; i < 3; i += 1) this.tags.push(cartoonText(scene, 0, 0, "", { size: tagSize, color: CSS.cream, font: fonts.display, stroke: 0.2, shadow: false }).setOrigin(0, 0.5).setVisible(false));
    this.root = scene.add.container(0, 0, [this.g, this.noise, this.ghostG, this.front, this.ear, ...this.tags, this.popupBox, this.hand]).setRotation(-upright);
    this.icons = new IconPool(() => {
      const icon = scene.add.image(0, 0, "icon-note").setRotation(upright);
      this.root.addAt(icon, this.root.getIndex(this.noise));
      return icon;
    });
    this.ghostIcons = new IconPool(() => {
      const icon = scene.add.image(0, 0, "icon-note").setRotation(upright);
      this.root.addAt(icon, this.root.getIndex(this.front));
      return icon;
    });
  }

  headroom() {
    return Math.round(this.popup.height + 6 + 6 + POPUP_RISE + 10);
  }

  place(x: number, y: number, w: number, h: number) {
    this.root.setVisible(true).setPosition(x, this.vertical ? y + h : y);
  }

  setup(kind: DemoKind, w: number, h: number) {
    this.kind = kind;
    if (this.vertical) {
      const r = Math.round(Math.min(52, h * 0.16));
      const hitX = Math.round(r * 3.4);
      this.geo = { w, h, hitX, laneY: Math.round(h / 2), r, ppb: Math.round(Math.min(180, (w - hitX - 10) / 3.3)) };
    } else {
      const r = Math.round(Math.min(34, h * 0.19));
      this.geo = { w, h, hitX: Math.round(r * 3.4), laneY: Math.round(h / 2), r, ppb: Math.round(Math.min(180, (w - r * 4) / 4.4)) };
    }
    this.hand.setOrigin(0.33, 0.06).setScale((this.geo.r * 1.7) / this.hand.height);
    this.t0 = performance.now() - BEAT_MS * 1.6;
    this.last = -Infinity;
    this.sparks = [];
    this.popupBox.setVisible(false);
  }

  update(now: number) {
    const { w, h, hitX, laneY, r, ppb } = this.geo;
    const spec = DEMOS[this.kind];
    const beat = (now - this.t0) / BEAT_MS;
    const g = this.g;
    const f = this.front;
    g.clear();
    f.clear();
    this.ghostG.clear();
    this.icons.begin();
    this.ghostIcons.begin();
    plate(g, 0, 0, w, h, { fill: HEX.plum700 });
    const track = { x: 10, y: 10, w: w - 20, h: h - 20 };
    drawTrack(g, track, laneY, r);
    const left = track.x + 6;
    const right = track.x + track.w - 6;
    const loopStart = Math.floor(beat / spec.loop) * spec.loop;
    const xOf = (b: number) => hitX + (b - beat) * ppb;
    const edge = (x: number) => Math.max(0, Math.min(1, (right - x) / (r * 1.6)));
    let tag = 0;
    let staticSpan: [number, number] | null = null;
    for (let k = -1; k <= 2; k += 1) {
      const base = loopStart + k * spec.loop;
      for (const region of spec.regions ?? []) {
        const x0 = Math.max(left, xOf(base + region.from));
        const x1 = Math.min(right, xOf(base + region.to));
        if (x1 <= x0) continue;
        if (region.kind === "static") {
          staticSpan = [x0, x1];
          continue;
        }
        const call = region.kind === "call";
        drawRegion(g, x0, x1, laneY, r, call ? HEX.plum600 : HEX.sun, call ? 0.75 : 0.3, call ? null : xOf(base + region.from));
        const text = this.tags[tag];
        const marks = spec.items.filter((item) => item.kind === region.kind && item.beat >= region.from && item.beat < region.to);
        const gap = TALLY_GAP * 0.8;
        if (text) text.setText(call ? this.copy.milaTurn : this.copy.yourTurn);
        const floor = x0 < hitX + r + RING_GAP + 30 ? hitX + r + RING_GAP + 30 : x0 + 8;
        const tx = text ? Math.min(x1 - text.width - marks.length * gap - 12, Math.max(floor, xOf(base + region.from) + 8)) : 0;
        if (text && tx >= floor - 1) {
          tag += 1;
          text.setColor(call ? CSS.plum300 : CSS.sun).setPosition(tx, track.y + 16).setVisible(true);
          marks.forEach((item, i) => {
            const x = text.x + text.width + 4 + gap / 2 + i * gap;
            if (x > left + 8 && x < x1 - 8) drawTally(g, x, track.y + 16, call ? "call" : "echo", base + item.beat <= beat ? "done" : "waiting");
          });
        }
      }
    }
    for (let b = Math.floor(beat - 3); b <= beat + 8; b += 1) {
      const x = xOf(b);
      if (x > left + 4 && x < right - 4) drawBeatLine(g, x, laneY, r, spec.strongBeats === true || b % 4 === 0);
    }
    let holding = false;
    const holdEnds: { x: number; color: number }[] = [];
    for (let k = -1; k <= 2; k += 1) {
      const base = loopStart + k * spec.loop;
      for (const item of spec.items) {
        const at = base + item.beat;
        const x = xOf(at);
        const color = MEMBER_COLOR[item.who];
        if (item.kind === "hold" && item.end !== undefined) {
          const end = base + item.end;
          const xEnd = xOf(end);
          if (xEnd < left - r || x > right + r) continue;
          if (at <= beat && end > beat) {
            holding = true;
            drawTail(g, hitX, xEnd, laneY, r, color, 0.9, left, right);
            drawNote(g, this.icons, hitX, laneY, r, color, 1, false);
            if (xEnd <= right) holdEnds.push({ x: xEnd, color });
          } else if (at > beat) {
            drawTail(g, x, xEnd, laneY, r, color, 0.75 * edge(x), left, right);
            if (x < right) drawNote(g, this.icons, x, laneY, r, color, edge(x), false);
          }
          continue;
        }
        if (x < left - r || x > right) continue;
        if (item.kind === "call") {
          const alpha = x < hitX ? Math.max(0, 1 - (hitX - x) / 90) : edge(x);
          drawCall(g, x, laneY, r, alpha);
          continue;
        }
        if (at <= beat) continue;
        const hidden = staticSpan !== null && x >= staticSpan[0] - r * 0.4 && x <= staticSpan[1] + r * 0.4;
        if (hidden) {
          drawNote(this.ghostG, this.ghostIcons, x, laneY, r, color, ghostAlpha("lost", Math.round(at * 4), now, this.reduced, at - beat) * edge(x));
          continue;
        }
        if (item.kind === "echo") drawEcho(g, x, laneY, r, edge(x));
        else drawNote(g, this.icons, x, laneY, r, color, edge(x));
      }
    }
    this.icons.end();
    this.ghostIcons.end();
    if (staticSpan) {
      const [x0, x1] = staticSpan;
      const half = ribbon(r) - 3;
      this.noise.setVisible(true).setPosition(x0, laneY).setSize(x1 - x0, half * 2);
      this.noise.tilePositionX = beat * 30;
      this.noise.tilePositionY = this.reduced ? 0 : now * 0.01;
      const text = this.tags[tag];
      if (text && x1 - x0 > 100) {
        tag += 1;
        text.setText(this.copy.noSignal).setColor(CSS.cream);
        text.setPosition((x0 + x1) / 2 - text.width / 2, track.y + 16).setVisible(true);
      }
    } else {
      this.noise.setVisible(false);
    }
    if (spec.tapHere && this.tags[tag]) {
      this.tags[tag].setText(this.copy.tapHere.toUpperCase()).setColor(CSS.sun).setPosition(hitX + r + RING_GAP + 28, track.y + 16).setVisible(true);
      tag += 1;
    }
    for (let i = tag; i < this.tags.length; i += 1) this.tags[i].setVisible(false);
    this.fireEvents(spec, beat, now);
    const flashK = Math.max(0, 1 - (now - this.flash.born) / 260);
    const pulse = this.reduced ? 0 : Math.max(0, 1 - (((beat % 1) + 1) % 1) * 4);
    const phase = beat - loopStart;
    const listen = spec.listen !== undefined && ((phase >= spec.listen[0] && phase < spec.listen[1]) || phase - spec.loop >= spec.listen[0]);
    const ring = { pulse, flash: flashK, flashColor: this.flash.color, shake: 0, holding, listen, press: Math.max(0, 1 - (now - (this.pressUntil - PRESS_MS)) / 110) };
    this.ear.setVisible(listen).setPosition(hitX, laneY).setScale((r * 1.2) / 96);
    drawRingBase(f, hitX, laneY, r, ring);
    drawRingFront(f, hitX, laneY, r, ring);
    for (const end of holdEnds) drawTailEnd(f, end.x, laneY, r, end.color, 1, true);
    if (flashK > 0) drawBurst(f, hitX, laneY, r, this.flash.color, 1 - flashK);
    this.sparks = this.sparks.filter((s) => now - s.born < 380);
    drawSparks(f, hitX, laneY, r, this.sparks, now, 380);
    const pressed = holding || now < this.pressUntil;
    const reach = pressed ? r * 0.2 : r * 0.62;
    this.hand.setPosition(this.vertical ? hitX - reach : hitX + reach, laneY + reach).setAlpha(pressed ? 1 : 0.9);
    const age = (now - this.popupBorn) / 620;
    const rise = this.reduced ? 0 : age * POPUP_RISE;
    if (age >= 0 && age < 1) {
      const ph = this.popup.height + 6;
      if (this.vertical) this.popupBox.setPosition(hitX + r + RING_GAP + 18 + ph / 2 + rise, laneY);
      else this.popupBox.setPosition(hitX, -ph / 2 - 6 - rise);
      this.popupBox.setVisible(true).setAlpha(1 - age * age);
    } else this.popupBox.setVisible(false);
    this.last = beat;
  }

  private fireEvents(spec: DemoSpec, beat: number, now: number) {
    if (!Number.isFinite(this.last) || beat <= this.last) return;
    const base = Math.floor(this.last / spec.loop) * spec.loop;
    for (let k = 0; k <= 1; k += 1) {
      for (const item of spec.items) {
        const at = base + k * spec.loop + item.beat;
        if (item.kind === "call") {
          if (at > this.last && at <= beat) this.flash = { born: now, color: HEX.plum300 };
          continue;
        }
        if (at > this.last && at <= beat) this.hit(item.kind === "hold" ? null : "perfect", MEMBER_COLOR[item.who], now, item.kind === "hold");
        if (item.kind === "hold" && item.end !== undefined) {
          const end = base + k * spec.loop + item.end;
          if (end > this.last && end <= beat) this.hit("held", HEX.sun, now, false);
        }
      }
    }
  }

  private hit(mark: "perfect" | "held" | null, color: number, now: number, hold: boolean) {
    this.pressUntil = now + PRESS_MS;
    this.flash = { born: now, color: hold ? color : HEX.sun };
    this.sparks.push({ born: now, color: hold ? color : HEX.sun, seed: now % 7 });
    if (mark) {
      this.popup.setText(this.copy.marks[mark]);
      const pw = this.popup.width + 28;
      const ph = this.popup.height + 6;
      this.popupBg.clear();
      plate(this.popupBg, -pw / 2, -ph / 2, pw, ph, { tier: "chip", radius: ph / 2, fill: HEX.plum800 });
      this.popupBorn = now;
    }
  }
}

type Avatar = { bg: Phaser.GameObjects.Graphics; face: Phaser.GameObjects.Image; mask: Phaser.GameObjects.Graphics };

type Button = { id: CardButtonId; root: Phaser.GameObjects.Container; box: Phaser.Geom.Rectangle; face: (down: boolean) => void };

export class ShowCard {
  readonly root: Phaser.GameObjects.Container;
  private bg: Phaser.GameObjects.Graphics;
  private kickerBg: Phaser.GameObjects.Graphics;
  private kicker: Phaser.GameObjects.Text;
  private title: Phaser.GameObjects.Text;
  private lead: Phaser.GameObjects.Text;
  private avatars: Avatar[];
  private how: Phaser.GameObjects.Text;
  private footer: Phaser.GameObjects.Text;
  private footerIcon: Phaser.GameObjects.Image;
  private demo: DemoLane;
  private buttons: Button[] = [];
  private buttonLayer: Phaser.GameObjects.Container;
  private demoOn = false;
  private stacked: boolean;
  private w: number;
  private x0: number;
  private top: number;
  private height = 0;

  constructor(
    private scene: Phaser.Scene,
    private copy: TalentCopy,
    private fonts: { display: string; body: string },
    private box: { cx: number; top: number; w: number; maxH: number },
    private sizes: { title: number; body: number; small: number; tag: number },
    private mode: CardMode,
    reduced: boolean,
  ) {
    this.stacked = mode !== "row";
    this.w = box.w;
    this.x0 = box.cx - box.w / 2;
    this.top = box.top;
    this.bg = scene.add.graphics();
    this.kickerBg = scene.add.graphics();
    this.kicker = cartoonText(scene, 0, 0, "", { size: sizes.small, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    this.title = cartoonText(scene, 0, 0, "", { size: sizes.title, color: CSS.sun, font: fonts.display, stroke: 0.18 }).setOrigin(0.5);
    this.lead = scene.add.text(0, 0, "", { fontFamily: fonts.body, fontStyle: "700", fontSize: `${sizes.body}px`, color: CSS.ink, align: "center", lineSpacing: 4 }).setOrigin(0, 0);
    this.avatars = Array.from({ length: MAX_FACES }, () => {
      const bg = scene.add.graphics();
      const face = scene.add.image(0, 0, "head-deco-happy").setOrigin(0.5).setVisible(false);
      const mask = scene.make.graphics({}, false);
      face.setMask(mask.createGeometryMask());
      return { bg, face, mask };
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.avatars.forEach((a) => a.mask.destroy()));
    this.demo = new DemoLane(scene, copy, fonts, reduced, mode === "phone", sizes.tag);
    this.how = scene.add.text(0, 0, "", { fontFamily: fonts.display, fontSize: `${sizes.body + 2}px`, color: CSS.ink, align: "center", lineSpacing: 2 }).setOrigin(0.5, 0);
    this.buttonLayer = scene.add.container(0, 0);
    this.footerIcon = scene.add.image(0, 0, "icon-sound").setOrigin(0, 0.5);
    this.footer = scene.add.text(0, 0, "", { fontFamily: fonts.display, fontSize: `${sizes.small - 2}px`, color: CSS.ink, align: "left", lineSpacing: 2 }).setOrigin(0, 0.5);
    this.root = scene.add
      .container(this.x0, this.top, [this.bg, this.kickerBg, this.kicker, this.title, ...this.avatars.flatMap((a) => [a.bg, a.face]), this.lead, this.demo.root, this.how, this.buttonLayer, this.footerIcon, this.footer])
      .setDepth(30)
      .setVisible(false);
  }

  get visible() {
    return this.root.visible;
  }

  bounds() {
    return { x: this.x0, y: this.top - 30, w: this.w, h: this.height + 30 };
  }

  show(c: CardContent) {
    const pad = 44;
    const inner = this.w - pad * 2;
    const mid = this.w / 2;
    let y = 38;
    this.kicker.setText(c.kicker.toUpperCase());
    this.title.setText(c.title.toUpperCase()).setFontSize(this.sizes.title);
    fitText(this.title, inner, this.sizes.title, 36);
    this.title.setPosition(mid, y + this.title.height / 2);
    y += this.title.height + 6;
    const column = this.mode === "phone" && c.demo !== null;
    const demoW = column ? PHONE_DEMO.w : 264;
    const textW = inner - demoW - 34;
    const faces = c.faces.slice(0, MAX_FACES);
    const credit = faces.length > 0;
    this.lead.setFontFamily(credit ? this.fonts.display : this.fonts.body).setFontStyle(credit ? "" : "700").setFontSize(column ? this.sizes.body + 4 : this.sizes.body);
    this.how.setFontSize(column ? this.sizes.body + 8 : this.sizes.body + 2);
    this.lead.setText(wrapLines(this.lead, c.lead, column ? textW : inner));
    let textBottom = y;
    for (const a of this.avatars) {
      a.bg.clear();
      a.face.setVisible(false);
    }
    const r = faces.length > 1 ? BAND_R[this.mode] : AVATAR_R[this.mode];
    if (!column && credit) {
      const cy = y + 8 + r;
      this.placeAvatars(faces, mid, cy, r);
      this.lead.setPosition(mid - this.lead.width / 2, cy + r + AVATAR_GAP);
      textBottom = this.lead.y + this.lead.height;
      y = textBottom + 10;
    } else if (!column) {
      this.lead.setPosition(mid - this.lead.width / 2, y);
      textBottom = y + this.lead.height;
      y += this.lead.height + 18;
    }
    this.demoOn = c.demo !== null;
    if (column && c.demo) {
      y += 8;
      const textX = pad + demoW + 34 + textW / 2;
      this.how.setText(wrapLines(this.how, c.how, textW));
      const leadH = credit ? r * 2 + AVATAR_GAP + this.lead.height : this.lead.height;
      const textH = leadH + 26 + (c.how ? this.how.height : 0);
      const demoH = Math.round(Math.max(textH + 64, PHONE_DEMO.minH));
      this.demo.place(pad, y, demoW, demoH);
      this.demo.setup(c.demo, demoH, demoW);
      let ty = y + (demoH - textH) / 2;
      if (credit) {
        this.placeAvatars(faces, textX, ty + r, r);
        this.lead.setPosition(textX - this.lead.width / 2, ty + r * 2 + AVATAR_GAP);
      } else {
        this.lead.setPosition(textX - this.lead.width / 2, ty);
      }
      ty += leadH + 26;
      this.how.setPosition(textX, ty);
      y += demoH + 30;
    } else {
      const demoH = this.stacked ? 184 : 156;
      if (c.demo) {
        y = Math.max(y + 18, textBottom + this.demo.headroom());
        this.demo.place(pad, y, inner, demoH);
        this.demo.setup(c.demo, inner, demoH);
        y += demoH + 22;
      } else {
        this.demo.root.setVisible(false);
      }
      this.how.setText(wrapLines(this.how, c.how, inner)).setPosition(mid, y);
      y += c.how ? this.how.height + 16 : 6;
    }
    y = this.layoutButtons(c, y, inner);
    this.footer.setText(c.footer).setWordWrapWidth(inner - 44).setVisible(c.footer !== "");
    this.footerIcon.setTexture(c.footerIcon ?? "icon-sound").setVisible(c.footer !== "");
    this.footerIcon.setScale(Math.min(1, 40 / this.footerIcon.height));
    if (c.footer) {
      const fw = this.footerIcon.displayWidth + 10 + this.footer.width;
      const fy = y + Math.max(this.footer.height, 30) / 2 + 4;
      this.footerIcon.setPosition(mid - fw / 2, fy);
      this.footer.setPosition(mid - fw / 2 + this.footerIcon.displayWidth + 10, fy);
      y += Math.max(this.footer.height, 30) + 24;
    } else {
      y += 12;
    }
    const h = y;
    this.height = h;
    this.bg.clear();
    plate(this.bg, 0, 0, this.w, h, { tier: "card", radius: 34 });
    this.bg.lineStyle(4, HEX.sun, 1).strokeRoundedRect(12, 12, this.w - 24, h - 24, 26);
    const kw = this.kicker.width + 40;
    const kh = Math.max(44, Math.round(this.sizes.small * 1.45));
    this.kickerBg.clear();
    plate(this.kickerBg, mid - kw / 2, -kh / 2, kw, kh, { tier: "chip", radius: 14, fill: HEX.mint });
    this.kicker.setPosition(mid, 0);
    const top = Math.max(16, this.box.top + (this.box.maxH - h) / 2);
    this.top = top;
    this.root.setPosition(this.x0, top).setVisible(true);
    for (const a of this.avatars) a.mask.setPosition(this.x0, top);
    for (const b of this.buttons) b.box.setPosition(this.x0 + (b.root.x - b.box.width / 2), top + (b.root.y - b.box.height / 2));
  }

  private placeAvatars(keys: readonly string[], cx: number, cy: number, r: number) {
    const step = r * 2 + BAND_GAP;
    keys.forEach((key, i) => {
      const { bg, face, mask } = this.avatars[i];
      const x = cx + (i - (keys.length - 1) / 2) * step;
      portraitDisc(bg, mask, x, cy, r, HEX.sunPale);
      face.setTexture(key).setVisible(true);
      const frame = AVATAR_FRAME[key] ?? AVATAR_FIT;
      face.setScale((r * 2 * frame.fill) / Math.max(face.width, face.height));
      const art = ART_FILES[key];
      const neck = !AVATAR_FRAME[key] && key.startsWith("head-") && art ? cy + r - ((NECK_Y - art[1]) / art[3] - 0.5) * face.displayHeight : null;
      face.setPosition(x, neck ?? cy + r * frame.drop);
    });
  }

  private layoutButtons(c: CardContent, y: number, inner: number) {
    this.buttonLayer.removeAll(true);
    this.buttons = [];
    if (!c.primary) return y;
    const h = this.mode === "phone" ? 108 : this.stacked ? 86 : 76;
    const w = Math.min(inner, this.mode === "phone" ? 720 : 520);
    const size = this.sizes.body + 6;
    const g = this.scene.add.graphics();
    const text = cartoonText(this.scene, 0, 0, c.primary.label.toUpperCase(), { size, color: CSS.ink, font: this.fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    fitText(text, w - 86, size, Math.round(size * 0.6));
    const img = this.scene.add.image(0, 0, c.primary.icon).setOrigin(0.5);
    img.setScale((size * 1.05) / img.height);
    const total = img.displayWidth + 12 + text.width;
    img.setPosition(-total / 2 + img.displayWidth / 2, 0);
    text.setX(-total / 2 + img.displayWidth + 12 + text.width / 2);
    const face = (down: boolean) => {
      const press = rectButton(g, w, h, HEX.sun, down);
      text.setY(press);
      img.setY(press);
    };
    face(false);
    const root = this.scene.add.container(this.w / 2, y + h / 2, [g, text, img]);
    this.buttonLayer.add(root);
    this.buttons.push({ id: "primary", root, box: new Phaser.Geom.Rectangle(0, 0, w, h), face });
    return y + h + 18;
  }

  hide() {
    this.root.setVisible(false);
    this.demoOn = false;
  }

  update(now: number) {
    if (this.root.visible && this.demoOn) this.demo.update(now);
  }

  buttonAt(x: number, y: number): CardButtonId | null {
    if (!this.root.visible) return null;
    return this.buttons.find((b) => b.box.contains(x, y))?.id ?? null;
  }

  press(id: CardButtonId | null) {
    for (const b of this.buttons) b.face(b.id === id);
  }
}
