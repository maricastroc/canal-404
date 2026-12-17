import { loadArenaArt } from "./BootScene";
import * as Phaser from "phaser";
import type { GameResult } from "@/games/types";
import { getGameRecord } from "@/lib/progress/store";
import { ARENAS, CAMPAIGN } from "../arenas";
import { freshFeats, NEED, settleChallenges, type MatchFeats } from "../challenges";
import { ESCALATE, H, HP, KID_INFO, KIDS, SCORE, W, type KidId } from "../config";
import { challengeGoals, COPY, resultCopy } from "../copy";
import { matchScore } from "../score";
import { LIP, WALL_EXT } from "../layout";
import { SPECIAL } from "../special";
import { loadStats, markHint, saveStats } from "../storage";
import { BALLOON_FONT, cartoonText, speechBalloon } from "../../kit/ui";
import { manualAim } from "../core/aim";
import { Match, type MatchEvent } from "../core/match";
import { Fighter } from "./fighter";
import { Pillow } from "./pillows";
import { CSS, HEX } from "@/games/kit/colors";
import { StageScene } from "../view/stage";

type Mode = "attract" | "intro" | "play" | "over";

const SKIP_AFTER = 900;
const SKIP_CALM = 450;
const FINALE = { closeUp: 700, closeMs: 1400, toss: 2200, adult: 2900, adultHold: 1500, line: 3900, lineHold: 2100, result: 6200, feathers: 34 };
const SANTA = { listen: 2150, look: 2650, fly: 3050, line: 5000, lineHold: 1700, sleep: 6850, dark: 8000, snack: 8600, bite: 420, light: 10050, voice: 10350, voiceHold: 1700, result: 12400, night: 0.66 };
const SANTA_ZOOM = { sky: { full: 1.7, band: 1.5, tall: 1.5 }, snack: { full: 2.2, band: 1.9, tall: 1.9 } };
const CLOSE_ZOOM = { full: 1.6, band: 1.3, tall: 1.15 };
const LINE_FONT = { full: 34, compact: 15 };

const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

const STEP_MAX_MS = 50;
const FRAME_MAX_MS = 200;

export class ArenaScene extends StageScene {
  private startMode: Mode = "attract";
  private match: Match<Fighter, Pillow> | null = null;
  private rng: () => number = () => Math.random();
  private damageTaken = 0;
  private feats: MatchFeats = freshFeats();
  private endAt = 0;
  private lastInputAt = -99999;
  private breathTaught = false;
  private pending: GameResult | null = null;
  private resultTimer: Phaser.Time.TimerEvent | null = null;
  private landShout: { shout: string | null; color: string } = { shout: null, color: CSS.screen };
  private mechanicDelay = 700;
  private tutorial: { moved: boolean; threw: boolean; step: "basics" | "aim" } | null = null;
  private floorHint: Phaser.GameObjects.Text | null = null;
  private closeOn: Fighter | null = null;
  private closeTween: Phaser.Tweens.Tween | null = null;

  constructor() {
    super("arena");
  }

  protected get mode(): Mode {
    return this.match ? this.match.mode : this.startMode;
  }

  protected set mode(value: Mode) {
    if (this.match) this.match.mode = value;
    else this.startMode = value;
  }

  protected get t() {
    return this.match ? this.match.t : 0;
  }

  private get matchTime() {
    return this.match ? this.match.matchTime : 0;
  }

  private get pillows() {
    return this.match ? this.match.pillows : [];
  }




  private get spawner() {
    return this.match ? this.match.spawner : null;
  }

  init(data: { mode?: Mode }) {
    this.match = null;
    this.startMode = data?.mode === "attract" ? "attract" : "intro";
    this.resetStage();
    this.landShout = { shout: null, color: CSS.screen };
    this.damageTaken = 0;
    this.feats = freshFeats();
    this.endAt = 0;
    this.lastInputAt = -99999;
    this.breathTaught = false;
    this.pending = null;
    this.resultTimer = null;
    this.mechanicDelay = 700;
    this.tutorial = null;
    this.floorHint = null;
    this.closeOn = null;
    this.closeTween = null;
  }


  preload() {
    loadArenaArt(this, (this.registry.get("level") as number | undefined) ?? 0);
  }

