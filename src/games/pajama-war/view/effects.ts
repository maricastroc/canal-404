import * as Phaser from "phaser";
import type { GameHostContext } from "@/games/types";
import { HEX } from "@/games/kit/colors";
import { PopWords } from "@/games/kit/fx";
import { KID_INFO } from "../config";
import type { Frame } from "../layout";
import type { Fighter } from "../scenes/fighter";
import { PAJAMA_SFX, type PajamaSfx } from "../sounds";

export type EffectsHost = {
  muted: () => boolean;
  frame: () => Frame;
  hasUi: () => boolean;
  onHud: (draw: () => void) => void;
};

export class MatchEffects {
  readonly words: PopWords;
  readonly lastSound = new Map<string, number>();
  koStars: Phaser.GameObjects.Image[] = [];
  private sweatAt = new Map<Fighter, number>();

  constructor(
    private scene: Phaser.Scene,
    private ctx: GameHostContext,
    private host: EffectsHost,
  ) {
    this.words = new PopWords(scene, ctx.fonts.display, ctx.reducedMotion, 1450);
  }

  sfx(name: PajamaSfx, volume = 1, throttle = 0, pitch = 1) {
    if (this.host.muted()) return;
    if (throttle) {
      const last = this.lastSound.get(name) ?? -9999;
      if (this.scene.time.now - last < throttle) return;
      this.lastSound.set(name, this.scene.time.now);
    }
    this.ctx.audio.play(PAJAMA_SFX[name], { volume: Phaser.Math.Clamp(volume, 0.05, 1.2), pitch });
  }

  dust(x: number, y: number, dir: number) {
    if (this.ctx.reducedMotion) return;
    const img = this.scene.add.image(x - dir * 16, y - 10, "dust").setDepth(y - 1).setScale(0.45).setAlpha(0.8);
    this.scene.tweens.add({ targets: img, x: img.x - dir * 40, y: img.y - 16, scale: 0.8, alpha: 0, duration: 360, onComplete: () => img.destroy() });
  }

  feathers(x: number, y: number, count: number, spread = 90) {
    const n = this.ctx.reducedMotion ? Math.min(3, count) : count;
    for (let i = 0; i < n; i += 1) {
      const img = this.scene.add.image(x, y, "feather").setDepth(1400).setScale(Phaser.Math.FloatBetween(0.55, 0.9)).setAngle(Phaser.Math.Between(0, 360));
      const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const d = Phaser.Math.FloatBetween(spread * 0.4, spread);
      const tx = x + Math.cos(a) * d;
      const ty = y + Math.sin(a) * d * 0.6;
      if (this.ctx.reducedMotion) {
        img.setPosition(tx, ty);
        this.scene.tweens.add({ targets: img, alpha: 0, duration: 500, onComplete: () => img.destroy() });
        continue;
      }
      this.scene.tweens.add({ targets: img, x: tx, y: ty - 30, duration: 260, ease: "Quad.easeOut" });
      this.scene.tweens.add({
        targets: img,
        y: ty + Phaser.Math.Between(40, 110),
        x: tx + Phaser.Math.Between(-40, 40),
        angle: img.angle + Phaser.Math.Between(-200, 200),
        alpha: 0,
        delay: 200,
        duration: Phaser.Math.Between(420, 720),
        ease: "Sine.easeInOut",
        onComplete: () => img.destroy(),
      });
    }
  }

  word(text: string, x: number, y: number, color: string, size = 46) {
    this.words.word(text, x, y, color, size);
  }

