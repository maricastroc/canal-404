import * as Phaser from "phaser";
import { FLOOR_Y } from "../config";
import { InspectorFall } from "./bossFall";
import { pick, type HeroView, type HitResult, type StageApi, type Summon } from "./enemies";
import { CSS } from "@/games/kit/colors";

type BossState = "wait" | "intro" | "guard" | "call" | "puff" | "blow" | "tired" | "stomp" | "charge" | "skid" | "dizzy" | "raise" | "slam" | "stuck" | "order-up" | "order" | "go" | "beaten";
type Move = "wave" | "charge" | "slam" | "combo" | "order";

const SCALE = 0.82;
const WHISTLE = { x: 52, y: 225 };
const TOUCHY = new Set<BossState>(["guard", "call", "puff", "blow", "stomp", "raise", "skid", "order-up", "order"]);
const OPEN = new Set<BossState>(["tired", "dizzy", "stuck", "go"]);
const CAP = { base: 2, big: 3, close: 240 };
const BRAKE = { near: 130, stop: 250, skid: 300, raise: 560 };
const FINAL_HP = 4;
const TELE_EXTRA_MS = 250;
const GRACE_MS = 700;
const ORDER = { raise: 620, hold: 1100, go: 1500, bust: 320, still: 45, slack: 130 };
const PLATE = { x: 34, y: 70, scale: 1.3 };
const CONTACT = { half: 52, top: 90 };
const CHARGE = { h: 95, back: 30, front: 120 };
const DIVE = { crouch: 200, air: 170, lift: 46, land: 240, lead: 98 };
const STAGGER_MS = 2000;
const SHADOW_W = 260;
const SLIDE_SHADOW = { w: 340, back: 30 };
const COMBO_PUFF_MS = 420;
const CALL = { inhale: 300, say: 420, hold: 1000, ms: 1700, first: 650, second: 900, from: 40, near: 330, step: 10, apart: 180, clear: 240, keep: 300, head: 30, word: 170 };
const VOICE = 0.78;
const BREATH = { ms: 2400, angry: 1500, amp: 0.016 };
const PANT = { ms: 300, amp: 0.035 };
const SWEAT = { every: 420, drops: 3, head: 78, side: 46, fall: 46, ms: 520, scale: 1.5 };
const STEAM = { every: 1200, ears: 64, head: 132, rise: 70, ms: 700, from: 0.55, to: 1.3, gap: 140 };
const STEAMY = new Set<BossState>(["guard", "puff", "blow", "tired", "raise", "slam", "stuck", "call", "order-up", "order", "go"]);

function makeSweat(scene: Phaser.Scene) {
  if (scene.textures.exists("boss-sweat")) return;
  const g = scene.make.graphics({}, false);
  g.fillStyle(0x1d1830, 1);
  g.fillCircle(11, 21, 10);
  g.fillTriangle(2, 19, 20, 19, 11, 0);
  g.fillStyle(0x9fdcff, 1);
  g.fillCircle(11, 21, 7);
  g.fillTriangle(5, 19, 17, 19, 11, 5);
  g.fillStyle(0xffffff, 0.8);
  g.fillCircle(8, 20, 2.4);
  g.generateTexture("boss-sweat", 22, 32);
  g.destroy();
}
const INTRO = { stomp: 420, inhale: 460, blast: 820, guard: 380, shortStomp: 260, shortBlast: 520, shortGuard: 250 };

export class Inspector {
  readonly rect: Phaser.GameObjects.Rectangle;
  readonly body: Phaser.Physics.Arcade.Body;
  readonly sprite: Phaser.GameObjects.Image;
  readonly maxHp = 12;
  hp = 12;
  facing = -1;
  state: BossState = "wait";
  private until = 0;
  private lastHit = -1;
  private moves: Move[] = [];
  private lastMove: Move | null = null;
  private shock: Phaser.GameObjects.Image;
  private shadow: Phaser.GameObjects.Image;
  private secondWaveAt = 0;
  private t = 0;
  private introStep = 0;
  private introShort = false;
  private recoil = 0;
  private hop = 0;
  private lead = 0;
  private crouched = false;
  private diveUntil = 0;
  private wasAngry = false;
  private comboing = false;
  private comboWave = false;
  private heroX = 0;
  private fall: InspectorFall | null = null;
  private windowHits = 0;
  private windowCap = CAP.base;
  private final = false;
  private moved = 0;
  private wasGrounded = true;
  private plate: Phaser.GameObjects.Image;
  private graceUntil = 0;
  private calling = false;
  private callBlowAt = 0;
  private callSayAt = 0;
  private summons: (Summon & { at: number })[] = [];
  private breathing = false;
  private nextSteam = 0;

