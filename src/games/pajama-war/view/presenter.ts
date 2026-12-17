import * as Phaser from "phaser";
import type { GameHostContext } from "@/games/types";
import { CSS, HEX } from "@/games/kit/colors";
import { BALLOON_FONT, cartoonText, speechBalloon } from "../../kit/ui";
import { ARENAS } from "../arenas";
import { GIFT, KID_INFO, PILLOW } from "../config";
import { winShout, type PajamaCopy } from "../copy";
import type { MatchEvent, MatchMode } from "../core/match";
import type { PajamaMusic } from "../music";
import type { PajamaSfx } from "../sounds";
import { SPECIAL, type SpecialEvent, type SpecialSpawner } from "../special";
import type { Fighter } from "../scenes/fighter";
import type { PajamaHud } from "../scenes/hud";
import type { Pillow } from "../scenes/pillows";
import type { Room } from "../scenes/room";
import { SpecialDrop } from "../scenes/special-drop";
import type { MatchEffects } from "./effects";

export type PresenterState = { t: number; matchTime: number; aiWindup: number; spawner: SpecialSpawner | null };

export type PresenterHost = {
  mode: () => MatchMode;
  player: () => Fighter | null;
  hud: () => PajamaHud | null;
  music: () => PajamaMusic | null;
  hurtFlash: () => Phaser.GameObjects.Image | null;
  state: () => PresenterState;
  takeShout: () => { shout: string | null; color: string };
  freeze: (ms: number) => void;
  celebrate: (winner: Fighter) => void;
};

export type PresenterSetup = {
  ctx: GameHostContext;
  text: PajamaCopy["arena"];
  room: Room;
  fighters: readonly Fighter[];
  levelIndex: number;
  attract: boolean;
  effects: MatchEffects;
};

export type Alert = { f: Fighter; img: Phaser.GameObjects.Text; until: number };

export class MatchPresenter {
  alerts: Alert[] = [];
  drop: SpecialDrop | null = null;
  private youTag: Phaser.GameObjects.Container | null = null;
  private lastUfa = -9999;
  private lastQuase = -9999;
  private lastOuch = 0;
  private lastTaunt = -9999;
  private readonly ctx: GameHostContext;
  private readonly text: PajamaCopy["arena"];
  private readonly room: Room;
  private readonly fighters: readonly Fighter[];
  private readonly levelIndex: number;
  private readonly attract: boolean;
  private readonly effects: MatchEffects;

  constructor(
    private scene: Phaser.Scene,
    setup: PresenterSetup,
    private host: PresenterHost,
  ) {
    this.ctx = setup.ctx;
    this.text = setup.text;
    this.room = setup.room;
    this.fighters = setup.fighters;
    this.levelIndex = setup.levelIndex;
    this.attract = setup.attract;
    this.effects = setup.effects;
  }

  private get mode() {
    return this.host.mode();
  }

  private get hud() {
    return this.host.hud();
  }

  private get music() {
    return this.host.music();
  }

  private get hurtFlash() {
    return this.host.hurtFlash();
  }

  private get player() {
    return this.host.player();
  }

  followAlerts(t: number) {
    if (!this.alerts.length) return;
    for (const a of this.alerts) {
      if (t >= a.until || !a.f.alive || this.mode === "over") a.img.destroy();
      else a.img.setPosition(a.f.x, a.f.top - 40);
    }
    this.alerts = this.alerts.filter((a) => a.img.active);
  }

  tail(t: number) {
    const { spawner, matchTime } = this.host.state();
    if (this.drop && spawner?.spot) this.drop.update(t, matchTime - spawner.spawnedAt);
    this.effects.sweat(t, this.fighters, this.mode === "play");
  }

  clearDrop() {
    this.drop?.vanish();
    this.drop = null;
  }

  readyCard(ms: number) {
    this.hud?.flash(this.text.ready, CSS.paper, ms, { sub: this.text.readySub, at: "start" });
  }

  goCard() {
    this.hud?.flash(this.text.go, CSS.sun, 380, { at: "start" });
    this.effects.sfx("go", 0.9);
    this.music?.play("calm");
  }

