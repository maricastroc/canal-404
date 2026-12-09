import * as Phaser from "phaser";
import { BALLOON_FONT, speechBalloon, thoughtBalloon } from "../../kit/ui";
import { CHAR_RES } from "../config";
import type { FolkKey } from "../save";
import type { Mood } from "../story";
import { CSS, HEX } from "@/games/kit/colors";

export type NpcOpts = { scale?: number; flip?: boolean; depth?: number; frames?: Partial<Record<Mood, string>>; blink?: string; idle?: string; look?: string; bob?: number; follow?: boolean; notice?: number };

const NO_TURN = new Set(["tilt", "mascot", "lento"]);

const BARK_K = 28 / BALLOON_FONT;

export function barkBubble(scene: Phaser.Scene, text: string, font: string, reduced: boolean, thought: { side: -1 | 0 | 1 } | null = null, room: [number, number, number] | null = null) {
  const t = scene.add.text(0, 0, text, { fontFamily: font, fontSize: "28px", fontStyle: "700", color: CSS.ink, align: "center", wordWrap: { width: 380 }, padding: { x: 2, y: 4 } }).setOrigin(0.5, 1);
  const w = t.width + 40;
  const h = t.height + 22;
  const g = scene.add.graphics();
  if (thought) {
    const { side } = thought;
    const left = side === 0 ? -w / 2 : side < 0 ? -w + 30 : -30;
    thoughtBalloon(g, left, -h - 30, w, h, { x: 0, y: 0 }, { k: BARK_K });
    t.setPosition(left + w / 2, -41);
  } else {
    let shift = 0;
    if (room) {
      const [at, lo, hi] = room;
      shift = Phaser.Math.Clamp(Math.max(0, lo - (at - w / 2)) + Math.min(0, hi - (at + w / 2)), 44 - w / 2, w / 2 - 44);
    }
    speechBalloon(g, -w / 2 + shift, -h, w, h, { x: 0, y: 18 }, { k: BARK_K });
    t.setPosition(shift, -11);
  }
  const box = scene.add.container(0, 0, [g, t]).setDepth(5860);
  if (!reduced) {
    box.setScale(0.4);
    scene.tweens.add({ targets: box, scale: 1, duration: 180, ease: "Back.easeOut" });
  }
  return box;
}

const DEFAULT_FRAMES: Record<FolkKey, Partial<Record<Mood, string>>> = {
  bigodes: { normal: "normal", talk: "talk", look: "look", happy: "happy", surprised: "surprised", sad: "look" },
  marola: { normal: "sad", talk: "talk", look: "look", happy: "happy", surprised: "talk", sad: "sad" },
  tilt: { normal: "normal", talk: "talk", look: "look", happy: "happy", surprised: "surprised", sad: "sad" },
  marisa: { normal: "normal", talk: "talk", look: "look", happy: "happy", surprised: "talk", sad: "normal" },
  psiu: { normal: "normal", talk: "talk", look: "look", happy: "happy", surprised: "talk", sad: "sad" },
  lento: { normal: "walk-a", talk: "talk", look: "walk-a", happy: "talk", surprised: "talk", sad: "walk-a" },
  mascot: { normal: "sleep", talk: "happy", look: "sleep", happy: "happy", surprised: "surprised", sad: "sleep" },
  capi: { normal: "normal", talk: "talk", look: "look", happy: "happy", surprised: "surprised", sad: "normal" },
  clique: { normal: "normal", talk: "talk", look: "look", happy: "happy", surprised: "surprised", sad: "sad" },
  cavuca: { normal: "walk-a", talk: "talk", look: "look", happy: "happy", surprised: "surprised", sad: "look" },
  chiado: { normal: "normal", talk: "happy", look: "look", happy: "happy", surprised: "surprised", sad: "look" },
  placar: { normal: "normal", talk: "talk", look: "look", happy: "happy", surprised: "surprised", sad: "sad" },
};

export class Npc {
  readonly sprite: Phaser.GameObjects.Image;
  readonly shadow: Phaser.GameObjects.Image | null;
  bubble: Phaser.GameObjects.Container | null = null;
  private barkBox: Phaser.GameObjects.Container | null = null;
  private barkUntil = 0;
  private seq: { keys: string[]; step: number; start: number } | null = null;
  private blinkKey: string | null = null;
  private blinkAt = 0;
  private blinkUntil = 0;
  private bubbleKind: string | null = null;
  private frames: Partial<Record<Mood, string>>;
  private mood: Mood = "normal";
  private holdUntil = 0;
  private nextLook = 0;
  private lookUntil = 0;
  private talking = false;
  private talkFlip = false;
  private noticing = false;
  private base: number;
  x: number;
  y: number;
  font = "Arial Black, Arial, sans-serif";

