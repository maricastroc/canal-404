import * as Phaser from "phaser";
import type { GameHostContext } from "@/games/types";
import type { Locale } from "@/i18n/locales";
import { CSS, HEX } from "@/games/kit/colors";
import { coarsePointer } from "@/games/kit/touch";
import { eachKeyOnce } from "../../kit/keys";
import { ARENAS } from "../arenas";
import { H, W, type KidId } from "../config";
import { COPY, type PajamaCopy } from "../copy";
import { assistAim, manualAim, pickedAim, pointerAim, type Aim } from "../core/aim";
import { prepareFighter, type MatchMode } from "../core/match";
import { ArenaWorld } from "../core/world";
import type { Frame } from "../layout";
import { PajamaMusic } from "../music";
import { loadSpecialLater } from "../scenes/BootScene";
import { Fighter } from "../scenes/fighter";
import { currentFrame, watchFrame } from "../scenes/frame";
import { PajamaHud } from "../scenes/hud";
import { Room } from "../scenes/room";
import { AimGuide } from "./aim-guide";
import { CameraRig } from "./camera";
import { MatchEffects } from "./effects";
import { MatchPresenter, type PresenterState } from "./presenter";
import { WalkControl } from "./walk";

export const TOUCH_UI = coarsePointer();
const NO_WALK = { x: 0, y: 0 };

export type StageSeat = { kid: KidId; isPlayer: boolean };

export abstract class StageScene extends Phaser.Scene {
  protected ctx!: GameHostContext;
  protected effects!: MatchEffects;
  protected locale!: Locale;
  protected text!: PajamaCopy["arena"];
  protected levelIndex = 0;
  protected fighters: Fighter[] = [];
  protected player: Fighter | null = null;
  protected room!: Room;
  protected world!: ArenaWorld;
  protected hud: PajamaHud | null = null;
  protected uiCam: Phaser.Cameras.Scene2D.Camera | null = null;
  protected buildingHud = false;
  protected keys!: Record<"up" | "down" | "left" | "right" | "w" | "a" | "s" | "d" | "space", Phaser.Input.Keyboard.Key>;
  protected aim = { x: W / 2, y: H / 2 };
  protected mouseAt = -99999;
  protected mouseDown = false;
  protected throwQueued = -99999;
  protected aimMode: "mouse" | "assist" = "assist";
  protected lock: Fighter | null = null;
  protected aimNow: Aim<Fighter> | null = null;
  protected hurtFlash: Phaser.GameObjects.Image | null = null;
  protected presenter!: MatchPresenter;
  protected freezeUntil = 0;
  protected aimGuide!: AimGuide;
  protected cam!: CameraRig;
  protected vignette: Phaser.GameObjects.Image | null = null;
  protected camAt = { x: 0, y: 0 };
  protected walkCtl: WalkControl | null = null;
  protected picked: Fighter | null = null;
  protected pickedAt = -99999;
  protected music: PajamaMusic | null = null;
  protected winner: Fighter | null = null;

  protected abstract get mode(): MatchMode;
  protected abstract get t(): number;
  protected abstract presenterState(): PresenterState;

  get attract() {
    return this.mode === "attract";
  }

  protected get frame() {
    return this.cam.frame;
  }

  protected get ceilingY() {
    return this.cam.ceilingY;
  }

  protected get compact() {
    return this.cam.compact;
  }

  protected resetStage() {
    this.fighters = [];
    this.player = null;
    this.hud = null;
    this.freezeUntil = 0;
    this.mouseAt = -99999;
    this.mouseDown = false;
    this.throwQueued = -99999;
    this.aimMode = "assist";
    this.lock = null;
    this.aimNow = null;
    this.hurtFlash = null;
    this.vignette = null;
    this.walkCtl = null;
    this.picked = null;
    this.pickedAt = -99999;
    this.music = null;
    this.winner = null;
  }

  protected onPress(skip: boolean) {
    void skip;
  }

  protected onFrameOver() {}

  protected afterYou() {}

  protected takeShout() {
    return { shout: null as string | null, color: CSS.screen as string };
  }