  create() {
    const levelIndex = Phaser.Math.Clamp((this.registry.get("level") as number | undefined) ?? 0, 0, ARENAS.length - 1);
    const arena = ARENAS[levelIndex];
    this.rng = (this.registry.get("rng") as (() => number) | undefined) ?? (() => Math.random());
    this.setupStage(levelIndex);
    const reduced = this.ctx.reducedMotion;
    const chosen = (this.registry.get("kid") as KidId | null) ?? "deco";
    const order: KidId[] = this.attract ? [...KIDS] : [chosen, ...KIDS.filter((k) => k !== chosen)];
    this.addFighters(order.map((kid, i) => ({ kid, isPlayer: !this.attract && i === 0 })), this.attract);
    if (this.player) this.player.facing = 1;
    this.match = new Match<Fighter, Pillow>({
      world: this.world,
      fighters: this.fighters,
      mode: this.startMode,
      rng: this.rng,
      ai: this.attract ? 0.08 : arena.ai,
      makePillow: (owner, x, y, angle, speedMul, special) => new Pillow(this, owner, x, y, angle, reduced, speedMul, special),
      emit: (event) => this.onMatch(event),
    });
    this.buildViews(order.map((kid, i) => ({ kid, isPlayer: i === 0 })));
    this.finishStage();
    this.breathTaught = this.attract || loadStats().hints.includes("breath");
    if (!this.attract) this.countdown();
  }





  private placeFloorHint() {
    const hint = this.floorHint;
    if (!hint) return;
    const p = this.player;
    const tut = this.tutorial;
    if (!p || !p.alive || !tut || tut.moved || this.frame.kind !== "tall" || (this.mode !== "play" && this.mode !== "intro")) {
      this.floorHint = null;
      if (this.ctx.reducedMotion) hint.destroy();
      else this.tweens.add({ targets: hint, alpha: 0, duration: 200, onComplete: () => hint.destroy() });
      return;
    }
    const view = this.cameras.main.worldView;
    const half = hint.displayWidth / 2 + 12;
    const x = view.width > half * 2 ? Phaser.Math.Clamp(p.x, view.x + half, view.right - half) : view.centerX;
    hint.setPosition(x, Math.min(p.y + 62, H - 26));
  }













  private learn(moved: boolean, threw: boolean, aimed = false) {
    const tut = this.tutorial;
    if (!tut) return;
    if (tut.step === "aim") {
      if (!aimed) return;
      this.tutorial = null;
      this.time.delayedCall(900, () => this.hud?.setTutorial("off"));
      return;
    }
    tut.moved ||= moved;
    tut.threw ||= threw;
    if (!tut.moved || !tut.threw) return;
    tut.step = "aim";
    this.time.delayedCall(900, () => {
      if (this.mode !== "play" || this.tutorial !== tut) return;
      this.hud?.setTutorial("aim");
      this.time.delayedCall(9000, () => {
        if (this.tutorial !== tut) return;
        this.tutorial = null;
        this.hud?.setTutorial("off");
      });
    });
  }





  private countdown() {
    const hud = this.hud!;
    const p = this.player!;
    const arena = ARENAS[this.levelIndex];
    this.presenter.readyCard(700);
    if (loadStats().matches < 2) {
      if (hud.hasTouch && this.compact) {
        hud.setTutorial("basics");
        this.tutorial = { moved: false, threw: false, step: "basics" };
        if (this.frame.kind === "tall") this.floorHint = cartoonText(this, p.x, Math.min(p.y + 62, H - 26), COPY[this.locale].hud.walkHelp, { size: 48, color: CSS.sun, font: this.ctx.fonts.display, stroke: 0.22 }).setOrigin(0.5).setDepth(1450);
      } else {
        this.time.delayedCall(700, () => hud.hint({ body: hud.hasTouch ? this.text.controlsTouch : this.text.controlsKeys }, 4200));
        this.mechanicDelay = 4000;
      }
    }
    this.effects.sfx("beep", 0.8);
    this.ctx.onEvent({ type: "announce", message: this.text.intro(arena.title[this.locale], p.kid) });
    this.time.delayedCall(950, () => {
      if (this.mode !== "intro") return;
      this.mode = "play";
      this.match!.engagedAt = this.t;
      this.presenter.goCard();
      this.presenter.showYou();
      this.introduceMechanic();
    });
  }

