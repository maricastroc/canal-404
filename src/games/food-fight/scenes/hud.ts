import * as Phaser from "phaser";
import { formatNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/locales";
import { H, LIVES, SLOTS, W } from "../config";
import { COPY, type FoodFightCopy } from "../copy";
import type { Frame } from "../layout";
import { fillRound } from "@/games/kit/shapes";
import { cartoonText, fitText, plate, type Fonts } from "../../kit/ui";
import { roundButton } from "@/games/kit/button";
import { CSS, HEX } from "@/games/kit/colors";
import { Headline, type HeadlineTone } from "@/games/kit/fx";

const DUCK = { x: 150, y: H - 128, r: 86, iconY: -16, iconSize: 88, labelY: 42 };
const TAP_SIZE = 120;
const LABEL = { lives: 22, score: 24, phone: 31, scoreY: 62, phoneScoreY: 70 };

export type HudView = { frame: Frame; perCss: number; slotX: number[]; slotY: number[] };

export class LunchHud {
  uiScale = 1;
  private livesBox: Phaser.GameObjects.Container;
  private napkins: Phaser.GameObjects.Image[] = [];
  private timerBox: Phaser.GameObjects.Container;
  private brawlTag: Phaser.GameObjects.Container;
  private brawlText: Phaser.GameObjects.Text;
  private timerText: Phaser.GameObjects.Text;
  private timerBar: Phaser.GameObjects.Graphics;
  private scoreBox: Phaser.GameObjects.Container;
  private scoreText: Phaser.GameObjects.Text;
  private recordText: Phaser.GameObjects.Text;
  private livesLabel: Phaser.GameObjects.Text;
  private scoreLabel: Phaser.GameObjects.Text;
  private duck: Phaser.GameObjects.Container;
  private duckBg: Phaser.GameObjects.Graphics;
  private duckIcon: Phaser.GameObjects.Image;
  private duckLabel: Phaser.GameObjects.Text;
  private duckPulse?: Phaser.Tweens.Tween;
  readonly duckHit: Phaser.GameObjects.Arc;
  private headline: Headline;
  private streak: Phaser.GameObjects.Text;
  private tags: Phaser.GameObjects.Text[] = [];
  private pointer: Phaser.GameObjects.Container;
  private pointerTween?: Phaser.Tweens.Tween;
  private duckState: "idle" | "danger" | "down" = "idle";
  private copy: FoodFightCopy["hud"];

  constructor(
    private scene: Phaser.Scene,
    private fonts: Fonts,
    private reduced: boolean,
    private locale: Locale,
  ) {
    this.copy = COPY[locale].hud;
    const lg = scene.add.graphics();
    plate(lg, 0, 0, 330, 116, { radius: 20 });
    const lLabel = cartoonText(scene, 18, 10, this.copy.napkins, { size: LABEL.lives, color: CSS.plum500, font: fonts.display, stroke: 0, shadow: false });
    this.livesLabel = lLabel;
    const lives: Phaser.GameObjects.GameObject[] = [lg, lLabel];
    for (let i = 0; i < LIVES; i += 1) {
      const n = scene.add.image(56 + i * 92, 74, "napkin").setScale(0.95);
      this.napkins.push(n);
      lives.push(n);
    }
    this.livesBox = scene.add.container(24, 22, lives).setDepth(20);

    const tg = scene.add.graphics();
    plate(tg, -140, 0, 280, 100, { fill: HEX.plum800, alpha: 0.94 });
    this.timerText = cartoonText(scene, 0, 44, "1:15", { size: 54, color: CSS.sun, font: fonts.display }).setOrigin(0.5);
    this.timerBar = scene.add.graphics();
    const bg = scene.add.graphics();
    plate(bg, -118, 110, 236, 50, { fill: HEX.tomato, alpha: 0.96 });
    this.brawlText = cartoonText(scene, 0, 136, this.copy.brawl, { size: 30, color: CSS.cream, font: fonts.display, stroke: 0.2 }).setOrigin(0.5);
    this.brawlTag = scene.add.container(0, 0, [bg, this.brawlText]).setVisible(false);
    this.timerBox = scene.add.container(W / 2, 22, [tg, this.timerText, this.timerBar, this.brawlTag]).setDepth(20);

    const sg = scene.add.graphics();
    plate(sg, -300, 0, 300, 134, { fill: HEX.plum800, alpha: 0.94 });
    const sLabel = cartoonText(scene, -280, 10, this.copy.score, { size: LABEL.score, color: CSS.plum300, font: fonts.display, shadow: false, stroke: 0.16 });
    this.scoreLabel = sLabel;
    this.scoreText = cartoonText(scene, -284, LABEL.scoreY, "0", { size: 54, color: CSS.sun, font: fonts.display }).setOrigin(0, 0.5);
    this.recordText = cartoonText(scene, -280, 112, "", { size: 21, color: CSS.cream, font: fonts.display, shadow: false, stroke: 0.16 }).setOrigin(0, 0.5);
    this.scoreBox = scene.add.container(W - 24, 22, [sg, sLabel, this.scoreText, this.recordText]).setDepth(20);

    this.duckBg = scene.add.graphics();
    this.duckIcon = scene.add.image(0, DUCK.iconY, "icon-duck").setDisplaySize(DUCK.iconSize, DUCK.iconSize);
    this.duckLabel = cartoonText(scene, 0, DUCK.labelY, this.copy.duck, { size: 26, color: CSS.ink, font: fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    this.duckHit = scene.add.circle(0, 0, DUCK.r + 14, 0xffffff, 0);
    this.duck = scene.add.container(DUCK.x, DUCK.y, [this.duckBg, this.duckIcon, this.duckLabel, this.duckHit]).setDepth(21);
    this.duckHit.setInteractive({ useHandCursor: true });
    this.drawDuck();

    this.headline = new Headline(scene, fonts.display, reduced);
    this.headline.place(W / 2, 150, 1, W - 80);
    this.streak = cartoonText(scene, W - 40, 190, "", { size: 34, color: CSS.mint, font: fonts.display, stroke: 0.2 })
      .setOrigin(1, 0.5)
      .setDepth(20)
      .setVisible(false);

    for (const slot of SLOTS) {
      const t = scene.add
        .text(slot.x, slot.tableY + (slot.row === "back" ? 52 : 70), String(slot.key), {
          fontFamily: fonts.display,
          fontSize: slot.row === "back" ? "26px" : "32px",
          color: CSS.paper,
          backgroundColor: CSS.ink,
          padding: { x: 10, y: 4 },
        })
        .setOrigin(0.5)
        .setDepth(slot.row === "back" ? 4.5 : 7.5)
        .setAlpha(0.85)
        .setVisible(false);
      this.tags.push(t);
    }

    const tapOrigin = { x: 8 / 24, y: 0.5 / 24 };
    const tapOutline = scene.add.image(0, 0, "icon-tap-outline").setOrigin(tapOrigin.x, tapOrigin.y).setDisplaySize(TAP_SIZE, TAP_SIZE);
    const tap = scene.add.image(0, 0, "icon-tap").setOrigin(tapOrigin.x, tapOrigin.y).setDisplaySize(TAP_SIZE, TAP_SIZE);
    this.pointer = scene.add.container(0, 0, [tapOutline, tap]).setDepth(24).setVisible(false);
  }

  private drawDuck() {
    const fill = this.duckState === "down" ? HEX.mint : this.duckState === "danger" ? HEX.tomato : HEX.sun;
    const press = roundButton(this.duckBg, DUCK.r, fill, this.duckState === "down");
    this.duckIcon.setY(DUCK.iconY + press);
    this.duckLabel.setY(DUCK.labelY + press);
  }

  setDuck(state: "idle" | "danger" | "down") {
    if (state === this.duckState) return;
    this.duckState = state;
    this.drawDuck();
    this.duckLabel.setText(state === "down" ? this.copy.ducking : state === "danger" ? this.copy.duckNow : this.copy.duck);
    fitText(this.duckLabel, DUCK.r * 1.7, 26, 18);
  }

  pulseDuck(on: boolean) {
    this.duckPulse?.stop();
    this.duckPulse = undefined;
    const base = this.duck.getData("base") ?? 1;
    this.duck.setScale(base);
    if (on && !this.reduced) {
      this.duckPulse = this.scene.tweens.add({ targets: this.duck, scale: base * 1.1, duration: 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }
  }

  layout(view: HudView) {
    const { frame, perCss } = view;
    let bannerTop: number;
    const cx = frame.width / 2;
    const phone = frame.kind === "portrait";
    this.livesLabel.setFontSize(phone ? LABEL.phone : LABEL.lives);
    this.scoreLabel.setFontSize(phone ? LABEL.phone : LABEL.score);
    this.scoreText.setY(phone ? LABEL.phoneScoreY : LABEL.scoreY);
    if (frame.kind === "portrait") {
      const fit = Math.min((cx - 40) / 466, (frame.width - cx - 40) / 436);
      this.uiScale = Phaser.Math.Clamp(perCss * 0.55, Math.min(0.8, fit), fit);
      const s = this.uiScale;
      const top = frame.top + 22;
      this.livesBox.setScale(s).setPosition(20, top);
      this.timerBox.setScale(s * 0.92).setPosition(cx, top);
      this.scoreBox.setScale(s).setPosition(frame.width - 20, top);
      this.streak.setScale(Math.min(s, 1.3)).setPosition(frame.width - 34, top + 150 * s + 18);
      bannerTop = top + 141 * s;
      if (frame.duck) {
        const ds = frame.duck.r / DUCK.r;
        this.duck.setData("base", ds).setScale(ds).setPosition(frame.duck.x - 5 * ds, frame.duck.y - 7 * ds);
      }
    } else {
      this.uiScale = Phaser.Math.Clamp(perCss * 0.55, 1, 1.75);
      const s = this.uiScale;
      this.livesBox.setScale(Math.min(s, 1.4)).setPosition(24, 22);
      this.timerBox.setScale(Math.min(s, 1.3)).setPosition(cx, 22);
      this.scoreBox.setScale(Math.min(s, 1.4)).setPosition(W - 24, 22);
      const ds = Math.min(s, 1.6);
      this.duck.setData("base", ds).setScale(ds).setPosition(DUCK.x + (ds - 1) * 40, DUCK.y - (ds - 1) * 30);
      this.streak.setScale(Math.min(s, 1.3)).setPosition(W - 40, 22 + 150 * Math.min(s, 1.4) + 20);
      bannerTop = 22 + 100 * Math.min(s, 1.3);
    }
    if (this.duckPulse) this.pulseDuck(true);
    this.headline.place(cx, bannerTop, this.uiScale, frame.width - 80);
    SLOTS.forEach((slot, i) => this.tags[i].setPosition(view.slotX[i] ?? slot.x, (view.slotY[i] ?? slot.tableY) + (slot.row === "back" ? 52 : 70)));
  }

  setLives(lives: number) {
    this.napkins.forEach((n, i) => {
      const keep = i < lives;
      if (!keep && n.alpha === 1) {
        if (!this.reduced) {
          this.scene.tweens.add({ targets: n, angle: 25, scale: 0.7, alpha: 0.25, duration: 300, ease: "Back.easeIn" });
        } else {
          n.setAlpha(0.25);
        }
        n.setTint(0xb5652e);
      }
      if (!keep) return;
      const back = n.alpha < 1;
      this.scene.tweens.killTweensOf(n);
      n.clearTint().setAlpha(1).setAngle(0).setScale(0.95);
      if (back && !this.reduced) {
        n.setScale(0.3);
        this.scene.tweens.add({ targets: n, scale: 0.95, duration: 280, ease: "Back.easeOut" });
      }
    });
  }

  setTimer(msLeft: number, total: number, training: boolean) {
    if (training) {
      this.timerText.setText(this.copy.practice).setFontSize(44).setColor(CSS.screen);
      this.timerBar.clear();
      return;
    }
    const sec = Math.max(0, Math.ceil(msLeft / 1000));
    const label = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
    if (this.timerText.text !== label) this.timerText.setText(label).setFontSize(54);
    this.timerText.setColor(sec <= 10 ? CSS.tomato : CSS.sun);
    const g = this.timerBar;
    g.clear();
    const k = Phaser.Math.Clamp(msLeft / total, 0, 1);
    g.fillStyle(HEX.plum950, 1);
    fillRound(g, -110, 80, 220, 10, 5);
    g.fillStyle(sec <= 10 ? HEX.tomato : HEX.mint, 1);
    fillRound(g, -110, 80, 220 * k, 10, 5);
  }

  setScore(score: number, pop = false) {
    this.scoreText.setText(formatNumber(score, this.locale));
    if (pop && !this.reduced) {
      this.scene.tweens.killTweensOf(this.scoreText);
      this.scoreText.setScale(1.25);
      this.scene.tweens.add({ targets: this.scoreText, scale: 1, duration: 260, ease: "Back.easeOut" });
    }
  }

  setRecord(value: number) {
    this.recordText.setText(value > 0 ? this.copy.record(value) : "");
  }

  setBrawl(on: boolean) {
    this.scene.tweens.killTweensOf(this.brawlText);
    this.brawlText.setScale(1);
    this.brawlTag.setVisible(on);
    if (!on || this.reduced) return;
    this.brawlText.setScale(1.4);
    this.scene.tweens.chain({
      targets: this.brawlText,
      tweens: [
        { scale: 1, duration: 220, ease: "Back.easeOut" },
        { scale: 1.08, duration: 360, yoyo: true, repeat: -1, ease: "Sine.easeInOut" },
      ],
    });
  }

  setStreak(n: number) {
    if (n < 3) {
      this.streak.setVisible(false);
      return;
    }
    this.streak.setText(this.copy.streak(n)).setVisible(true);
    if (!this.reduced) {
      const base = Math.min(this.uiScale, 1.3);
      this.streak.setScale(base * 1.3);
      this.scene.tweens.add({ targets: this.streak, scale: base, duration: 220, ease: "Back.easeOut" });
    }
  }

  showTags(on: boolean) {
    for (const t of this.tags) t.setVisible(on);
  }

  showPointer(x: number, y: number) {
    this.pointerTween?.stop();
    this.pointer.setPosition(x, y).setVisible(true).setAlpha(1).setScale(1);
    if (this.reduced) return;
    this.pointerTween = this.scene.tweens.add({ targets: this.pointer, scale: 0.7, alpha: 0.6, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  movePointer(x: number, y: number) {
    if (this.pointer.visible) this.pointer.setPosition(x, y);
  }

  hidePointer() {
    this.pointerTween?.stop();
    this.pointer.setVisible(false);
  }

  flash(text: string, color = CSS.sun, hold = 900, sub = "", tone: HeadlineTone = "alert", exit: "fade" | "burst" = "fade") {
    this.headline.show(text, { color, hold, sub, tone, exit });
  }

  hideControls() {
    this.duck.setVisible(false);
    this.hidePointer();
    this.showTags(false);
  }
}