  constructor(
    private api: StageApi,
    x: number,
    private left: number,
    private right: number,
  ) {
    const scene = api.scene;
    this.rect = scene.add.rectangle(x, FLOOR_Y - 160, 170, 320, 0xffffff, 0);
    scene.physics.add.existing(this.rect);
    this.body = this.rect.body as Phaser.Physics.Arcade.Body;
    this.body.setMaxVelocity(1000, 1500);
    this.sprite = scene.add.image(x, FLOOR_Y, "boss-idle").setOrigin(0.5, 1).setScale(SCALE).setDepth(16);
    this.shock = scene.add.image(x, FLOOR_Y, "shock").setOrigin(0.5, 1).setDepth(17).setVisible(false);
    this.shadow = scene.add.image(x, FLOOR_Y + 3, "blob").setDepth(14).setDisplaySize(SHADOW_W, 40);
    this.plate = scene.add.image(x, FLOOR_Y, "order-pare").setDepth(16.5).setScale(PLATE.scale).setVisible(false);
    makeSweat(scene);
  }

  get marks() {
    return [this.maxHp / 2, FINAL_HP];
  }

  taunt() {
    if (this.state === "beaten") return;
    this.state = "wait";
    this.body.setVelocityX(0);
    this.sprite.setAngle(0);
    this.tex("blow");
    this.api.sfx("bigWhistle", 0.9);
    this.api.word(this.api.words.bossWhistle, this.x, this.body.top - 50, CSS.paper, 48);
  }

  get x() {
    return this.body.center.x;
  }

  get angry() {
    return this.hp <= this.maxHp / 2;
  }

  get fighting() {
    return this.state !== "wait" && this.state !== "intro" && this.state !== "beaten";
  }

  get vulnerable() {
    return OPEN.has(this.state) && this.windowHits < this.windowCap;
  }

  get ordering() {
    return this.state === "order-up" || this.state === "order";
  }

  private open(cap = CAP.base) {
    this.windowHits = 0;
    this.windowCap = cap;
  }

  private tex(name: string) {
    const key = `boss-${name}`;
    if (this.sprite.texture.key !== key) this.sprite.setTexture(key);
  }

  private tele(ms: number) {
    return (this.angry ? ms * 0.86 : ms) + TELE_EXTRA_MS;
  }

  intro(t: number, short = false) {
    this.state = "intro";
    this.introStep = 0;
    this.introShort = short;
    this.until = t + (short ? INTRO.shortStomp : INTRO.stomp);
    this.facing = -1;
    this.tex("stomp");
    this.api.sfx("stomp", 1);
    this.api.dust(this.x, FLOOR_Y, 0);
    this.api.room("intro");
    if (!this.api.reduced) this.api.scene.cameras.main.shake(160, 0.006);
  }

  private inhale() {
    this.tex("puff");
    this.api.sfx("puff", 0.9);
    if (this.api.reduced) return;
    this.api.scene.tweens.add({ targets: this.sprite, scaleX: SCALE * 1.1, scaleY: SCALE * 1.05, duration: INTRO.inhale - 60, ease: "Quad.easeIn" });
  }

  private blast() {
    const scene = this.api.scene;
    this.tex("blow");
    this.api.sfx("bigWhistle", 1);
    this.api.word(this.api.words.silence, this.x - 40, this.body.top - 70, CSS.bubblegum, this.introShort ? 52 : 72);
    this.api.room("silence", -1);
    if (this.api.reduced) {
      this.sprite.setScale(SCALE);
      return;
    }
    scene.tweens.killTweensOf(this.sprite);
    this.sprite.setScale(SCALE * 0.94, SCALE * 1.04);
    scene.tweens.add({ targets: this.sprite, scaleX: SCALE, scaleY: SCALE, duration: 260, ease: "Back.easeOut" });
    scene.cameras.main.shake(this.introShort ? 160 : 260, this.introShort ? 0.005 : 0.009);
    const x = this.x + this.facing * WHISTLE.x;
    const y = FLOOR_Y - WHISTLE.y;
    for (let i = 0; i < (this.introShort ? 1 : 2); i += 1) {
      const ring = scene.add.image(x, y, "shock-ring").setDepth(17.5).setScale(0.15).setAlpha(0.95);
      scene.tweens.add({ targets: ring, scale: 3.4, alpha: 0, delay: i * 140, duration: 560, ease: "Quad.easeOut", onComplete: () => ring.destroy() });
    }
  }