  impact(x: number, y: number, depth: number, strong: boolean) {
    const g = this.scene.add.graphics().setDepth(depth).setPosition(x, y);
    const r = strong ? 46 : 34;
    g.lineStyle(9, HEX.ink, 0.85);
    g.strokeCircle(0, 0, r);
    g.lineStyle(5, 0xffffff, 1);
    g.strokeCircle(0, 0, r);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      g.lineStyle(5, i % 2 ? HEX.sun : 0xffffff, 1);
      g.lineBetween(Math.cos(a) * (r + 8), Math.sin(a) * (r + 8), Math.cos(a) * (r + 26), Math.sin(a) * (r + 26));
    }
    if (this.ctx.reducedMotion) {
      this.scene.time.delayedCall(140, () => g.destroy());
      return;
    }
    g.setScale(0.4);
    this.scene.tweens.add({ targets: g, scale: 1.15, alpha: 0, duration: 260, ease: "Quad.easeOut", onComplete: () => g.destroy() });
  }

  heartPop(f: Fighter) {
    const x = f.x + Phaser.Math.Between(-10, 10);
    const y = f.top - 70;
    const off = this.scene.add.image(x, y, "icon-heart-off").setDepth(1460).setScale(1.1);
    const on = this.scene.add.image(x, y, "icon-heart-on").setDepth(1461).setScale(1.1);
    on.setCrop(0, 0, on.width / 2, on.height);
    const parts = [off, on];
    if (this.ctx.reducedMotion) {
      this.scene.time.delayedCall(600, () => parts.forEach((p) => p.destroy()));
      return;
    }
    this.scene.tweens.add({ targets: parts, y: y - 46, duration: 650, ease: "Quad.easeOut" });
    this.scene.tweens.add({ targets: parts, alpha: 0, delay: 380, duration: 270, onComplete: () => parts.forEach((p) => p.destroy()) });
  }

  dropPillow(f: Fighter) {
    const hand = f.hand();
    const img = this.scene.add.image(hand.x, hand.y - 20, "pillow").setScale(0.62 / 1.25).setTint(KID_INFO[f.kid].tint).setDepth(f.y + 1);
    const x = hand.x - f.facing * 70;
    const y = f.y - 8;
    if (this.ctx.reducedMotion) {
      img.setPosition(x, y).setAngle(f.facing * 80);
      this.scene.tweens.add({ targets: img, alpha: 0, delay: 500, duration: 300, onComplete: () => img.destroy() });
      return;
    }
    this.scene.tweens.add({ targets: img, x, y, angle: -f.facing * 220, duration: 380, ease: "Quad.easeIn", onComplete: () => {
      img.setDepth(y + 1).setTint(0xb8aec8);
      this.scene.tweens.add({ targets: img, scaleY: img.scaleY * 0.7, duration: 120, yoyo: true });
      this.scene.tweens.add({ targets: img, alpha: 0, delay: 450, duration: 300, onComplete: () => img.destroy() });
    } });
  }

  dazeStars(f: Fighter, ms: number) {
    if (this.ctx.reducedMotion) return;
    const stars = [0, 1].map(() => this.scene.add.image(f.x, f.top, "star").setScale(0.5).setDepth(1440));
    const state = { a: 0 };
    this.scene.tweens.add({
      targets: state,
      a: Math.PI * 4,
      duration: ms,
      onUpdate: () => stars.forEach((s, i) => s.setPosition(f.x + Math.cos(state.a + i * Math.PI) * 42, f.top + 4 + Math.sin(state.a + i * Math.PI) * 11)),
      onComplete: () => stars.forEach((s) => s.destroy()),
    });
  }

  orbitStars(f: Fighter) {
    if (this.ctx.reducedMotion) return;
    const stars = [0, 1, 2].map(() => this.scene.add.image(f.x, f.y - 150, "star").setScale(0.55).setDepth(f.y + 1));
    this.koStars.push(...stars);
    const state = { a: 0 };
    this.scene.tweens.add({
      targets: state,
      a: Math.PI * 2,
      duration: 1400,
      repeat: -1,
      onUpdate: () => stars.forEach((s, i) => s.active && s.setPosition(f.x - 6 + Math.cos(state.a + (i * Math.PI * 2) / 3) * 50, f.y - 160 + Math.sin(state.a + (i * Math.PI * 2) / 3) * 14)),
    });
  }

  clearKoStars() {
    this.koStars.forEach((star) => star.destroy());
    this.koStars = [];
  }

  sweat(t: number, fighters: readonly Fighter[], playing: boolean) {
    if (this.ctx.reducedMotion || !playing) return;
    for (const f of fighters) {
      if (!f.alive || f.hp > 2) continue;
      const next = this.sweatAt.get(f) ?? 0;
      if (t < next) continue;
      this.sweatAt.set(f, t + 850);
      const side = Math.random() < 0.5 ? -1 : 1;
      const img = this.scene.add.image(f.x + side * 34, f.top + 40, "drop").setDepth(f.y + 1).setAngle(side * 20).setScale(1.1);
      this.scene.tweens.add({ targets: img, x: img.x + side * 26, y: img.y + 34, alpha: 0, duration: 520, ease: "Quad.easeIn", onComplete: () => img.destroy() });
    }
  }

  plopOn(f: Fighter) {
    const reduced = this.ctx.reducedMotion;
    const x = f.x + 6;
    const y = f.y - 46;
    const img = this.scene.add.image(x, reduced ? y : y - 420, "pillow").setScale(0.56).setTint(0xb8aec8).setDepth(f.y + 2).setAngle(-20);
    const land = () => {
      this.sfx("plop", 0.7);
      this.feathers(x, y, 5, 50);
      if (reduced) return;
      img.setScale(0.7, 0.42);
      this.scene.tweens.add({ targets: img, scaleX: 0.58, scaleY: 0.5, duration: 260, ease: "Back.easeOut" });
      this.scene.tweens.add({ targets: f.sprite, angle: { from: -7, to: 7 }, duration: 110, yoyo: true, repeat: 3, onComplete: () => f.sprite.setAngle(0) });
    };
    if (reduced) {
      land();
      return;
    }
    this.scene.tweens.add({ targets: img, y, angle: 12, duration: 340, ease: "Quad.easeIn", onComplete: land });
  }

  starBurst() {
    if (this.ctx.reducedMotion || !this.host.hasUi()) return;
    this.host.onHud(() => {
      const f = this.host.frame();
      const u = f.kind === "full" ? 1 : f.unit / 2.4;
      const cx = f.width / 2;
      const cy = f.kind === "full" ? 175 : f.hud + 70 * f.unit;
      for (let i = 0; i < 7; i += 1) {
        const a = -Math.PI + (i / 6) * Math.PI;
        const star = this.scene.add.image(cx, cy, "star").setDepth(2009).setScale(0.4 * u);
        this.scene.tweens.add({
          targets: star,
          x: cx + Math.cos(a) * Phaser.Math.Between(330, 470) * Math.min(u, (f.width * 0.42) / 470),
          y: cy + (Math.sin(a) * Phaser.Math.Between(110, 170) + 30) * u,
          scale: Phaser.Math.FloatBetween(1, 1.5) * u,
          angle: Phaser.Math.Between(-180, 180),
          duration: 520,
          ease: "Back.easeOut",
        });
        this.scene.tweens.add({ targets: star, alpha: 0, delay: 1300, duration: 400, onComplete: () => star.destroy() });
      }
    });
  }

  confetti(x: number, y: number) {
    const colors = [HEX.tomato, HEX.sun, HEX.mint, HEX.sky, HEX.bubblegum, 0x8a6fd6];
    for (let i = 0; i < 40; i += 1) {
      const c = this.scene.add.image(x + Phaser.Math.Between(-60, 60), y, "confetti").setTint(colors[i % colors.length]).setDepth(1460).setAngle(Phaser.Math.Between(0, 180));
      this.scene.tweens.add({
        targets: c,
        x: c.x + Phaser.Math.Between(-420, 420),
        y: y + Phaser.Math.Between(120, 420),
        angle: c.angle + Phaser.Math.Between(180, 720),
        alpha: { from: 1, to: 0 },
        duration: Phaser.Math.Between(1200, 2000),
        ease: "Quad.easeOut",
      });
    }
    this.feathers(x, y + 120, 16, 220);
  }
}