  protected setupStage(levelIndex: number) {
    this.ctx = this.registry.get("ctx") as GameHostContext;
    this.locale = this.ctx.locale;
    this.text = COPY[this.locale].arena;
    const reduced = this.ctx.reducedMotion;
    this.effects = new MatchEffects(this, this.ctx, {
      muted: () => this.attract,
      frame: () => this.frame,
      hasUi: () => Boolean(this.uiCam),
      onHud: (draw) => {
        this.buildingHud = true;
        draw();
        this.buildingHud = false;
      },
    });
    this.levelIndex = levelIndex;
    this.cam = new CameraRig(this, this.ctx, this.fighters, this.camAt, currentFrame(this), {
      mode: () => this.mode,
      player: () => this.player,
      t: () => this.t,
      hud: () => this.hud,
      lock: () => this.lock,
      alerts: () => this.presenter.alerts,
      uiCam: () => this.uiCam,
      room: () => this.room,
    });
    this.uiCam = this.cameras.add(0, 0, this.frame.width, this.frame.height).setName("ui");
    this.events.on(Phaser.Scenes.Events.ADDED_TO_SCENE, this.route, this);
    this.cameras.main.setBackgroundColor(CSS.ink);
    this.world = new ArenaWorld(ARENAS[levelIndex]);
    this.room = new Room(this, this.world, reduced, this.ctx.fonts);
  }

  protected addFighters(seats: readonly StageSeat[], attract: boolean) {
    const arena = ARENAS[this.levelIndex];
    seats.forEach(({ kid, isPlayer }, i) => {
      const [x, y] = arena.spawns[i];
      const f = new Fighter(this, kid, isPlayer, x, y, {
        sfx: (name, volume) => this.effects.sfx(name, volume),
        dust: (dx, dy, dir) => this.effects.dust(dx, dy, dir),
      }, this.ctx.reducedMotion);
      prepareFighter(f, arena, attract);
      if (isPlayer) this.player = f;
      this.fighters.push(f);
    });
  }

  protected buildViews(rows: StageSeat[]) {
    const arena = ARENAS[this.levelIndex];
    const reduced = this.ctx.reducedMotion;
    this.presenter = new MatchPresenter(this, { ctx: this.ctx, text: this.text, room: this.room, fighters: this.fighters, levelIndex: this.levelIndex, attract: this.attract, effects: this.effects }, {
      mode: () => this.mode,
      player: () => this.player,
      hud: () => this.hud,
      music: () => this.music,
      hurtFlash: () => this.hurtFlash,
      state: () => this.presenterState(),
      takeShout: () => this.takeShout(),
      freeze: (ms) => {
        this.freezeUntil = this.time.now + ms;
      },
      celebrate: (winner) => this.cam.celebrateCamera(winner),
    });
    if (this.player) {
      this.walkCtl = new WalkControl(this, this.ctx, this.world, this.fighters, {
        frame: () => this.frame,
        camAt: this.camAt,
        mode: () => this.mode,
        hud: () => this.hud,
        pick: (target) => {
          this.picked = target;
          this.pickedAt = this.time.now;
          this.throwQueued = this.time.now;
        },
      });
    }
    this.aimGuide = new AimGuide(this, this.ctx, this.world, this.fighters, arena.mechanic === "gift" && !this.attract);

    this.buildingHud = true;
    this.vignette = this.add.image(0, 0, "vignette").setOrigin(0, 0).setDisplaySize(W, H).setAlpha(arena.theme === "yard" ? 0.7 : 0.55).setDepth(1900);
    this.hurtFlash = this.add.image(0, 0, "vignette").setOrigin(0, 0).setDisplaySize(W, H).setTint(HEX.tomato).setAlpha(0).setDepth(1901);
    if (!this.attract) {
      this.hud = new PajamaHud(this, this.ctx.fonts, arena.title[this.locale], rows, reduced, COPY[this.locale].hud);
      this.hud.enableTouch(TOUCH_UI);
      this.hud.setDeckColor(this.room.deckColor);
    }
    this.buildingHud = false;
  }