  private stateTex() {
    if (this.state === "dizzy") return "dizzy";
    if (this.state === "stuck" || this.state === "slam") return "slam";
    if (this.state === "tired" || this.state === "go") return "hurt";
    if (this.state === "order-up" || this.state === "order") return "raise";
    return "idle";
  }

  private nextMove(): Move {
    if (!this.moves.length) {
      this.moves = Phaser.Utils.Array.Shuffle((this.final ? ["wave", "charge", "slam", "combo", "order"] : this.angry ? ["wave", "charge", "slam", "combo"] : ["wave", "charge", "slam"]) as Move[]);
      if (this.moves[0] === this.lastMove) this.moves.push(this.moves.shift() as Move);
    }
    const m = this.moves.shift() as Move;
    this.lastMove = m;
    return m;
  }

  private guard(t: number, ms: number) {
    if (OPEN.has(this.state)) this.graceUntil = t + GRACE_MS;
    this.state = "guard";
    this.until = t + ms;
    this.tex("idle");
    this.sprite.setAngle(0);
  }

  update(t: number, dt: number, h: HeroView) {
    this.t = t;
    this.heroX = h.x;
    if (this.state !== "charge" && this.diveUntil) this.diveUntil = 0;
    if (this.state !== "charge" && this.lead) this.settleLead();
    if (this.state !== "stomp") this.crouched = false;
    const b = this.body;
    if (this.state === "wait" || this.state === "beaten") {
      b.setVelocityX(0);
      return;
    }
    this.sendIn(t);
    if (this.angry && STEAMY.has(this.state) && t >= this.nextSteam) {
      this.nextSteam = t + STEAM.every;
      this.steam();
    }
    switch (this.state) {
      case "call":
        b.setVelocityX(0);
        if (this.callBlowAt && t >= this.callBlowAt) {
          this.callBlowAt = 0;
          this.callBlow();
        }
        if (this.callSayAt && t >= this.callSayAt) {
          this.callSayAt = 0;
          this.api.say(pick(this.api.barks.inspectorCall), () => (this.state === "beaten" ? null : { x: this.x, y: this.sprite.y - this.sprite.displayHeight + CALL.head }), true, CALL.hold);
        }
        if (t >= this.until) this.guard(t, this.angry ? 450 : 750);
        return;
      case "intro":
        b.setVelocityX(0);
        if (t < this.until) return;
        if (this.introStep === 0 && !this.introShort) {
          this.introStep = 1;
          this.until = t + INTRO.inhale;
          this.inhale();
          return;
        }
        if (this.introStep < 2) {
          this.introStep = 2;
          this.until = t + (this.introShort ? INTRO.shortBlast : INTRO.blast);
          this.blast();
          return;
        }
        this.guard(t, this.introShort ? INTRO.shortGuard : INTRO.guard);
        return;
      case "guard": {
        b.setVelocityX(0);
        this.facing = h.x >= this.x ? 1 : -1;
        if (t < this.until) return;
        if (this.calling) {
          this.startCall(t);
          return;
        }
        const m = this.nextMove();
        if (m === "wave") {
          this.state = "puff";
          this.until = t + this.tele(820);
          this.tex("puff");
          this.api.sfx("puff", 0.9);
          this.api.warn(this.x, b.top - 60, this.tele(820));
        } else if (m === "order") {
          this.startOrder(t);
        } else if (m === "charge" || m === "combo") {
          this.comboing = m === "combo";
          this.state = "stomp";
          this.until = t + this.tele(780);
          this.tex("stomp");
          this.api.sfx("stomp", 0.9);
          this.api.dust(this.x, FLOOR_Y, 0);
          this.api.warn(this.x, b.top - 60, this.tele(780));
          this.api.room("stomp");
          if (!this.api.reduced) this.api.scene.cameras.main.shake(180, 0.006);
        } else {
          this.state = "raise";
          this.until = t + this.tele(820);
          this.tex("raise");
          this.api.sfx("shout", 0.9, VOICE);
          this.api.warn(this.x, b.top - 90, this.tele(820));
        }
        return;
      }
      case "puff":
        if (t < this.until) return;
        this.state = "blow";
        this.until = t + 700;
        this.tex("blow");
        this.api.sfx("bigWhistle", 1);
        this.api.spawnWave(this.x + this.facing * 120, FLOOR_Y, this.facing, true);
        this.api.room("whistle", this.facing);
        this.secondWaveAt = this.angry && !this.comboWave ? t + 1000 : 0;
        this.comboWave = false;
        return;
      case "blow":
        if (this.secondWaveAt && t >= this.secondWaveAt) {
          this.secondWaveAt = 0;
          this.api.sfx("whistle", 0.9);
          this.api.spawnWave(this.x + this.facing * 120, FLOOR_Y, this.facing, true);
          this.until = t + 500;
        }
        if (t < this.until) return;
        this.state = "tired";
        this.until = t + 1500;
        this.open();
        this.tex("hurt");
        this.api.word(this.api.words.phew, this.x, b.top - 40, CSS.paper, 40);
        this.sweat();
        return;
      case "stomp":
        if (!this.crouched && t >= this.until - DIVE.crouch) this.crouch();
        if (t < this.until) return;
        this.state = "charge";
        this.dive(t);
        return;
      case "charge": {
        if (this.diveUntil && t >= this.diveUntil) this.land();
        if (this.cornered(h)) {
          this.skid(t);
          return;
        }
        b.setVelocityX(this.facing * (this.angry ? 840 : 780));
        if (Math.random() < 0.3) this.api.dust(this.x - this.facing * 60, FLOOR_Y, -this.facing);
        const hitWall = (this.facing < 0 && this.x <= this.left + 180) || (this.facing > 0 && this.x >= this.right - 180);
        if (hitWall && this.comboing) {
          this.comboing = false;
          this.comboWave = true;
          b.setVelocityX(0);
          this.sprite.setAngle(0);
          this.facing = -this.facing;
          this.state = "puff";
          this.until = t + COMBO_PUFF_MS;
          this.tex("puff");
          this.api.sfx("crash", 0.8);
          this.api.sfx("puff", 0.9);
          this.api.word(this.api.words.bonk, this.x - this.facing * 60, b.top - 20, CSS.sun, 44);
          this.api.warn(this.x, b.top - 60, COMBO_PUFF_MS);
          this.api.room("crash", -this.facing);
          if (!this.api.reduced) this.api.scene.cameras.main.shake(200, 0.008);
          return;
        }
        if (hitWall) {
          b.setVelocityX(0);
          this.sprite.setAngle(0);
          this.state = "dizzy";
          this.until = t + 1900;
          this.open(CAP.big);
          this.tex("dizzy");
          this.api.sfx("crash", 1);
          this.api.burst(this.x + this.facing * 80, b.top + 60, 8, "spark");
          this.api.word(this.api.words.bonk, this.x + this.facing * 60, b.top - 20, CSS.sun, 56);
          this.api.room("crash", this.facing);
          if (!this.api.reduced) this.api.scene.cameras.main.shake(260, 0.012);
        }
        return;
      }
      case "skid":
        b.setVelocityX(b.velocity.x * 0.8);
        if (Math.random() < 0.4) this.api.dust(this.x + this.facing * 60, FLOOR_Y, -this.facing);
        if (t < this.until) return;
        b.setVelocityX(0);
        this.sprite.setAngle(0);
        this.facing = h.x >= this.x ? 1 : -1;
        this.state = "raise";
        this.until = t + this.tele(BRAKE.raise);
        this.tex("raise");
        this.api.sfx("shout", 0.9, VOICE);
        this.api.warn(this.x, b.top - 90, this.tele(BRAKE.raise));
        return;
      case "order-up":
        b.setVelocityX(0);
        this.wasGrounded = h.grounded;
        if (t < this.until) return;
        this.state = "order";
        this.until = t + ORDER.hold;
        this.moved = 0;
        if (!this.api.reduced) this.api.scene.tweens.add({ targets: this.plate, scale: PLATE.scale * 1.08, duration: 180, yoyo: true, repeat: Math.floor(ORDER.hold / 360) - 1, ease: "Sine.easeInOut" });
        return;
      case "order": {
        b.setVelocityX(0);
        const leapt = this.wasGrounded && !h.grounded;
        this.wasGrounded = h.grounded;
        if (h.grounded && Math.abs(h.vx) > ORDER.still) this.moved += dt * 1000;
        if (leapt || this.moved > ORDER.slack) {
          this.bust(t, h);
          return;
        }
        if (t < this.until) return;
        this.state = "go";
        this.until = t + ORDER.go;
        this.open();
        this.tex("hurt");
        this.api.sfx("go", 0.9);
        this.api.word(this.api.words.go, this.x, b.top - 120, "#63d6a0", 56);
        this.showPlate("order-siga");
        return;
      }
      case "go":
        b.setVelocityX(0);
        if (t >= this.until) {
          this.hidePlate();
          this.guard(t, this.angry ? 450 : 750);
        }
        return;
      case "raise":
        if (t < this.until) {
          this.facing = h.x >= this.x ? 1 : -1;
          const gap = Math.abs(h.x - this.x);
          b.setVelocityX(gap > 260 ? this.facing * 160 : 0);
          return;
        }
        b.setVelocityX(0);
        this.state = "slam";
        this.until = t + 260;
        this.tex("slam");
        this.api.sfx("slam", 1);
        this.api.sfx("stomp", 0.7);
        this.shock.setPosition(this.x + this.facing * 200, FLOOR_Y + 6).setFlipX(this.facing < 0).setVisible(true).setScale(0.4, 0.4);
        this.api.scene.tweens.add({ targets: this.shock, scaleX: 1.1, scaleY: 1, duration: 120, ease: "Back.easeOut" });
        this.api.room("slam");
        if (!this.api.reduced) this.api.scene.cameras.main.shake(200, 0.01);
        return;
      case "slam":
        if (t < this.until) return;
        this.shock.setVisible(false);
        this.state = "stuck";
        this.until = t + 1500;
        this.open();
        this.api.word(this.api.words.stuck, this.x + this.facing * 200, FLOOR_Y - 160, CSS.paper, 38);
        return;
      case "tired":
      case "dizzy":
      case "stuck":
        b.setVelocityX(0);
        if (t >= this.until) this.guard(t, this.angry ? 450 : 750);
        return;
    }
  }