  private introduceMechanic() {
    const arena = ARENAS[this.levelIndex];
    if (!arena.mechanic) return;
    if (arena.mechanic === "ricochet") {
      this.room.springProps().forEach((p, i) => {
        p.springHop(i * 90);
        if (!this.ctx.reducedMotion) this.time.delayedCall(i * 90, () => this.effects.word("BOING!", p.springs[0].x, p.springs[0].y - 60, CSS.sun, 30));
      });
      if (!this.ctx.reducedMotion) this.time.delayedCall(60, () => this.effects.sfx("spring", 0.6));
    }
    if (arena.mechanic === "fort") {
      this.room.forts.forEach(({ view }, i) => view.wiggle(i * 140, (n, v) => this.effects.sfx(n, v, 90)));
    }
    if (arena.mechanic === "gift") {
      this.room.giftViews.forEach((view, i) => view.wiggle(i * 110, (n, v) => this.effects.sfx(n, v, 90)));
    }
    if (!markHint(arena.mechanic)) return;
    const hint = this.text.hints[arena.mechanic];
    this.time.delayedCall(this.mechanicDelay, () => {
      if (this.mode !== "play") return;
      this.hud?.hint(hint);
      this.ctx.onEvent({ type: "announce", message: `${hint.title} ${hint.body}` });
    });
  }

  private teachBreath(t: number) {
    const p = this.player;
    if (this.breathTaught || !p || !p.alive || this.match!.heatStage >= 2 || this.matchTime < 9000 || p.hp >= HP - 1 || this.hud?.busy) return;
    if (Math.abs(this.matchTime - ESCALATE.heat - 300) < 4000) return;
    if (t - p.lastHurtAt <= p.stats.regenDelay * p.regenScale || t - p.lastThrowAt >= p.rest) return;
    this.breathTaught = true;
    if (!markHint("breath")) return;
    const hint = this.text.hints.breath;
    this.hud?.hint(hint);
    this.ctx.onEvent({ type: "announce", message: `${hint.title} ${hint.body}` });
  }

















  update(time: number, delta: number) {
    this.hud?.tick(this.time.now);
    if (time < this.freezeUntil) return;
    let left = Math.min(delta, FRAME_MAX_MS);
    while (left > 0 && this.time.now >= this.freezeUntil) {
      const ms = Math.min(left, STEP_MAX_MS);
      left -= ms;
      this.step(ms / 1000);
    }
    this.presentFrame(this.t);
  }

  protected afterYou() {
    this.placeFloorHint();
  }

  protected onFrameOver() {
    if (this.closeOn) this.snapCloseUp(this.closeOn);
  }

  protected takeShout() {
    const shout = this.landShout;
    this.landShout = { shout: null, color: CSS.screen };
    return shout;
  }

  protected presenterState() {
    return this.match!;
  }


  private step(dt: number) {
    this.match!.step(dt, (f, t) => this.control(f, t));
    if (this.mode === "play") this.teachBreath(this.t);
    if (this.mode === "play" || this.mode === "intro" || (this.mode === "attract" && this.compact)) this.cam.frameCamera(dt);
    this.room.update(this.t, dt, this.fighters.filter((f) => f.alive), (n, v) => this.effects.sfx(n, v, 120));
  }

  private control(f: Fighter, t: number) {
    const { mx, my, walking, touch } = this.readSticks(f, t);
    if (this.tutorial && touch) this.learn((touch.active && Math.hypot(touch.x, touch.y) > 0.3) || walking !== null, false);
    if (touch && touch.aim !== null && this.hud?.aiming) f.steer(manualAim(this.world, this.fighters, f, touch.aim).angle);
    const { tapped, queued, wants } = this.throwWish();
    if (wants && f.canThrow(t)) {
      const manual = touch && tapped && touch.shot !== null ? manualAim(this.world, this.fighters, f, touch.shot).angle : null;
      f.requestThrow(t, manual ?? this.aimAngle(f, queued), f.stats.windup + (f.special ? SPECIAL.windup : 0));
      if (this.tutorial) this.learn(false, true, manual !== null);
      this.throwQueued = -99999;
      if (touch) {
        touch.tapAt = -99999;
        touch.shot = null;
      }
    }
    return { mx, my };
  }