  protected finishStage() {
    const arena = ARENAS[this.levelIndex];
    this.setupInput();
    for (const f of this.fighters) f.sync(0);
    watchFrame(this, (frame) => this.applyFrame(frame));
    this.events.on(Phaser.Scenes.Events.RESUME, this.onResume, this);
    this.events.on(Phaser.Scenes.Events.PAUSE, this.onPause, this);
    if (!this.attract && arena.special) loadSpecialLater(this, this.levelIndex);
    if (!this.attract) this.music = new PajamaMusic(Boolean(arena.special));

    const silence = () => {
      this.music?.destroy();
      this.music = null;
    };
    this.events.once(Phaser.Scenes.Events.DESTROY, silence);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.ADDED_TO_SCENE, this.route, this);
      this.events.off(Phaser.Scenes.Events.RESUME, this.onResume, this);
      this.events.off(Phaser.Scenes.Events.PAUSE, this.onPause, this);
      this.events.off(Phaser.Scenes.Events.DESTROY, silence);
      this.game.events.off(Phaser.Core.Events.BLUR, this.releaseMouse, this);
      silence();
      this.uiCam = null;
    });

    if (!this.registry.get("readySent")) {
      this.registry.set("readySent", true);
      this.ctx.onReady();
    }
  }

  protected onResume() {
    this.mouseDown = false;
    this.hud?.release();
    this.music?.release();
  }

  protected onPause() {
    this.mouseDown = false;
    this.music?.hold();
  }

  protected releaseMouse() {
    this.mouseDown = false;
  }

  protected applyFrame(frame: Frame) {
    this.cam.setFrame(frame);
    this.vignette?.setDisplaySize(frame.width, frame.height);
    this.hurtFlash?.setDisplaySize(frame.width, frame.height);
    this.cam.settleFrame(frame);
    if (this.mode === "over") {
      this.onFrameOver();
      return;
    }
    this.cam.resetView(frame);
  }

  protected route(obj: Phaser.GameObjects.GameObject) {
    if (this.buildingHud) this.cameras.main.ignore(obj);
    else this.uiCam?.ignore(obj);
  }

  protected setupInput() {
    const kb = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = kb.addKeys({ up: K.UP, down: K.DOWN, left: K.LEFT, right: K.RIGHT, w: K.W, a: K.A, s: K.S, d: K.D, space: K.SPACE }) as typeof this.keys;
    kb.addCapture([K.SPACE, K.UP, K.DOWN, K.LEFT, K.RIGHT]);
    kb.on("keydown", eachKeyOnce((event) => {
      const key = event.key.toLowerCase();
      if (this.mode === "over") {
        if (!event.repeat && (key === " " || key === "enter")) this.onPress(true);
        return;
      }
      if (key === "escape" || key === "p") this.ctx.onEvent({ type: "pause-request" });
      if (key === " " && this.time.now - this.mouseAt > 1500) this.aimMode = "assist";
      if (key === " " && !event.repeat) {
        this.throwQueued = this.time.now;
        this.onPress(false);
      }
    }));
    kb.on("keyup", (event: KeyboardEvent) => {
      if (event.key === " " || event.key === "Enter") this.onPress(false);
    });
    if (this.attract) return;
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.onPress(true));
    this.input.on(Phaser.Input.Events.POINTER_UP, () => this.onPress(false));
    this.input.setDefaultCursor("crosshair");
    this.input.on(Phaser.Input.Events.POINTER_MOVE, (p: Phaser.Input.Pointer) => {
      if (p.wasTouch || (p.event as PointerEvent | undefined)?.pointerType === "touch") return;
      const wp = p.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      this.aim = { x: wp.x, y: wp.y };
      this.mouseAt = this.time.now;
      this.aimMode = "mouse";
    });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      if (p.wasTouch || (p.event as PointerEvent | undefined)?.pointerType === "touch" || !p.leftButtonDown()) return;
      const wp = p.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      this.aim = { x: wp.x, y: wp.y };
      this.mouseAt = this.time.now;
      this.aimMode = "mouse";
      this.mouseDown = true;
      this.throwQueued = this.time.now;
    });
    this.input.on(Phaser.Input.Events.POINTER_UP, (p: Phaser.Input.Pointer) => {
      if (p.wasTouch || (p.event as PointerEvent | undefined)?.pointerType === "touch") return;
      this.mouseDown = false;
    });
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, (p: Phaser.Input.Pointer) => {
      if (p.wasTouch || (p.event as PointerEvent | undefined)?.pointerType === "touch") return;
      this.mouseDown = false;
    });
    this.game.events.on(Phaser.Core.Events.BLUR, this.releaseMouse, this);
  }

  protected holdingThrow() {
    return this.keys.space.isDown || this.mouseDown || Boolean(this.hud?.touch.throwing);
  }

  protected aimInput() {
    const k = this.keys;
    const tx = this.hud?.touch;
    const walkDir = this.walkCtl?.dir ?? NO_WALK;
    const mx = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0) + (tx?.x ?? 0) + walkDir.x;
    const my = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0) + (tx?.y ?? 0) + walkDir.y;
    return { mx, my };
  }

  protected readSticks(f: Fighter, t: number) {
    const k = this.keys;
    let mx = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0);
    let my = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0);
    const touch = this.hud?.touch;
    if (touch && touch.active) {
      mx = touch.x;
      my = touch.y;
    }
    const walking = this.walkCtl ? this.walkCtl.steer(f, t, mx !== 0 || my !== 0 || Boolean(touch?.active)) : null;
    if (walking) {
      mx = walking.x;
      my = walking.y;
    }
    return { mx, my, walking, touch };
  }

  protected throwWish() {
    const touch = this.hud?.touch;
    const shotWindow = touch?.shot != null ? 1100 : 180;
    const tapped = this.time.now - (touch?.tapAt ?? -99999) < shotWindow;
    const queued = this.time.now - this.throwQueued < 180 || tapped;
    const wants = this.keys.space.isDown || this.mouseDown || Boolean(touch?.throwing) || queued;
    return { tapped, queued, wants };
  }

  protected computeAim(p: Fighter, lead = true): Aim<Fighter> {
    const touchAim = this.hud?.touch.aim;
    if (touchAim !== null && touchAim !== undefined) return manualAim(this.world, this.fighters, p, touchAim);
    const picked = this.picked;
    if (picked && !picked.alive) this.picked = null;
    else if (picked) {
      const aim = pickedAim(p, picked, lead);
      if (aim) return aim;
    }
    if (this.aimMode === "mouse") return pointerAim(this.world, this.fighters, p, this.aim.x, this.aim.y, lead);
    const { mx, my } = this.aimInput();
    return assistAim(this.fighters, p, mx, my, this.lock, lead);
  }

  protected aimAngle(p: Fighter, lead = true) {
    return this.computeAim(p, lead).angle;
  }

  protected drawGuide(t: number) {
    this.aimGuide.clear();
    const p = this.player;
    if (!p || !p.alive || this.mode !== "play") {
      this.aimNow = null;
      return;
    }
    const aim = this.computeAim(p, !this.holdingThrow());
    this.aimNow = aim;
    this.lock = aim.target;
    this.aimGuide.draw(t, p, aim, { picked: this.picked, pickedAt: this.pickedAt, reticle: this.aimMode === "mouse" || Boolean(this.hud?.aiming) });
  }

  protected clockOf(f: Fighter, t: number) {
    void f;
    return t;
  }

  protected presentFrame(t: number) {
    for (const f of this.fighters) f.sync(this.clockOf(f, t));
    this.drawGuide(t);
    this.presenter.followYou();
    this.afterYou();
    this.presenter.followAlerts(t);
    if (this.player && this.hud) {
      const at = this.cam.toScreen(this.player.x, this.player.y - 100);
      this.hud.avoid(at.x, at.y);
      const p = this.player;
      const pt = this.clockOf(p, t);
      this.hud.setCooldown(p.canThrow(pt) ? 1 : Phaser.Math.Clamp(1 - (p.readyAt - pt) / p.stats.cooldown, 0, 0.99), p.special);
    }
    if (this.walkCtl?.shown && (this.mode !== "play" || !this.player?.alive)) this.walkCtl.stop();
    if (this.winner) this.liftWinner(this.winner);
    this.cam.trackOffscreen(t);
    this.presenter.tail(t);
  }

  protected liftWinner(w: Fighter) {
    let floor = -Infinity;
    for (const f of this.fighters) {
      if (f.alive || f === w || Math.abs(f.x - w.x) > 120 || f.y <= w.y || f.y - w.y > 150) continue;
      floor = Math.max(floor, f.y + 3);
    }
    w.depthFloor = floor;
  }
}