  private startOrder(t: number) {
    this.state = "order-up";
    this.until = t + this.tele(ORDER.raise);
    this.tex("raise");
    this.api.sfx("whistle", 0.9);
    this.api.word(this.api.words.stop, this.x, this.body.top - 120, CSS.tomato, 60);
    this.api.ordered(this);
    this.showPlate("order-pare");
  }

  private bust(t: number, h: HeroView) {
    this.hidePlate();
    this.facing = h.x >= this.x ? 1 : -1;
    this.comboing = false;
    this.state = "stomp";
    this.until = t + ORDER.bust;
    this.tex("stomp");
    this.api.sfx("bigWhistle", 0.8);
    this.api.word(this.api.words.busted, this.x, this.body.top - 110, CSS.tomato, 56);
    this.api.warn(this.x, this.body.top - 60, ORDER.bust);
  }

  private crouch() {
    this.crouched = true;
    if (this.api.reduced) return;
    this.api.scene.tweens.add({ targets: this.sprite, scaleX: SCALE * 1.06, scaleY: SCALE * 0.9, duration: DIVE.crouch, ease: "Quad.easeOut" });
  }

  private dive(t: number) {
    const scene = this.api.scene;
    scene.tweens.killTweensOf(this.sprite);
    this.sprite.setScale(SCALE).setAngle(0);
    this.tex("dive");
    this.diveUntil = t + DIVE.air;
    this.api.sfx("charge", 0.9);
    this.api.dust(this.x - this.facing * 40, FLOOR_Y, -this.facing);
    if (this.api.reduced) return;
    scene.tweens.killTweensOf(this);
    this.recoil = 0;
    this.hop = 0;
    this.lead = DIVE.lead;
    scene.tweens.add({ targets: this, hop: DIVE.lift, duration: DIVE.air / 2, yoyo: true, ease: "Quad.easeOut" });
    scene.tweens.add({ targets: this, lead: 0, duration: DIVE.air });
  }

