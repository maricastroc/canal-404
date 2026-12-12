import * as Phaser from "phaser";
import { H, W } from "../config";
import { cartoonText, glyphOffset, plate, type Fonts } from "../../kit/ui";
import { CSS, HEX } from "@/games/kit/colors";
import { rectButton } from "@/games/kit/button";

const DEPTH = 8000;

export type VhsMode = "pause" | "play" | "rewind";
export type VhsLabels = Record<VhsMode, string>;

const VHS_ICON: Record<VhsMode, string> = { pause: "ui-vhs-pause", play: "ui-vhs-play", rewind: "ui-vhs-rewind" };

export function placeVhs(text: Phaser.GameObjects.Text, icon: Phaser.GameObjects.Image, shade: Phaser.GameObjects.Image, mode: VhsMode, size: number, shadow: number) {
  const x = text.x - text.width - size * 0.42 - size / 2;
  const y = text.y + text.height / 2 - glyphOffset(text);
  icon.setTexture(VHS_ICON[mode]).setDisplaySize(size, size).setPosition(x, y);
  shade.setTexture(VHS_ICON[mode]).setDisplaySize(size, size).setPosition(x + shadow, y + shadow);
}

const LIVE_DOT = 15;

const dotX = (text: Phaser.GameObjects.Text) => text.x - text.width - 3 - LIVE_DOT / 2;

export function liveTag(scene: Phaser.Scene, font: string, label: string, right: number, top: number) {
  const text = scene.add.text(right, top, label, { fontFamily: font, fontSize: "18px", color: CSS.paper, stroke: CSS.ink, strokeThickness: 5 }).setOrigin(1, 0);
  const dot = scene.add.image(dotX(text), top + text.height / 2 - glyphOffset(text), "ui-live").setDisplaySize(LIVE_DOT, LIVE_DOT);
  return [dot, text] as const;
}

export function signOffTag(dot: Phaser.GameObjects.Image, text: Phaser.GameObjects.Text, label: string) {
  text.setText(label);
  dot.setX(dotX(text)).setTint(0x8f88a8);
}

type Button = { root: Phaser.GameObjects.Container; x: number; y: number; r: number; action: string };

const STICK = { x: 230, y: H - 230, zone: 270, rest: 0.55 };

export class ResortHud {
  readonly touch = { x: 0, y: 0, active: false, action: false };
  private buttons: Button[] = [];
  private keycaps: (Phaser.GameObjects.Graphics | Phaser.GameObjects.Text)[] = [];
  private touchShown = false;
  private banner: Phaser.GameObjects.Container;
  private bannerText: Phaser.GameObjects.Text;
  private bannerBg: Phaser.GameObjects.Graphics;
  private toasts: Phaser.GameObjects.Container[] = [];
  private prompt: Phaser.GameObjects.Container;
  private promptBg: Phaser.GameObjects.Graphics;
  private promptKey: Phaser.GameObjects.Text;
  private promptText: Phaser.GameObjects.Text;
  private stickBase: Phaser.GameObjects.Arc;
  private stickKnob: Phaser.GameObjects.Arc;
  private action: Phaser.GameObjects.Container;
  private actionLabel: Phaser.GameObjects.Text;
  private stickId: number | null = null;
  private stickOrigin = { x: 0, y: 0 };
  private actionId: number | null = null;
  private touchUi = false;
  private vhs: Phaser.GameObjects.Container;
  private vhsText: Phaser.GameObjects.Text;
  private vhsIcon: Phaser.GameObjects.Image;
  private vhsShade: Phaser.GameObjects.Image;
  private goal: Phaser.GameObjects.Container;
  private goalBg: Phaser.GameObjects.Graphics;
  private goalIcon: Phaser.GameObjects.Image;
  private goalText: Phaser.GameObjects.Text;
  private goalBox = { x: 30, y: 26, w: 0, h: 0 };
  readonly top: Phaser.GameObjects.Container;
  hidden = false;