  private onMatch(event: MatchEvent<Fighter, Pillow>) {
    this.metaBefore(event);
    this.presenter.apply(event);
    this.metaAfter(event);
  }

  private metaBefore(event: MatchEvent<Fighter, Pillow>) {
    switch (event.type) {
      case "caveInDone":
        if (event.by.isPlayer && this.mode === "play" && event.tripped.some((f) => !f.isPlayer)) this.feats.caveIns += 1;
        return;
      case "giftStrike": {
        const { f, owner } = event;
        if (owner.isPlayer && this.mode === "play") {
          this.feats.gifts += 1;
          this.feats.streak += 1;
          this.feats.bestStreak = Math.max(this.feats.bestStreak, this.feats.streak);
          if (!f.alive) this.feats.giftKos += 1;
        }
        const counting = owner.isPlayer && this.mode === "play" && ARENAS[this.levelIndex].feats.includes("gifts") && this.feats.gifts <= NEED.gifts;
        this.landShout = { shout: counting ? this.text.giftCount(this.feats.gifts, NEED.gifts) : this.text.giftHit, color: CSS.sun };
        return;
      }
      case "miss": {
        const p = event.p;
        const pl = this.player;
        if (!p.hitSomeone && this.mode === "play" && p.nearPlayer && pl?.alive) {
          this.feats.dodges += 1;
          this.feats.bestDodges = Math.max(this.feats.bestDodges, this.feats.dodges);
        }
        if (event.final) this.landed(p);
        return;
      }
      case "hit": {
        const { p, f } = event;
        const owner = p.owner;
        if (owner.isPlayer && this.mode === "play") this.countHit(p, f);
        const banked = owner.isPlayer && p.bounces > 0 && this.mode === "play";
        const counting = banked && ARENAS[this.levelIndex].feats.includes("bank") && this.feats.banks <= NEED.banks;
        this.landShout = { shout: banked ? (counting ? this.text.bankCount(this.feats.banks, NEED.banks) : this.text.bankHit) : null, color: CSS.screen };
        return;
      }
      case "land":
        if (event.f.isPlayer) {
          this.damageTaken += event.damage;
          this.feats.dodges = 0;
        }
        return;
      case "special":
        if (event.event.kind === "grab" && (event.event.by as Fighter).isPlayer) this.feats.grabs += 1;
        return;
    }
  }

  private metaAfter(event: MatchEvent<Fighter, Pillow>) {
    switch (event.type) {
      case "heat":
        if (event.stage === 1) {
          this.time.delayedCall(450, () => {
            if (this.match!.laugh()) this.effects.sfx("giggle", 0.7);
          });
        }
        return;
      case "landed":
        if (event.owner.isPlayer) this.ctx.onEvent({ type: "score", score: event.owner.hits * SCORE.hit + event.owner.kos * SCORE.ko });
        return;
      case "end":
        this.finish(event.won, event.others);
        return;
    }
  }

























  private landed(p: Pillow) {
    if (p.owner.isPlayer && !p.hitSomeone) this.feats.streak = 0;
  }





  private countHit(p: Pillow, f: Fighter) {
    const m = this.feats;
    m.streak += 1;
    m.bestStreak = Math.max(m.bestStreak, m.streak);
    if (p.bounces > 0) m.banks += 1;
    if (f.alive) return;
    if (p.bounces > 0) m.bankKos += 1;
    if (p.special) m.giantKos += 1;
  }