  private settleLead() {
    this.api.scene.tweens.killTweensOf(this);
    this.lead = 0;
    this.hop = 0;
  }

  private land() {
    this.diveUntil = 0;
    this.hop = 0;
    this.lead = 0;
    this.tex("charge");
    this.api.sfx("stomp", 0.6);
    this.api.dust(this.x, FLOOR_Y, -1);
    this.api.dust(this.x + this.facing * 60, FLOOR_Y, 1);
    if (this.api.reduced) return;
    const scene = this.api.scene;
    this.sprite.setScale(SCALE * 1.12, SCALE * 0.84);
    scene.tweens.add({ targets: this.sprite, scaleX: SCALE, scaleY: SCALE, duration: DIVE.land, ease: "Back.easeOut" });
    scene.cameras.main.shake(120, 0.004);
  }

  private cornered(h: HeroView) {
    const wall = this.facing < 0 ? h.x - this.left : this.right - h.x;
    return h.grounded && wall < BRAKE.near && Math.abs(h.x - this.x) < BRAKE.stop && (h.x - this.x) * this.facing > 0;
  }

  private skid(t: number) {
    this.comboing = false;
    this.state = "skid";
    this.until = t + BRAKE.skid;
    this.tex("stomp");
    this.sprite.setAngle(-this.facing * 6);
    this.api.sfx("crash", 0.5);
    this.api.word(this.api.words.brake, this.x - this.facing * 40, this.body.top - 30, CSS.paper, 44);
  }