  showYou() {
    const p = this.player;
    if (!p) return;
    const label = cartoonText(this.scene, 0, 0, this.text.you, { size: 30, color: CSS.ink, font: this.ctx.fonts.display, stroke: 0, shadow: false }).setOrigin(0.5);
    const g = this.scene.add.graphics();
    const w = label.width + 26;
    speechBalloon(g, -w / 2, -22, w, 42, { x: 0, y: 34 }, { k: 30 / BALLOON_FONT, fill: HEX.sun });
    this.youTag = this.scene.add.container(p.x, p.top - 40, [g, label]).setDepth(1500);
    this.scene.time.delayedCall(2600, () => {
      const tag = this.youTag;
      if (!tag) return;
      this.scene.tweens.add({ targets: tag, alpha: 0, duration: 300, onComplete: () => tag.destroy() });
      this.youTag = null;
    });
  }

  followYou() {
    if (this.youTag && this.player) this.youTag.setPosition(this.player.x, this.player.top - 46);
  }

  endShow(won: boolean, winner: Fighter | null, finale: boolean, celebrate: boolean) {
    const hud = this.hud!;
    hud.hideControls();
    const reduced = this.ctx.reducedMotion;
    this.music?.quiet();
    this.scene.time.delayedCall(won ? 900 : 1500, () => this.music?.finale(won, finale));
    this.hud?.hideHint();
    this.clearDrop();
    for (const f of this.fighters) if (f.special) this.hud?.setSpecial(f.kid, false);
    this.fighters.filter((f) => !f.alive).forEach((f, i) => this.scene.time.delayedCall(won ? 650 + i * 260 : 1250 + i * 260, () => this.effects.plopOn(f)));
    this.scene.time.delayedCall(won ? 300 : 900, () => {
      if (winner) {
        winner.cheer();
        hud.setCheer(winner.kid);
        if (!reduced) {
          if (celebrate) this.host.celebrate(winner);
          this.effects.confetti(winner.x, winner.y - 260);
        }
      }
      if (won) {
        hud.flash(this.text.youWin, CSS.sun, 1900, { sub: winShout(this.levelIndex, this.ctx.locale), at: "end" });
        this.effects.starBurst();
        this.effects.sfx("win", 1);
        this.scene.time.delayedCall(350, () => this.effects.sfx("cheer", 0.9));
      } else if (winner) {
        hud.flash(this.text.kidWins(KID_INFO[winner.kid].name), CSS.paper, 1900, { sub: this.text.again, at: "end" });
        this.effects.sfx("lose", 1);
      } else {
        hud.flash(this.text.knockout, CSS.tomato, 1900, { sub: this.text.lost });
        this.effects.sfx("lose", 1);
      }
    });
    hud.hideTop();
  }