  private finish(won: boolean, others: Fighter[]) {
    this.mouseDown = false;
    const p = this.player!;
    this.input.setDefaultCursor("default");
    const arena = ARENAS[this.levelIndex];
    const finale = won && this.levelIndex === CAMPAIGN.length - 1;
    const santa = won && Boolean(this.room.ambient.dining);
    const placement = won ? 1 : others.length === 1 ? 2 : 3;
    const winner = won ? p : others.length === 1 ? others[0] : null;
    this.winner = winner;
    this.endAt = this.time.now;
    this.presenter.endShow(won, winner, finale, !finale && !santa);

    const hits = p.hits;
    const kos = p.kos;
    const { rows, score, stars } = matchScore({ won, place: placement, hits, kos, hp: p.alive ? p.hp : 0 }, this.locale);
    const stats = loadStats();
    stats.matches += 1;
    if (!this.registry.get("forcedKid")) stats.lastKid = p.kid;
    if (won) {
      stats.wins[p.kid] += 1;
    }
    this.feats.fortsLeft = this.room.forts.filter((f) => (f.box.fort?.hp ?? 0) > 0).length;
    const challenges = settleChallenges(stats, arena.id, arena.feats, p.kid, won, this.feats);
    saveStats(stats);
    const achievements: string[] = [];
    if (won) achievements.push("pajama-first");
    if (won && this.damageTaken === 0) achievements.push("pajama-flawless");
    if (won && KIDS.every((k) => stats.wins[k] > 0)) achievements.push("pajama-trio");
    if (won && arena.special) achievements.push("pajama-christmas");
    const record = getGameRecord("pajama-war");
    const copy = resultCopy({
      arena: this.levelIndex,
      total: CAMPAIGN.length,
      special: Boolean(arena.special),
      won,
      place: placement,
      kid: p.kid,
      winner: winner ? winner.kid : null,
      beatenBefore: ARENAS.map((a) => (record.levels?.[a.id]?.stars ?? 0) > 0),
    }, this.locale);
    const result: GameResult = {
      won,
      score,
      stars,
      breakdown: rows.filter((r, i) => i === 0 || r.value !== 0),
      stats: {
        hits,
        kos,
        throws: p.throws,
        hp: p.alive ? p.hp : 0,
        damageTaken: this.damageTaken,
        place: placement,
        timeMs: Math.round(this.matchTime),
        kid: KIDS.indexOf(p.kid),
      },
      achievements,
      level: { index: this.levelIndex, id: arena.id, title: arena.title[this.locale], total: CAMPAIGN.length, ...(arena.special ? { special: true } : {}) },
      copy,
      summary: this.text.summary(fmt(this.matchTime), p.throws, hits, arena.mechanic ? this.text.mechanicCount[arena.mechanic](arena.mechanic === "ricochet" ? this.feats.banks : arena.mechanic === "special" ? this.feats.grabs : arena.mechanic === "gift" ? this.feats.gifts : this.feats.fortsLeft) : null),
      ...(won && stars < 3 ? { starHint: this.text.starHint(stars) } : {}),
      alt: this.text.alt,
      featured: p.kid,
      ...challengeGoals(challenges, this.locale),
    };
    this.ctx.onEvent({ type: "score", score });
    this.pending = result;
    if (finale) this.playFinale(p);
    if (santa) this.playSanta(p);
    this.resultTimer = this.time.delayedCall(santa ? SANTA.result : finale ? FINALE.result : won ? 2600 : 2400, () => this.sendResult());
  }

  private playFinale(w: Fighter) {
    const c = this.text.finale;
    const reply = this.damageTaken === 0 ? c.flawless : w.hp <= 2 ? c.lastHeart : this.feats.caveIns > 0 ? c.caveIn : c.kid[w.kid];
    const beat = (ms: number, fn: () => void) => this.time.delayedCall(ms, () => this.pending && fn());
    beat(FINALE.closeUp, () => this.closeIn(w));
    beat(FINALE.toss, () => this.tossPillow(w));
    beat(FINALE.adult, () => {
      const line = this.text.finale.adult;
      this.hud?.voice(line, ARENAS[this.levelIndex].call, FINALE.adultHold);
      this.effects.sfx("call", 0.9);
      this.ctx.onEvent({ type: "announce", message: this.text.adultSay(line), transient: true });
    });
    beat(FINALE.line, () => this.finaleLine(w, reply));
  }