  private showPlate(key: string) {
    const scene = this.api.scene;
    scene.tweens.killTweensOf(this.plate);
    this.plate.setTexture(key).setVisible(true).setAlpha(1).setAngle(0).setScale(PLATE.scale);
    if (this.api.reduced) return;
    this.plate.setScale(PLATE.scale * 0.4);
    scene.tweens.add({ targets: this.plate, scale: PLATE.scale, duration: 220, ease: "Back.easeOut" });
  }

  private hidePlate() {
    if (!this.plate.visible) return;
    this.api.scene.tweens.killTweensOf(this.plate);
    if (this.api.reduced) {
      this.plate.setVisible(false);
      return;
    }
    this.api.scene.tweens.add({ targets: this.plate, alpha: 0, y: this.plate.y + 30, duration: 160, onComplete: () => this.plate.setVisible(false).setAlpha(1) });
  }

  hitBy(attackId: number, fromX: number, t: number): HitResult {
    if (this.state === "beaten" || this.state === "wait" || this.state === "intro" || attackId === this.lastHit) return null;
    this.lastHit = attackId;
    if (!this.vulnerable) {
      this.api.sfx("block", 0.9);
      this.api.clang(this.x + Math.sign(fromX - this.x) * 70, this.body.top + 120);
      this.api.word(this.api.words.block, this.x + Math.sign(fromX - this.x) * 80, this.body.top + 40, "#cfe4ff", 40);
      return "block";
    }
    this.hp -= 1;
    const dir = Math.sign(this.x - fromX) || 1;
    this.sprite.setTintFill(0xffffff);
    this.api.scene.time.delayedCall(70, () => this.sprite.clearTint());
    this.tex("hurt");
    this.api.scene.time.delayedCall(170, () => {
      if (this.state !== "beaten") this.tex(this.stateTex());
    });
    if (!this.api.reduced) {
      const scene = this.api.scene;
      scene.tweens.killTweensOf(this);
      this.recoil = dir * 34;
      scene.tweens.add({ targets: this, recoil: 0, duration: 260, ease: "Back.easeOut" });
      if (this.state !== "charge") {
        this.sprite.setAngle(dir * 6);
        scene.tweens.add({ targets: this.sprite, angle: 0, duration: 320, ease: "Back.easeOut" });
      }
    }
    this.api.room("hit");
    this.windowHits += 1;
    if (this.hp > 0 && this.windowHits >= this.windowCap) {
      this.until = Math.min(this.until, t + CAP.close);
      this.api.word(this.api.words.enough, this.x, this.body.top - 90, CSS.paper, 40);
      this.api.sfx("enough", 0.8);
    }
    if (this.hp <= FINAL_HP && !this.final && this.hp > 0) {
      this.final = true;
      this.moves = ["order"];
      this.api.word(this.api.words.lastWarning, this.x, this.body.top - 140, CSS.tomato, 50);
      this.api.phase(3);
    }
    if (this.angry && !this.wasAngry) {
      this.wasAngry = true;
      this.api.room("angry");
      this.api.word(this.api.words.grrr, this.x, this.body.top - 40, CSS.tomato, 46);
      this.calling = true;
    }
    if (this.hp <= 0) {
      this.state = "beaten";
      this.api.room("defeat");
      this.body.setVelocityX(0);
      this.shock.setVisible(false);
      this.hidePlate();
      this.fallDown(t);
      return "kill";
    }
    if (this.state === "stuck" || this.state === "tired") this.until = Math.min(this.until, t + 900);
    return "hit";
  }