  apply(event: MatchEvent<Fighter, Pillow>) {
    const match = this.host.state();
    const sfx = (n: PajamaSfx, v?: number) => this.effects.sfx(n, v, 120);
    switch (event.type) {
      case "clock":
        this.hud?.setTime(match.matchTime);
        return;
      case "heat":
        if (event.stage === 1) {
          const line = Phaser.Utils.Array.GetRandom(this.text.adult[this.levelIndex] ?? this.text.adult[0]) as string;
          this.hud?.voice(line, ARENAS[this.levelIndex].call, 1500);
          this.effects.sfx("call", 0.9);
          this.ctx.onEvent({ type: "announce", message: this.text.adultSay(line), transient: true });
          this.scene.time.delayedCall(1100, () => {
            if (this.mode !== "play") return;
            this.hud?.flash(this.text.heat, CSS.tangerine, 1500, { sub: this.text.heatSub, at: "event" });
            this.effects.sfx("alarm", 0.8);
            this.music?.play("heat");
            this.ctx.onEvent({ type: "announce", message: this.text.heatSay });
          });
        } else {
          this.hud?.flash(this.text.final, CSS.tomato, 1600, { sub: this.text.finalSub, at: "event" });
          this.effects.sfx("alarm", 1);
          this.music?.play("final");
          this.ctx.onEvent({ type: "announce", message: this.text.finalSay });
        }
        return;
      case "truce": {
        const lines = this.text.hiding;
        event.foes.forEach((f, i) => this.effects.word(lines[i % lines.length], f.x, f.top - 40, CSS.tangerine, 34));
        this.effects.sfx("warn", 0.8);
        this.ctx.onEvent({ type: "announce", message: this.text.truce });
        return;
      }
      case "telegraph":
        if (event.target === this.player) this.telegraph(event.f, match.t, match.aiWindup);
        return;
      case "throw":
        this.throwVisual(event.f, event.angle, event.special);
        return;
      case "regen":
        this.onRegen(event.f);
        return;
      case "pillowDown": {
        const p = event.p;
        this.effects.feathers(p.x, p.y - 10, 3, 40);
        this.effects.sfx("plop", 0.35, 90);
        this.room.impact(p.x, p.y, 0.4, sfx);
        return;
      }
      case "shoved":
        this.effects.word(this.text.shoved, event.f.x, event.f.top - 20, CSS.paper, 30);
        return;
      case "wave":
        this.waveVisual(event.x, event.y, event.victim, event.touchedPlayer);
        return;
      case "specialLost":
        this.hud?.setSpecial(event.f.kid, false);
        return;
      case "bounce":
        this.onBounce(event.p, event.index, event.x, event.y);
        return;
      case "blocked": {
        const p = event.p;
        this.effects.feathers(event.x, event.y - p.z, 6, 60);
        this.effects.sfx("thud", 0.6, 60);
        this.room.blockOf(event.box.index)?.prop?.poke(0.9, Math.sign(p.vx) || 1, sfx);
        return;
      }
      case "blockedDone":
        this.room.impact(event.x, event.y, 0.7, sfx);
        return;
      case "ceiling": {
        const p = event.p;
        this.effects.feathers(p.x, p.y - p.z, 5, 50);
        this.effects.sfx("thud", 0.45, 60);
        this.room.impact(p.x, p.y, 0.8, sfx);
        return;
      }
      case "fortHit": {
        const view = this.room.forts.find((f) => f.box === event.box)?.view;
        const owner = event.owner;
        const hitSfx = (n: PajamaSfx, v?: number) => this.effects.sfx(n, (v ?? 1) * (owner.isPlayer ? 1 : 0.7), 60);
        if (event.sag) view?.sag(event.dir, hitSfx);
        else view?.hit(event.dir, hitSfx);
        return;
      }
      case "caveIn":
        this.room.forts.find((f) => f.box === event.box)?.view.collapse(event.dir, (n, v) => this.effects.sfx(n, v));
        this.effects.word(this.text.caveIn, event.x, event.y - 170, CSS.sun, 44);
        this.room.impact(event.x, event.y, 0.9, sfx);
        return;
      case "tripped": {
        const f = event.f;
        this.effects.word(this.text.tripped, f.x, f.top - 20, f.isPlayer ? CSS.paper : KID_INFO[f.kid].css, 32);
        this.effects.sfx("trip", f.isPlayer ? 0.9 : 0.5);
        return;
      }
      case "caveInDone":
        if (event.playerTripped && !this.ctx.reducedMotion) this.scene.cameras.main.shake(110, 0.0035);
        this.ctx.onEvent({ type: "announce", message: event.playerTripped ? this.text.youTripped : this.text.fortDown, transient: !event.playerTripped });
        return;
      case "giftLaunch": {
        const p = event.p;
        const loud = p.owner.isPlayer ? 1 : 0.65;
        this.room.giftView(event.box)?.launch(Math.sign(p.vx) || 1, (n, v) => this.effects.sfx(n, v, 60), loud);
        return;
      }
      case "giftBump": {
        const ev = event.event;
        this.room.giftView(ev.box)?.bump(ev.speed, (n, v) => this.effects.sfx(n, v, 70));
        if (ev.other?.gift) this.room.giftView(ev.other)?.launch(Math.sign(ev.other.gift.vx) || 1, (n, v) => this.effects.sfx(n, v, 70), 0.6, true);
        else if (ev.other) {
          const prop = this.room.blockOf(ev.other.index)?.prop;
          const power = Math.min(1, ev.speed / GIFT.speed);
          const dir = Math.sign(ev.box.gift!.vx) || 1;
          prop?.poke(0.7 * power, dir, sfx);
          if (prop) this.room.ambient.dining?.thump(prop.def.key, power, dir, (n, v) => this.effects.sfx(n, v, 90));
        }
        return;
      }
      case "giftBlocked":
        this.room.giftView(event.box)?.bump(GIFT.speed * 0.4, (n, v) => this.effects.sfx(n, v, 70));
        return;
      case "giftStrike":
        this.room.giftView(event.box)?.burst(Math.sign(event.vx) || 1);
        return;
      case "giftStruck":
        this.effects.sfx("bowl", event.f.isPlayer || event.owner.isPlayer ? 1 : 0.6);
        return;
      case "miss":
        this.missedVisual(event.p);
        return;
      case "land": {
        const { owner, f, source } = event;
        const at = source.kind === "pillow" ? { x: source.p.img.x, y: source.p.img.y } : { x: f.x, y: f.y - 70 };
        const { shout, color } = this.host.takeShout();
        this.landVisual(owner, f, at.x, at.y, shout, color, event.ending);
        return;
      }
      case "landed": {
        const { f } = event;
        this.hud?.setHp(f.kid, f.hp, "hit");
        if (f.isPlayer && f.alive) this.ctx.onEvent({ type: "announce", message: this.text.hit(this.text.hearts(f.hp)) });
        return;
      }
      case "hitDone":
        if (event.p.special) this.effects.word(this.text.thump, event.f.x, event.f.top - 80, CSS.sun, 64);
        return;
      case "dazed":
        this.effects.dropPillow(event.f);
        this.effects.dazeStars(event.f, SPECIAL.daze);
        return;
      case "ko":
        this.koVisual(event.f);
        return;
      case "special":
        this.specialVisual(event.event);
        return;
      case "out":
        return;
      case "laugh":
        if (event.laughed) this.effects.sfx("giggle", 0.7);
        return;
      case "end":
      case "hit":
        return;
    }
  }
  private throwVisual(f: Fighter, angle: number, special: boolean) {
    const ox = f.x + Math.cos(angle) * 34;
    const oy = f.y + 6;
    if (special) {
      this.hud?.setSpecial(f.kid, false);
      this.effects.sfx("whoosh", f.isPlayer ? 0.9 : 0.6);
    }
    if (this.attract) return;
    const g = this.scene.add.graphics().setDepth(oy + 4);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle) * 0.86;
    const hx = ox + dx * 40;
    const hy = oy - PILLOW.lift + dy * 40;
    const px = -dy;
    const py = dx;
    g.lineStyle(5, HEX.paper, 0.9);
    for (const off of [-22, 0, 22]) {
      const sx = hx + px * off;
      const sy = hy + py * off;
      g.lineBetween(sx - dx * (off === 0 ? 56 : 36), sy - dy * (off === 0 ? 56 : 36), sx - dx * 8, sy - dy * 8);
    }
    this.scene.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
  }
  private waveVisual(x: number, y: number, victim: Fighter | null, touchedPlayer: boolean) {
    const { rx, ry } = SPECIAL.wave;
    this.effects.sfx("wave", touchedPlayer || victim?.isPlayer ? 1 : 0.6);
    this.room.impact(x, y, 1.3, (n, v) => this.effects.sfx(n, v, 120));
    this.effects.feathers(x, y - 30, this.ctx.reducedMotion ? 3 : 14, 170);
    const g = this.scene.add.graphics().setDepth(y + 2).setPosition(x, y);
    g.lineStyle(10, HEX.ink, 0.8);
    g.strokeEllipse(0, 0, rx * 2, ry * 2);
    g.lineStyle(6, HEX.sun, 1);
    g.strokeEllipse(0, 0, rx * 2, ry * 2);
    if (this.ctx.reducedMotion) {
      this.scene.time.delayedCall(220, () => g.destroy());
      return;
    }
    g.setScale(0.2);
    this.scene.tweens.add({ targets: g, scale: 1, alpha: 0, duration: 420, ease: "Quad.easeOut", onComplete: () => g.destroy() });
    if (touchedPlayer) this.scene.cameras.main.shake(140, 0.004);
  }
  private specialVisual(ev: NonNullable<SpecialEvent>) {
    const reduced = this.ctx.reducedMotion;
    if (ev.kind === "spawn") {
      const { x, y } = ev.at;
      this.drop?.vanish();
      this.effects.sfx("whoosh", 0.7);
      this.drop = new SpecialDrop(this.scene, x, y, reduced, () => {
        this.effects.sfx("thud", 0.7);
        this.effects.feathers(x, y - 40, 8, 90);
        this.effects.dust(x - 30, y, -1);
        this.effects.dust(x + 30, y, 1);
        this.effects.word(this.text.giant, x, y - 150, CSS.sun, 40);
      });
      this.ctx.onEvent({ type: "announce", message: this.text.giantDropped, transient: true });
      return;
    }
    if (ev.kind === "expire") {
      this.drop?.vanish();
      this.drop = null;
      this.effects.sfx("plop", 0.5);
      return;
    }
    const f = ev.by as Fighter;
    this.drop?.grab(f.x, f.top + 40);
    this.drop = null;
    this.effects.sfx("powerup", f.isPlayer ? 0.9 : 0.55);
    this.hud?.setSpecial(f.kid, true);
    this.effects.word(f.isPlayer ? this.text.yours : this.text.grabbed, f.x, f.top - 30, f.isPlayer ? CSS.sun : KID_INFO[f.kid].css, 36);
    this.ctx.onEvent({ type: "announce", message: f.isPlayer ? this.text.youGrabbed : this.text.kidGrabbed(KID_INFO[f.kid].name), transient: !f.isPlayer });
  }
  private onBounce(p: Pillow, blockIndex: number, x: number, y: number) {
    const blk = this.room.blockOf(blockIndex);
    const prop = blk?.prop ?? null;
    prop?.boing((n, v) => this.effects.sfx(n, v, 90), 1);
    if (prop?.def.key === "sofa") this.room.hopCushions();
    this.effects.feathers(x, y - p.z, 3, 40);
    const last = this.effects.lastSound.get("boing-word") ?? -9999;
    if ((p.owner.isPlayer || this.scene.time.now - last > 900) && !this.attract && this.mode !== "over") {
      this.effects.lastSound.set("boing-word", this.scene.time.now);
      this.effects.word("BOING!", x, y - p.z - 30, CSS.sun, p.owner.isPlayer ? 34 : 28);
    }
    const g = this.scene.add.graphics().setDepth(y + 4).setPosition(x, y - p.z);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      g.lineStyle(5, HEX.ink, 0.9);
      g.lineBetween(Math.cos(a) * 18, Math.sin(a) * 18, Math.cos(a) * 34, Math.sin(a) * 34);
      g.lineStyle(3, HEX.sun, 1);
      g.lineBetween(Math.cos(a) * 18, Math.sin(a) * 18, Math.cos(a) * 34, Math.sin(a) * 34);
    }
    this.scene.tweens.add({ targets: g, alpha: 0, scale: 1.3, duration: 240, onComplete: () => g.destroy() });
  }
  private missedVisual(p: Pillow) {
    if (p.hitSomeone || this.mode !== "play") return;
    const now = this.scene.time.now;
    const pl = this.player;
    if (p.nearPlayer && pl && pl.alive && now - this.lastUfa > 1400) {
      this.lastUfa = now;
      this.effects.word(this.text.phew, pl.x + 40, pl.top - 30, CSS.screen, 34);
    } else if (p.nearFoe && p.nearFoe.alive && now - this.lastQuase > 1200) {
      this.lastQuase = now;
      const foe = p.nearFoe;
      if (now - this.lastTaunt > 5000 && Math.random() < 0.4) {
        this.lastTaunt = now;
        this.effects.word(Phaser.Utils.Array.GetRandom(this.text.taunts[foe.kid]) as string, foe.x, foe.top - 30, foe.isPlayer ? CSS.paper : KID_INFO[foe.kid].css, 32);
      } else this.effects.word(this.text.close, foe.x, foe.top - 30, CSS.paper, 32);
    }
  }
  private telegraph(f: Fighter, t: number, windup: number) {
    const img = cartoonText(this.scene, f.x, f.top - 40, "!", { size: 58, color: CSS.tangerine, font: this.ctx.fonts.display, stroke: 0.24 }).setOrigin(0.5).setDepth(1455);
    if (!this.ctx.reducedMotion) {
      img.setScale(0.3);
      this.scene.tweens.add({ targets: img, scale: 1, duration: 120, ease: "Back.easeOut" });
    }
    this.alerts.push({ f, img, until: t + windup + 60 });
    this.effects.sfx("warn", 0.7);
    this.ctx.onEvent({ type: "announce", message: this.text.incoming(KID_INFO[f.kid].name), transient: true });
  }
  private landVisual(owner: Fighter, f: Fighter, x: number, y: number, shout: string | null, color: string, ending: boolean) {
    const playerInvolved = f.isPlayer || owner.isPlayer;
    this.effects.impact(x, y, f.y + 4, !f.alive);
    this.effects.heartPop(f);
    if (f.isPlayer && this.hurtFlash) {
      this.scene.tweens.killTweensOf(this.hurtFlash);
      this.hurtFlash.setAlpha(0.45);
      this.scene.tweens.add({ targets: this.hurtFlash, alpha: 0, duration: 420, ease: "Quad.easeOut" });
    }
    this.effects.feathers(f.x, f.y - 120, f.alive ? 7 : ending ? 26 : 16, f.alive ? 80 : ending ? 190 : 140);
    if (shout) {
      this.effects.word(shout, f.x, f.top - 20, color, f.alive ? 46 : 56);
      if (owner.isPlayer) this.ctx.onEvent({ type: "announce", message: shout });
    } else this.effects.word(Phaser.Utils.Array.GetRandom(this.text.hitWords) as string, f.x + Phaser.Math.Between(-20, 20), f.top - 20, CSS.sun, f.alive ? 46 : 56);
    this.effects.sfx("hit", playerInvolved ? 0.95 : 0.55, 0, f.isPlayer ? 0.84 : Phaser.Math.FloatBetween(0.92, 1.1));
    if (f.isPlayer && this.scene.time.now - this.lastOuch > 300) {
      this.lastOuch = this.scene.time.now;
      this.effects.sfx("ouch", 0.8);
    }
    if ((playerInvolved || ending) && !this.ctx.reducedMotion) {
      this.host.freeze(f.alive ? 45 : ending ? 260 : 90);
      if (ending) this.scene.cameras.main.shake(220, 0.006);
      else if (f.isPlayer || !f.alive) this.scene.cameras.main.shake(f.alive ? 90 : 120, f.alive ? 0.0035 : 0.004);
    }
    this.room.impact(f.x, f.y, 0.7, (n, v) => this.effects.sfx(n, v, 120));
    if (!this.attract && owner.alive) this.hud?.cheerFace(owner.kid);
  }
  private koVisual(f: Fighter) {
    this.effects.sfx("ko", 1);
    this.effects.word(this.text.knockout, f.x, f.top - 70, CSS.tomato, 60);
    this.scene.time.delayedCall(650, () => {
      this.effects.feathers(f.x, f.y - 40, 12, 120);
      this.effects.orbitStars(f);
    });
    const name = KID_INFO[f.kid].name;
    this.ctx.onEvent({ type: "announce", message: f.isPlayer ? this.text.youOut : this.text.kidOut(name) });
  }
  private onRegen(f: Fighter) {
    if (this.attract) return;
    this.hud?.setHp(f.kid, f.hp, "regen");
    if (this.ctx.reducedMotion) return;
    const img = this.scene.add.image(f.x + 30, f.top + 10, "icon-heart-on").setDepth(1400).setScale(0.6).setAlpha(0.9);
    this.scene.tweens.add({ targets: img, y: img.y - 50, alpha: 0, duration: 700, ease: "Quad.easeOut", onComplete: () => img.destroy() });
  }}