  private playSanta(w: Fighter) {
    const dining = this.room.ambient.dining!;
    const beat = (ms: number, fn: () => void) => this.time.delayedCall(ms, () => this.pending && fn());
    const night = this.add.rectangle(W / 2, H / 2, W * 2, H * 3, HEX.plum950, 1).setDepth(1300).setAlpha(0);
    const dark = { k: 0 };
    const dimTo = (k: number, duration: number) =>
      this.tweens.add({
        targets: dark,
        k,
        duration: this.ctx.reducedMotion ? 1 : duration,
        onUpdate: () => {
          night.setAlpha(dark.k * SANTA.night);
          dining.setDim(dark.k);
        },
      });
    beat(SANTA.listen, () => {
      this.music?.quiet();
      this.effects.sfx("sleigh", 0.7);
      w.listen();
      this.effects.word("!", w.x, w.top - 30, CSS.tangerine, 62);
    });
    beat(SANTA.look, () => this.lookAt(dining.sky.x, dining.sky.y, 560, SANTA_ZOOM.sky[this.frame.kind]));
    beat(SANTA.fly, () => {
      dining.fly();
      this.effects.sfx("sleigh", 1);
      this.ctx.onEvent({ type: "announce", message: this.text.santa.seen, transient: true });
    });
    beat(SANTA.line, () => {
      this.lookAt(w.x, w.y - 130, 520, CLOSE_ZOOM[this.frame.kind]);
      this.finaleLine(w, this.text.santa.kid[w.kid], SANTA.lineHold, "hush");
    });
    beat(SANTA.sleep, () => {
      this.effects.clearKoStars();
      for (const f of this.fighters) f.lieDown();
      this.music?.lullaby();
    });
    beat(SANTA.sleep + 260, () => this.fighters.forEach((f) => this.snore(f)));
    beat(SANTA.dark, () => {
      this.effects.sfx("switch", 0.9);
      dimTo(1, 160);
      this.lookAt(dining.snack.x, dining.snack.y, 640, SANTA_ZOOM.snack[this.frame.kind]);
    });
    beat(SANTA.snack, () => {
      const { x, y } = dining.snack;
      [0, 1, 2].forEach((i) =>
        beat(i * SANTA.bite + 1, () => {
          const last = i === 2;
          this.effects.sfx(last ? "gulp" : "munch", 0.9);
          this.effects.word(last ? this.text.santa.gulp : this.text.santa.munch, x - 36 + i * 44, y - 34 - (i % 2) * 22, CSS.paper, 34);
          dining.nibble(last);
        }),
      );
    });
    beat(SANTA.light, () => {
      this.effects.sfx("switch", 0.9);
      dimTo(0, 200);
      dining.sparkle();
    });
    beat(SANTA.voice, () => {
      this.effects.sfx("hoho", 0.9);
      this.hud?.voice(this.text.santa.voice, this.frame.kind === "tall" ? "bottom" : "right", SANTA.voiceHold);
      this.ctx.onEvent({ type: "announce", message: this.text.santa.done });
    });
  }

  private snore(f: Fighter) {
    if (this.ctx.reducedMotion) return;
    for (let i = 0; i < 3; i += 1) {
      const z = cartoonText(this, f.x + f.facing * 46, f.y - 60, "z", { size: 34 + i * 8, color: CSS.paper, font: this.ctx.fonts.display, stroke: 0.2 }).setOrigin(0.5).setDepth(1440).setAlpha(0);
      this.tweens.add({ targets: z, x: z.x + f.facing * (18 + i * 14), y: z.y - 60 - i * 30, alpha: { from: 1, to: 0 }, delay: 200 + i * 420, duration: 1100, onComplete: () => z.destroy() });
    }
  }

  private lookAt(x: number, y: number, ms: number, zoom: number) {
    const f = this.frame;
    const cam = this.cameras.main;
    const z = (f.kind === "full" ? 1 : f.zoom) * zoom;
    const vw = f.width / z;
    const vh = f.height / z;
    const minTop = f.kind === "tall" ? Math.max(-WALL_EXT, this.ceilingY) : 0;
    const maxBottom = f.kind === "tall" ? LIP + f.deck / z : H;
    const shift = f.kind === "full" ? 0 : (f.hud - f.deck) / 2 / z;
    const cx = vw >= W ? W / 2 : Phaser.Math.Clamp(x, vw / 2, W - vw / 2);
    const cy = Phaser.Math.Clamp(y - shift, minTop + vh / 2, Math.max(minTop + vh / 2, maxBottom - vh / 2));
    if (this.ctx.reducedMotion) {
      cam.setZoom(z).centerOn(cx, cy);
      return;
    }
    cam.pan(cx, cy, ms, "Sine.easeInOut", true);
    cam.zoomTo(z, ms, "Sine.easeInOut", true);
  }