  stagger(attackId: number, fromX: number, t: number): HitResult {
    if (this.state === "beaten" || this.state === "wait" || this.state === "intro") return null;
    this.body.setVelocityX(0);
    this.callBlowAt = 0;
    this.callSayAt = 0;
    this.api.scene.tweens.killTweensOf(this.sprite);
    this.sprite.setScale(SCALE).setAngle(0);
    this.shock.setVisible(false);
    this.comboing = false;
    this.secondWaveAt = 0;
    this.hidePlate();
    this.state = "dizzy";
    this.until = t + STAGGER_MS;
    this.open(CAP.big);
    this.tex("dizzy");
    this.api.sfx("crash", 0.9);
    this.api.word(this.api.words.returned, this.x, this.body.top - 60, CSS.screen, 50);
    this.api.room("crash", Math.sign(this.x - fromX) || 1);
    const res = this.hitBy(attackId, fromX, t);
    if (res === "hit") this.until = t + STAGGER_MS;
    return res;
  }

  private startCall(t: number) {
    this.calling = false;
    const side = this.heroX - this.left > this.right - this.heroX ? -1 : 1;
    const edge = side < 0 ? this.left : this.right;
    const [near, far] = this.callSpots(Math.abs(this.heroX - edge), Math.abs(this.x - edge));
    this.state = "call";
    this.until = t + CALL.ms;
    this.callBlowAt = t + CALL.inhale;
    this.callSayAt = t + CALL.say;
    this.facing = side;
    this.tex("puff");
    this.api.sfx("puff", 0.8);
    this.summons = [
      { at: t + CALL.first, from: edge - side * CALL.from, to: edge - side * near, style: "rush", reply: true },
      { at: t + CALL.second, from: edge - side * CALL.from, to: edge - side * far, style: "patrol", reply: false },
    ];
    if (this.api.reduced) return;
    this.api.scene.tweens.add({ targets: this.sprite, scaleX: SCALE * 1.06, scaleY: SCALE * 1.03, duration: CALL.inhale - 40, ease: "Quad.easeIn" });
  }

  private callSpots(heroGap: number, bossGap: number) {
    const spots: number[] = [];
    for (let d = CALL.near; spots.length < 2 && d <= heroGap - CALL.keep; d += CALL.step) {
      if (Math.abs(d - bossGap) < CALL.clear || (spots.length && d - spots[0] < CALL.apart)) continue;
      spots.push(d);
    }
    if (!spots.length) spots.push(CALL.near);
    if (spots.length < 2) spots.push(spots[0] + CALL.apart);
    return spots;
  }

  private callBlow() {
    this.tex("blow");
    this.api.sfx("bigWhistle", 0.9);
    this.api.word(this.api.words.bossWhistle, this.x + this.facing * CALL.word, FLOOR_Y - WHISTLE.y - 40, CSS.paper, 48);
    this.api.room("whistle", this.facing);
    if (this.api.reduced) {
      this.sprite.setScale(SCALE);
      return;
    }
    const scene = this.api.scene;
    scene.tweens.killTweensOf(this.sprite);
    this.sprite.setScale(SCALE * 0.96, SCALE * 1.03);
    scene.tweens.add({ targets: this.sprite, scaleX: SCALE, scaleY: SCALE, duration: 220, ease: "Back.easeOut" });
    const ring = scene.add.image(this.x + this.facing * WHISTLE.x, FLOOR_Y - WHISTLE.y, "shock-ring").setDepth(17.5).setScale(0.15).setAlpha(0.95);
    scene.tweens.add({ targets: ring, scale: 2.6, alpha: 0, duration: 520, ease: "Quad.easeOut", onComplete: () => ring.destroy() });
  }

  private sendIn(t: number) {
    while (this.summons.length && t >= this.summons[0].at) this.api.summon(this.summons.shift()!);
  }

  contactBox(): Phaser.Geom.Rectangle | null {
    if (!TOUCHY.has(this.state) || this.t < this.graceUntil) return null;
    const b = this.body;
    return new Phaser.Geom.Rectangle(b.center.x - CONTACT.half, b.top + CONTACT.top, CONTACT.half * 2, b.height - CONTACT.top);
  }

  attackBox(): Phaser.Geom.Rectangle | null {
    if (this.state === "charge") return new Phaser.Geom.Rectangle(this.x - (this.facing > 0 ? CHARGE.back : CHARGE.front), FLOOR_Y - CHARGE.h, CHARGE.back + CHARGE.front, CHARGE.h);
    if (this.state === "slam") {
      const x0 = this.facing > 0 ? this.x + 40 : this.x - 320;
      return new Phaser.Geom.Rectangle(x0, FLOOR_Y - 120, 280, 120);
    }
    return null;
  }