  constructor(
    private scene: Phaser.Scene,
    private fonts: Fonts,
    private reduced: boolean,
    private vhsLabels: VhsLabels,
  ) {
    const mk = (x: number, y: number, icon: string, key: string, action: string) => {
      const g = scene.add.graphics();
      rectButton(g, 88, 88, HEX.paper, false, 22);
      const img = scene.add.image(0, -2, icon).setScale(0.9);
      const kg = scene.add.graphics();
      plate(kg, 20, 18, 34, 32, { tier: "chip", radius: 8, fill: HEX.sun, flat: true });
      const kt = scene.add.text(37, 34, key, { fontFamily: fonts.display, fontSize: "20px", color: CSS.ink }).setOrigin(0.5);
      const root = scene.add.container(x, y, [g, img, kg, kt]);
      this.keycaps.push(kg, kt);
      this.buttons.push({ root, x, y, r: 50, action });
      return root;
    };
    const journal = mk(W - 176, 74, "ui-journal", "J", "journal");
    const map = mk(W - 66, 74, "ui-map", "M", "map");
    this.top = scene.add.container(0, 0, [journal, map]).setDepth(DEPTH).setScrollFactor(0, 0, true);

    this.goalBg = scene.add.graphics();
    this.goalIcon = scene.add.image(36, 30, "ui-target").setDisplaySize(38, 38);
    this.goalText = scene.add.text(66, 30, "", { fontFamily: fonts.round ?? fonts.body, fontSize: "25px", fontStyle: "700", color: CSS.ink, wordWrap: { width: 640 }, padding: { x: 2, y: 3 } }).setOrigin(0, 0.5);
    this.goal = scene.add.container(this.goalBox.x, this.goalBox.y, [this.goalBg, this.goalIcon, this.goalText]).setDepth(DEPTH).setScrollFactor(0, 0, true).setVisible(false);

    this.bannerBg = scene.add.graphics();
    this.bannerText = cartoonText(scene, 0, 0, "", { size: 52, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    this.banner = scene.add.container(W / 2, 96, [this.bannerBg, this.bannerText]).setDepth(DEPTH).setScrollFactor(0, 0, true).setVisible(false);

    this.promptBg = scene.add.graphics();
    this.promptKey = scene.add.text(0, 0, "E", { fontFamily: fonts.display, fontSize: "28px", color: CSS.ink }).setOrigin(0.5);
    this.promptText = scene.add.text(0, 0, "", { fontFamily: fonts.round ?? fonts.body, fontSize: "28px", fontStyle: "700", color: CSS.paper, padding: { x: 2, y: 4 } }).setOrigin(0, 0.5);
    this.prompt = scene.add.container(0, 0, [this.promptBg, this.promptKey, this.promptText]).setDepth(5950).setVisible(false);

    this.stickBase = scene.add.circle(0, 0, 110, HEX.paper, 0.16).setStrokeStyle(6, HEX.ink, 0.5).setDepth(DEPTH).setScrollFactor(0).setVisible(false);
    this.stickKnob = scene.add.circle(0, 0, 56, HEX.paper, 0.85).setStrokeStyle(6, HEX.ink, 1).setDepth(DEPTH + 1).setScrollFactor(0).setVisible(false);
    const ag = scene.add.graphics();
    ag.fillStyle(HEX.ink, 1);
    ag.fillCircle(6, 8, 104);
    ag.fillStyle(HEX.sun, 1);
    ag.fillCircle(0, 0, 104);
    ag.lineStyle(7, HEX.ink, 1);
    ag.strokeCircle(0, 0, 104);
    const hand = scene.add.image(0, -18, "ui-hand").setScale(1.1);
    this.actionLabel = scene.add.text(0, 48, "", { fontFamily: fonts.round ?? fonts.body, fontSize: "26px", fontStyle: "700", color: CSS.ink }).setOrigin(0.5);
    this.action = scene.add.container(W - 190, H - 190, [ag, hand, this.actionLabel]).setDepth(DEPTH).setScrollFactor(0, 0, true).setVisible(false);

    const scan = scene.add.tileSprite(0, 0, W, H, "scanlines").setOrigin(0, 0).setAlpha(0.35);
    const tint = scene.add.rectangle(0, 0, W, H, HEX.sky, 0.08).setOrigin(0, 0);
    this.vhsText = scene.add.text(W - 70, 150, vhsLabels.pause, { fontFamily: "Courier New, monospace", fontSize: "64px", fontStyle: "bold", color: "#ffffff" }).setOrigin(1, 0);
    this.vhsText.setShadow(4, 4, CSS.ink, 0, true, true);
    this.vhsShade = scene.add.image(0, 0, VHS_ICON.pause).setTintFill(HEX.ink);
    this.vhsIcon = scene.add.image(0, 0, VHS_ICON.pause);
    this.vhs = scene.add.container(0, 0, [tint, scan, this.vhsShade, this.vhsIcon, this.vhsText]).setDepth(DEPTH - 10).setScrollFactor(0, 0, true).setVisible(false);
  }

  enableTouch(on: boolean) {
    this.touchUi = on;
    for (const k of this.keycaps) k.setVisible(!on);
    this.restStick();
  }

  private restStick() {
    if (this.stickId !== null) return;
    const show = this.touchUi && this.touchShown && !this.hidden;
    this.stickBase.setPosition(STICK.x, STICK.y).setAlpha(STICK.rest).setVisible(show);
    this.stickKnob.setPosition(STICK.x, STICK.y).setAlpha(STICK.rest).setVisible(show);
  }

  get isTouch() {
    return this.touchUi;
  }

  hide(on: boolean) {
    this.hidden = on;
    this.top.setVisible(!on);
    this.goal.setVisible(!on && this.goalBox.w > 0);
    if (on) {
      this.prompt.setVisible(false);
      this.action.setVisible(false);
      this.releaseStick();
    }
    this.restStick();
  }

  setObjective(text: string, flash: boolean) {
    this.goalText.setText(text);
    const h = Math.max(60, this.goalText.height + 18);
    const w = this.goalText.width + 88;
    this.goalText.setPosition(66, h / 2);
    this.goalIcon.setPosition(36, h / 2);
    const g = this.goalBg;
    const r = Math.min(30, h / 2);
    g.clear();
    plate(g, 0, 0, w, h, { tier: "chip", radius: r });
    this.goalBox = { x: this.goalBox.x, y: this.goalBox.y, w, h };
    this.goal.setVisible(!this.hidden);
    if (flash && !this.reduced) {
      this.scene.tweens.killTweensOf(this.goal);
      this.goal.setScale(0.9);
      this.scene.tweens.add({ targets: this.goal, scale: 1, duration: 260, ease: "Back.easeOut" });
    }
  }

  fadeGoal(x: number, top: number, bottom: number, dt: number) {
    const b = this.goalBox;
    const under = x > b.x - 60 && x < b.x + b.w + 60 && top < b.y + b.h + 30 && bottom > b.y;
    const goal = under ? 0.3 : 1;
    this.goal.setAlpha(this.goal.alpha + (goal - this.goal.alpha) * Math.min(1, dt * 8));
  }

  private toastTop() {
    return this.goal.visible ? this.goalBox.y + this.goalBox.h + 18 : 40;
  }

  buttonAt(px: number, py: number) {
    if (this.hidden) return null;
    const box = this.goalBox;
    if (this.goal.visible && px > box.x && px < box.x + box.w && py > box.y && py < box.y + box.h) return "journal";
    for (const b of this.buttons) if (Math.hypot(px - b.x, py - b.y) < b.r + 8) return b.action;
    return null;
  }

  pressButton(action: string) {
    const b = this.buttons.find((x) => x.action === action);
    if (!b || this.reduced) return;
    this.scene.tweens.add({ targets: b.root, scale: { from: 0.86, to: 1 }, duration: 180, ease: "Back.easeOut" });
  }

  flashArea(title: string) {
    this.bannerText.setText(title.toUpperCase());
    const w = this.bannerText.width + 80;
    const g = this.bannerBg;
    g.clear();
    plate(g, -w / 2, -42, w, 84, { radius: 14 });
    g.fillStyle(HEX.sun, 1);
    g.fillCircle(-w / 2 + 26, 0, 9);
    g.fillCircle(w / 2 - 26, 0, 9);
    this.scene.tweens.killTweensOf(this.banner);
    this.banner.setVisible(true).setAlpha(1).setAngle(-2);
    if (!this.reduced) {
      this.banner.setScale(0.6);
      this.scene.tweens.add({ targets: this.banner, scale: 1, duration: 260, ease: "Back.easeOut" });
    }
    this.scene.tweens.add({ targets: this.banner, alpha: 0, delay: 1900, duration: 400, onComplete: () => this.banner.setVisible(false) });
  }

  toast(title: string, text: string, icon: string, color = HEX.sun) {
    const g = this.scene.add.graphics();
    const t1 = this.scene.add.text(110, 24, title.toUpperCase(), { fontFamily: this.fonts.display, fontSize: "24px", color: CSS.plum500 });
    const t2 = this.scene.add.text(110, 54, text, { fontFamily: this.fonts.round ?? this.fonts.body, fontSize: "29px", fontStyle: "600", color: CSS.ink, wordWrap: { width: 520 }, padding: { x: 2, y: 2 } });
    const h = Math.max(110, t2.height + 76);
    const w = Math.max(t1.width, Math.min(520, t2.width)) + 150;
    plate(g, 0, 0, w, h, { radius: 18 });
    g.fillStyle(color, 1);
    g.fillCircle(56, h / 2, 38);
    g.lineStyle(4, HEX.ink, 1);
    g.strokeCircle(56, h / 2, 38);
    const img = this.scene.add.image(56, h / 2, icon).setDisplaySize(56, 56);
    const y0 = this.toastTop() + this.toasts.reduce((a, t) => a + (t.getData("h") as number) + 14, 0);
    const root = this.scene.add.container(36, y0, [g, img, t1, t2]).setDepth(DEPTH + 5).setScrollFactor(0, 0, true);
    root.setData("h", h);
    this.toasts.push(root);
    if (!this.reduced) {
      root.x = -w;
      this.scene.tweens.add({ targets: root, x: 36, duration: 300, ease: "Back.easeOut" });
    }
    this.scene.time.delayedCall(3600, () => {
      this.scene.tweens.add({
        targets: root,
        alpha: 0,
        x: this.reduced ? 36 : -w,
        duration: 280,
        onComplete: () => {
          root.destroy();
          this.toasts = this.toasts.filter((t) => t !== root);
          let y = this.toastTop();
          for (const t of this.toasts) {
            this.scene.tweens.add({ targets: t, y, duration: 200 });
            y += (t.getData("h") as number) + 14;
          }
        },
      });
    });
  }

  showPrompt(x: number, y: number, verb: string | null) {
    if (!verb || this.hidden) {
      this.prompt.setVisible(false);
      if (this.touchUi) this.actionLabel.setText("");
      return;
    }
    if (this.promptText.text !== verb) {
      this.promptText.setText(verb);
      const w = this.promptText.width + (this.touchUi ? 34 : 84);
      const g = this.promptBg;
      g.clear();
      plate(g, -w / 2, -30, w, 60, { tier: "chip", radius: 30, fill: HEX.plum800, alpha: 0.94 });
      if (!this.touchUi) plate(g, -w / 2 + 10, -22, 44, 44, { tier: "chip", radius: 10, fill: HEX.sun, flat: true });
      this.promptKey.setPosition(-w / 2 + 32, 0).setVisible(!this.touchUi);
      this.promptText.setPosition(-w / 2 + (this.touchUi ? 17 : 66), 0);
    }
    this.prompt.setVisible(true).setPosition(x, y);
    if (this.touchUi) this.actionLabel.setText(verb.split(" · ")[0].toUpperCase());
  }

  setTouchVisible(on: boolean) {
    this.action.setVisible(on && this.touchUi && !this.hidden);
    if (on === this.touchShown) return;
    this.touchShown = on;
    this.restStick();
  }

  vhsOn(on: boolean, mode: VhsMode = "pause") {
    this.vhsText.setText(this.vhsLabels[mode]);
    placeVhs(this.vhsText, this.vhsIcon, this.vhsShade, mode, 60, 4);
    this.vhs.setVisible(on);
  }

  vhsFlash(mode: VhsMode, ms: number) {
    this.vhsOn(true, mode);
    this.scene.time.delayedCall(ms, () => this.vhsOn(false));
  }

  pointerDown(p: Phaser.Input.Pointer) {
    if (!this.touchUi || this.hidden) return false;
    if (Math.hypot(p.x - this.action.x, p.y - this.action.y) < 120 && this.action.visible) {
      this.actionId = p.id;
      this.touch.action = true;
      if (!this.reduced) this.scene.tweens.add({ targets: this.action, scale: { from: 0.9, to: 1 }, duration: 160 });
      return true;
    }
    if (this.stickId === null && Math.hypot(p.x - STICK.x, p.y - STICK.y) < STICK.zone) {
      this.stickId = p.id;
      this.stickOrigin = { x: Phaser.Math.Clamp(p.x, 130, STICK.x + 120), y: Phaser.Math.Clamp(p.y, STICK.y - 120, H - 130) };
      this.stickBase.setPosition(this.stickOrigin.x, this.stickOrigin.y).setAlpha(1).setVisible(true);
      this.stickKnob.setPosition(this.stickOrigin.x, this.stickOrigin.y).setAlpha(1).setVisible(true);
      this.touch.active = true;
      this.pointerMove(p);
      return true;
    }
    return false;
  }

  pointerMove(p: Phaser.Input.Pointer) {
    if (p.id !== this.stickId) return;
    let dx = p.x - this.stickOrigin.x;
    let dy = p.y - this.stickOrigin.y;
    const d = Math.hypot(dx, dy);
    if (d > 100) {
      dx = (dx / d) * 100;
      dy = (dy / d) * 100;
    }
    this.stickKnob.setPosition(this.stickOrigin.x + dx, this.stickOrigin.y + dy);
    const m = Math.hypot(dx, dy);
    this.touch.x = m < 14 ? 0 : dx / 100;
    this.touch.y = m < 14 ? 0 : dy / 100;
  }

  pointerUp(p: Phaser.Input.Pointer) {
    if (p.id === this.actionId) {
      this.actionId = null;
      this.touch.action = false;
    }
    if (p.id === this.stickId) this.releaseStick();
  }

  releaseStick() {
    this.stickId = null;
    this.touch.x = 0;
    this.touch.y = 0;
    this.touch.active = false;
    this.restStick();
  }
}