  constructor(
    private scene: Phaser.Scene,
    readonly id: FolkKey,
    x: number,
    y: number,
    private opts: NpcOpts,
    private reduced: boolean,
    shadow = true,
  ) {
    this.x = x;
    this.y = y;
    this.frames = { ...DEFAULT_FRAMES[id], ...opts.frames };
    this.base = (opts.scale ?? 1) / CHAR_RES;
    this.shadow = shadow ? scene.add.image(x, y + 2, "blob").setDisplaySize(140 * (opts.scale ?? 1), 34).setAlpha(0.45).setDepth((opts.depth ?? y) - 1) : null;
    this.sprite = scene.add
      .image(x, y, this.key("normal"))
      .setOrigin(0.5, 1)
      .setScale(this.base)
      .setFlipX(Boolean(opts.flip))
      .setDepth(opts.depth ?? y);
    const start = this.key("normal");
    this.blinkKey = opts.blink ? `${id}-${opts.blink}` : scene.textures.exists(`${id}-blink`) ? `${id}-blink` : id === "psiu" ? "psiu-sad" : null;
    this.blinkAt = 1200 + Math.random() * 3000;
    const pad = start === "mascot-sleep" ? 0 : id === "mascot" ? 10 : 8;
    this.sprite.setOrigin(0.5, 1 - (pad * CHAR_RES) / this.sprite.frame.realHeight);
    this.nextLook = 1500 + Math.random() * 2500;
  }

  private key(mood: Mood) {
    const frame = this.frames[mood] ?? this.frames.normal ?? "normal";
    return `${this.id}-${frame}`;
  }

  setFrames(frames: Partial<Record<Mood, string>>) {
    this.frames = { ...this.frames, ...frames };
    this.sprite.setTexture(this.key(this.mood));
  }

  setMood(mood: Mood, hold = 0, time = 0) {
    this.mood = mood;
    this.holdUntil = time + hold;
    this.sprite.setTexture(this.key(mood));
  }

  talk(on: boolean) {
    this.talking = on;
    if (!on) this.sprite.setTexture(this.key(this.mood));
  }

  blip() {
    if (!this.talking) return;
    this.talkFlip = !this.talkFlip;
    const talkKey = this.key("talk");
    const restKey = this.key(this.mood === "talk" ? "normal" : this.mood);
    this.sprite.setTexture(this.talkFlip ? talkKey : restKey);
  }

  setBubble(kind: string | null) {
    if (kind === this.bubbleKind) return;
    this.bubbleKind = kind;
    this.bubble?.destroy();
    this.bubble = null;
    if (!kind) return;
    const g = this.scene.add.graphics();
    speechBalloon(g, -26, -26, 52, 52, { x: 0, y: 36 }, { k: BARK_K, radius: 26, fill: kind === "?" ? HEX.plum300 : HEX.sun });
    const t = this.scene.add.text(0, 4, kind, { fontFamily: this.font, fontSize: "34px", color: CSS.ink }).setOrigin(0.5);
    this.bubble = this.scene.add.container(this.x, this.topY - 40, [g, t]).setDepth(5800);
  }

  bark(text: string, font: string, time: number) {
    this.barkBox?.destroy();
    this.barkBox = barkBubble(this.scene, text, font, this.reduced).setPosition(this.x, this.topY - 30);
    this.barkUntil = time + 2200 + text.length * 25;
  }

  walkFrame(frame: string, time: number) {
    if (this.talking || this.seq || time < this.holdUntil || this.noticing) return;
    const k = `${this.id}-${frame}`;
    if (this.sprite.texture.key !== k) this.sprite.setTexture(k);
  }

  get idle() {
    return !this.talking && !this.seq;
  }

  playSeq(keys: string[], step: number, time: number) {
    this.seq = { keys, step, start: time };
    this.holdUntil = time + keys.length * step;
  }

  get barkHeight() {
    return this.barkBox ? this.barkBox.getBounds().height + 10 : 0;
  }

  get busy() {
    return Boolean(this.seq) || this.talking;
  }

  get topY() {
    return this.sprite.y - this.sprite.displayHeight;
  }