  private fallDown(t: number) {
    const scene = this.api.scene;
    scene.tweens.killTweensOf(this);
    scene.tweens.killTweensOf(this.sprite);
    this.recoil = 0;
    this.hop = 0;
    this.lead = 0;
    this.facing = this.heroX >= this.x ? 1 : -1;
    this.sprite.setVisible(false);
    this.fall = new InspectorFall(
      { scene, reduced: this.api.reduced, sfx: this.api.sfx, dust: this.api.dust, word: this.api.word, shush: this.api.words.shush },
      { x: this.body.center.x, y: this.body.bottom + 2, t, facing: this.facing, scale: SCALE, depth: this.sprite.depth, shadow: this.shadow, room: { left: this.left, right: this.right }, ahead: Math.abs(this.heroX - this.x) - 160 },
    );
  }

  get centerX() {
    if (!this.fall) return this.x;
    const s = this.fall.rest;
    return (s.left + s.right) / 2;
  }

  private breathe() {
    if (this.api.reduced || this.api.scene.tweens.isTweening(this.sprite)) return;
    const tired = this.state === "tired";
    if (this.state !== "guard" && !tired) {
      if (this.breathing) this.sprite.setScale(SCALE);
      this.breathing = false;
      return;
    }
    this.breathing = true;
    const ms = tired ? PANT.ms : this.angry ? BREATH.angry : BREATH.ms;
    const amp = tired ? PANT.amp : BREATH.amp;
    const k = 0.5 - 0.5 * Math.cos((this.t / ms) * Math.PI * 2);
    this.sprite.setScale(SCALE * (1 - amp * 0.3 * k), SCALE * (1 + amp * k));
  }

  private headAt() {
    return { x: this.sprite.x + this.facing * 8, y: this.sprite.y - this.sprite.displayHeight };
  }

  private sweat() {
    if (this.api.reduced) return;
    const scene = this.api.scene;
    for (let i = 0; i < SWEAT.drops; i += 1) {
      scene.time.delayedCall(i * SWEAT.every, () => {
        if (this.state !== "tired") return;
        const head = this.headAt();
        const side = i % 2 ? 1 : -1;
        const drop = scene.add.image(head.x + side * SWEAT.side, head.y + SWEAT.head, "boss-sweat").setDepth(17.6).setScale(0.2).setAngle(side * 12);
        scene.tweens.add({ targets: drop, scale: SWEAT.scale, duration: 120, ease: "Back.easeOut" });
        scene.tweens.add({ targets: drop, x: drop.x + side * 14, y: drop.y + SWEAT.fall, alpha: 0, delay: 140, duration: SWEAT.ms, ease: "Quad.easeIn", onComplete: () => drop.destroy() });
      });
    }
  }

  private steam() {
    if (this.api.reduced) return;
    const scene = this.api.scene;
    for (let i = 0; i < 2; i += 1) {
      scene.time.delayedCall(i * STEAM.gap, () => {
        if (this.state === "beaten") return;
        const head = this.headAt();
        for (const side of [-1, 1]) {
          const puff = scene.add.image(head.x + side * STEAM.ears, head.y + STEAM.head, "dust").setDepth(17.6).setScale(STEAM.from).setTint(0xffffff);
          scene.tweens.add({ targets: puff, x: puff.x + side * 26, y: puff.y - STEAM.rise, scale: STEAM.to, alpha: 0, duration: STEAM.ms, ease: "Quad.easeOut", onComplete: () => puff.destroy() });
        }
      });
    }
  }

  get restSpan() {
    return this.fall?.rest ?? { left: this.x - 120, right: this.x + 120 };
  }

  sync(t: number) {
    if (this.fall) {
      this.fall.update(t);
      return;
    }
    const b = this.body;
    this.sprite.setPosition(b.center.x + this.recoil + this.lead * this.facing, b.bottom + 2 - this.hop).setFlipX(this.facing < 0);
    if (this.plate.visible) this.plate.setPosition(this.sprite.x + this.facing * PLATE.x, b.top - PLATE.y);
    this.breathe();
    const sliding = this.state === "charge" && !this.diveUntil;
    this.shadow.setPosition(b.center.x + (this.lead - (sliding ? SLIDE_SHADOW.back : 0)) * this.facing, FLOOR_Y + 3).setDisplaySize(sliding ? SLIDE_SHADOW.w : SHADOW_W, 40);
  }
}