  private closeUpPose(w: Fighter) {
    const f = this.frame;
    const z = (f.kind === "full" ? 1 : f.zoom) * CLOSE_ZOOM[f.kind];
    const vw = f.width / z;
    const vh = f.height / z;
    const top = f.hud / z;
    const field = vh - top - f.deck / z;
    const minTop = f.kind === "tall" ? Math.max(-WALL_EXT, this.ceilingY) : 0;
    const maxBottom = f.kind === "tall" ? LIP + f.deck / z : H;
    const sy = Phaser.Math.Clamp(w.y - top - field * 0.72, minTop, Math.max(minTop, maxBottom - vh));
    const sx = vw >= W ? (W - vw) / 2 : Phaser.Math.Clamp(w.x - vw / 2, 0, W - vw);
    return { x: sx + vw / 2, y: sy + vh / 2, zoom: z };
  }

  private snapCloseUp(w: Fighter) {
    this.closeTween?.stop();
    this.closeTween = null;
    const to = this.closeUpPose(w);
    this.cameras.main.setZoom(to.zoom).centerOn(to.x, to.y);
  }

  private closeIn(w: Fighter) {
    this.closeOn = w;
    const cam = this.cameras.main;
    if (this.ctx.reducedMotion) {
      this.snapCloseUp(w);
      return;
    }
    const from = { x: cam.midPoint.x, y: cam.midPoint.y, zoom: cam.zoom };
    this.closeTween = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: FINALE.closeMs,
      ease: "Sine.easeInOut",
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 1;
        const to = this.closeUpPose(w);
        cam.setZoom(Phaser.Math.Linear(from.zoom, to.zoom, k)).centerOn(Phaser.Math.Linear(from.x, to.x, k), Phaser.Math.Linear(from.y, to.y, k));
      },
      onComplete: () => {
        this.closeTween = null;
      },
    });
  }

  private closeView(w: Fighter) {
    const f = this.frame;
    const to = this.closeUpPose(w);
    const vw = f.width / to.zoom;
    const vh = f.height / to.zoom;
    return { left: to.x - vw / 2, right: to.x + vw / 2, top: to.y - vh / 2 + f.hud / to.zoom, zoom: to.zoom };
  }

  private tossPillow(w: Fighter) {
    const view = this.closeView(w);
    const from = w.held.visible ? { x: w.held.x, y: w.held.y } : { x: w.x + w.facing * 40, y: w.top };
    const apex = { x: from.x, y: Math.max(view.top + 70 / view.zoom + 40, from.y - 280) };
    w.tossed = true;
    this.effects.sfx("whoosh", 0.8);
    if (this.ctx.reducedMotion) {
      this.featherRain(apex.x, apex.y, w.y);
      return;
    }
    const pillow = this.add.image(from.x, from.y, "pillow").setScale(w.held.scaleX).setTint(KID_INFO[w.kid].tint).setAngle(w.held.angle).setDepth(1399);
    this.tweens.add({
      targets: pillow,
      y: apex.y,
      angle: pillow.angle + 540,
      duration: 460,
      ease: "Quad.easeOut",
      onComplete: () => {
        this.effects.sfx("hit", 1);
        this.effects.word(this.text.hitWords[0], apex.x, apex.y - 70, CSS.sun, 44);
        this.tweens.add({ targets: pillow, scale: pillow.scale * 1.6, alpha: 0, duration: 140, onComplete: () => pillow.destroy() });
        this.featherRain(apex.x, apex.y, w.y);
      },
    });
  }

  private featherRain(x: number, y: number, floor: number) {
    const reduced = this.ctx.reducedMotion;
    const n = reduced ? 5 : FINALE.feathers;
    for (let i = 0; i < n; i += 1) {
      const img = this.add.image(x, y, "feather").setDepth(1400).setScale(Phaser.Math.FloatBetween(0.6, 1)).setAngle(Phaser.Math.Between(0, 360));
      const a = (i / n) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.2, 0.2);
      const d = Phaser.Math.FloatBetween(80, 260);
      const bx = x + Math.cos(a) * d;
      const by = y + Math.sin(a) * d * 0.55;
      if (reduced) {
        img.setPosition(bx, by);
        this.tweens.add({ targets: img, alpha: 0, delay: 900, duration: 500, onComplete: () => img.destroy() });
        continue;
      }
      const land = floor + Phaser.Math.Between(-70, 30);
      const fall = Phaser.Math.Between(2300, 3300);
      const amp = Phaser.Math.Between(22, 46);
      const period = Phaser.Math.Between(700, 1050);
      const phase = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const tilt = img.angle;
      this.tweens.add({ targets: img, x: bx, y: by, duration: 320, ease: "Quad.easeOut" });
      this.tweens.addCounter({
        from: 0,
        to: 1,
        delay: 320,
        duration: fall,
        onUpdate: (tw) => {
          const k = tw.getValue() ?? 1;
          const s = Math.sin(phase + ((k * fall) / period) * Math.PI * 2);
          img.setPosition(bx + s * amp, Phaser.Math.Linear(by, land, k)).setAngle(tilt + s * 35).setAlpha(k > 0.8 ? (1 - k) / 0.2 : 1);
        },
        onComplete: () => img.destroy(),
      });
    }
  }

  private finaleLine(w: Fighter, line: string, hold = FINALE.lineHold, pose: "react" | "hush" = "react") {
    w.boast(pose);
    this.effects.sfx(pose === "hush" ? "shush" : "giggle", 0.6);
    const view = this.closeView(w);
    const f = this.frame;
    const k = (f.kind === "full" ? LINE_FONT.full : LINE_FONT.compact * f.unit) / BALLOON_FONT / view.zoom;
    const label = cartoonText(this, 0, 0, line, { size: BALLOON_FONT, color: CSS.ink, font: this.ctx.fonts.display, stroke: 0, shadow: false, align: "center" }).setOrigin(0.5);
    const bw = label.width + 44;
    const bh = label.height + 24;
    const tail = 30;
    const pad = 16 / view.zoom;
    const cx = Phaser.Math.Clamp(w.x, view.left + pad + (bw / 2) * k, view.right - pad - (bw / 2) * k);
    const cy = Math.max(view.top + pad + (bh / 2) * k, w.top - 10 - (bh / 2 + tail) * k);
    const g = this.add.graphics();
    speechBalloon(g, -bw / 2, -bh / 2, bw, bh, { x: (w.x - cx) / k, y: (w.top - 6 - cy) / k });
    const box = this.add.container(cx, cy, [g, label]).setDepth(1500);
    this.ctx.onEvent({ type: "announce", message: `${KID_INFO[w.kid].name}: ${line.replace(/\n/g, " ")}` });
    if (this.ctx.reducedMotion) {
      box.setScale(k);
      this.tweens.add({ targets: box, alpha: 0, delay: hold, duration: 220, onComplete: () => box.destroy() });
      return;
    }
    box.setScale(k * 0.5).setAlpha(0);
    this.tweens.add({ targets: box, scale: k, alpha: 1, duration: 200, ease: "Back.easeOut" });
    this.tweens.add({ targets: box, alpha: 0, y: cy - 12 / view.zoom, delay: hold, duration: 240, onComplete: () => box.destroy() });
  }



  settle() {
    this.sendResult();
  }

  private sendResult() {
    const result = this.pending;
    if (!result) return;
    this.pending = null;
    this.resultTimer?.remove();
    this.resultTimer = null;
    this.ctx.onEvent({ type: "finished", result });
  }

  protected onPress(skip: boolean) {
    const now = this.time.now;
    const calm = now - this.lastInputAt >= SKIP_CALM;
    this.lastInputAt = now;
    if (skip && calm && this.mode === "over") this.skipCelebration();
  }

  private skipCelebration() {
    if (!this.pending || this.time.now - this.endAt < SKIP_AFTER) return;
    this.sendResult();
  }



}