  update(time: number, playerX: number, playerY = Infinity) {
    if (this.seq) {
      const i = Math.floor((time - this.seq.start) / this.seq.step);
      if (i >= this.seq.keys.length) {
        this.seq = null;
        this.sprite.setTexture(this.key(this.mood));
      } else {
        const k = `${this.id}-${this.seq.keys[i]}`;
        if (this.sprite.texture.key !== k) this.sprite.setTexture(k);
      }
    }
    if (this.barkBox) {
      this.barkBox.setPosition(this.x, this.topY - 30);
      if (time > this.barkUntil) {
        const b = this.barkBox;
        this.barkBox = null;
        if (this.reduced) b.destroy();
        else this.scene.tweens.add({ targets: b, alpha: 0, duration: 200, onComplete: () => b.destroy() });
      }
    }
    const restKey = this.key(this.mood);
    if (this.blinkKey && !this.talking && !this.seq && !this.reduced) {
      const k = this.sprite.texture.key;
      if (this.blinkUntil && time > this.blinkUntil) {
        this.blinkUntil = 0;
        if (k === this.blinkKey) this.sprite.setTexture(restKey);
      } else if (!this.blinkUntil && time > this.blinkAt && (k === restKey || k.includes("gaze"))) {
        this.blinkUntil = time + 130;
        this.blinkAt = time + 2200 + Math.random() * 3800;
        this.sprite.setTexture(this.blinkKey);
      }
      if (this.blinkUntil) return this.tail(time, playerX);
    }
    const noticeR = this.opts.notice ?? 360;
    const close = noticeR > 0 && Math.hypot(playerX - this.x, (playerY - this.y) * 1.3) < noticeR;
    if (!this.opts.follow && !this.talking && !this.seq && time >= this.holdUntil) {
      if (close) {
        if (!this.noticing) {
          this.noticing = true;
          this.lookUntil = 0;
          if (this.mood === "normal") this.sprite.setTexture(this.key("look"));
        }
        if (!NO_TURN.has(this.id)) this.sprite.setFlipX(playerX < this.x);
        return this.tail(time, playerX);
      }
      if (this.noticing) {
        this.noticing = false;
        this.nextLook = time + 1800 + Math.random() * 2000;
        this.sprite.setTexture(this.key(this.mood));
        if (!NO_TURN.has(this.id)) this.sprite.setFlipX(Boolean(this.opts.flip));
      }
    }
    if (this.opts.follow && !this.talking && !this.seq && time >= this.holdUntil && this.mood === "normal") {
      const dx = playerX - this.x;
      const want = dx < -170 ? `${this.id}-gaze-l` : dx > 170 ? `${this.id}-gaze-r` : restKey;
      if (this.sprite.texture.key !== want && this.scene.textures.exists(want)) this.sprite.setTexture(want);
      return this.tail(time, playerX);
    }
    if (!this.talking && !this.seq && time >= this.holdUntil) {
      if (time > this.nextLook && this.lookUntil < time) {
        this.lookUntil = time + 900 + Math.random() * 700;
        this.nextLook = this.lookUntil + 2200 + Math.random() * 2600;
        this.sprite.setTexture(this.key("look"));
        if (!this.opts.flip && this.id !== "tilt" && this.id !== "mascot") this.sprite.setFlipX(Math.random() < 0.5);
      } else if (this.lookUntil && time > this.lookUntil) {
        this.lookUntil = 0;
        this.sprite.setTexture(this.key(this.mood));
        if (!this.opts.flip && this.id !== "mascot") this.sprite.setFlipX(false);
      }
    }
    this.tail(time, playerX);
  }

  private tail(time: number, playerX: number) {
    if (this.talking && this.id !== "tilt" && this.id !== "mascot" && this.id !== "lento") this.sprite.setFlipX(playerX < this.x);
    const breathe = this.reduced ? 1 : 1 + Math.sin(time / (380 + (this.x % 7) * 20)) * (this.opts.bob ?? 0.018);
    this.sprite.setScale(this.base * (2 - breathe), this.base * breathe);
    if (this.bubble) {
      const bob = this.reduced ? 0 : Math.sin(time / 260) * 6;
      this.bubble.setPosition(this.x, this.topY - 34 + bob);
    }
  }

  moveTo(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.sprite.setPosition(x, y).setDepth(this.opts.depth ?? y);
    this.shadow?.setPosition(x, y + 2).setDepth((this.opts.depth ?? y) - 1);
  }

  destroy() {
    this.barkBox?.destroy();
    this.sprite.destroy();
    this.shadow?.destroy();
    this.bubble?.destroy();
  }
}
