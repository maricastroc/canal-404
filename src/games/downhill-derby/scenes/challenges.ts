import * as Phaser from "phaser";
import { CSS, HEX } from "@/games/kit/colors";
import type { RaceCopy } from "../copy";
import { featDone } from "../goals";
import type { FeatId } from "../save";
import type { Course } from "../sim/course";
import { AWNING } from "../sim/feira";
import type { DownhillSim, Landing, SimEvent } from "../sim/sim";
import { STEP_HZ } from "../sim/sim";
import type { CoachBeat } from "./coach";
import { chalkMark, plantSign, type Builder, type SignView } from "./terrain";

export type CueHud = { shout: (text: string, color: string) => void; tag: (key: string, text: string, color: string) => void };

const LOUD_RACES = 3;
const LEAD = 0.9;
const PIGEON_JUMP = 220;
const PIGEON_LATE = 200;
const PIGEON_NOW = 0.08;
const PIGEON_CHARGE = 0.25;
const CHALK_NOSE = 30;
const PIGEON_SIGN = 2000;
const RAMP_LEAD = 1.4;
const RAMP_JUMP = 0.15;
const RAMP_NOW = 0.06;
const AWNING_RING = 45;
const FLIP_DEG = 320;
const FLIP_COMMITTED = 25;
const FLIP_SLACK = 0.02;
const FLIP_EARLY = 0.6;
const STAND_DONE = 60;
const STANDS_CLEAR = 300;
const CLEAN_CHECK = 400;
const DEG = 180 / Math.PI;

const EVENT_FEAT: Partial<Record<SimEvent["type"], FeatId>> = { secret: "gnome", flock: "pigeons", bounce: "awnings", land: "jetFlip", shortcut: "float" };

export class ChallengeCues {
  private readonly open = new Set<FeatId>();
  private loud = false;
  private stand = 0;
  private slips = 0;
  private cleanTold = false;
  private jet = false;
  private readonly lastObstacle: number;
  private readonly pigeonX: number | null = null;
  private readonly rampX: number | null = null;
  private readonly chalk: Phaser.GameObjects.Components.AlphaSingle[] = [];
  private readonly halo: Phaser.GameObjects.Graphics | null = null;
  readonly sign: SignView | null = null;

  constructor(
    b: Builder,
    layer: Phaser.GameObjects.Layer,
    private readonly track: Course,
    private readonly copy: RaceCopy,
    private readonly hud: CueHud,
  ) {
    this.lastObstacle = Math.max(0, ...track.obstacles.filter((o) => o.surface === 0).map((o) => o.x));
    const set = track.set;
    if (set?.kind === "feira") {
      this.pigeonX = set.flock.x0 - PIGEON_JUMP;
      this.chalk = chalkMark(b, track, copy, { x: this.pigeonX + CHALK_NOSE, kind: "jump", surface: 0 });
      this.sign = plantSign(b, set.flock.x0 - PIGEON_SIGN, copy.challenge.pigeonSign);
    }
    if (set?.kind === "christmas") this.rampX = set.giftRamp.x1;
    const gold = track.obstacles.find((o) => o.kind === "gold");
    if (gold) {
      const s = track.surfaces[gold.surface];
      const i = s.xs.findIndex((x) => x >= gold.x);
      this.halo = b.scene.add.graphics({ x: gold.x, y: s.ys[i] - 36 }).setDepth(7.5);
      for (let k = 0; k < 8; k += 1) {
        const a = (k / 8) * Math.PI * 2;
        this.halo.fillStyle(HEX.paper, 0.75);
        this.halo.fillTriangle(Math.cos(a) * 112, Math.sin(a) * 112, Math.cos(a - 0.16) * 44, Math.sin(a - 0.16) * 44, Math.cos(a + 0.16) * 44, Math.sin(a + 0.16) * 44);
      }
      this.halo.fillStyle(HEX.paper, 0.85);
      this.halo.fillCircle(0, 0, 58);
      layer.add(this.halo);
    }
  }

  begin(open: readonly FeatId[], races: number) {
    this.open.clear();
    for (const feat of open) this.open.add(feat);
    this.loud = races < LOUD_RACES;
    this.stand = 0;
    this.slips = 0;
    this.cleanTold = false;
    this.jet = false;
    const pigeons = this.open.has("pigeons");
    for (const mark of this.chalk) mark.setAlpha(pigeons ? 0.82 : 0);
    if (this.sign) {
      this.sign.hidden = !this.guides("pigeons");
      this.sign.label.setAlpha(this.sign.hidden ? 0 : 1);
      this.sign.board.setAlpha(this.sign.hidden ? 0 : 1);
    }
    this.halo?.setVisible(this.open.has("gnome"));
  }

  guides(feat: FeatId) {
    return this.loud && this.open.has(feat);
  }

  event(e: SimEvent, sim: DownhillSim): FeatId | null {
    if (e.type === "jet") this.jet = true;
    else if (e.type === "land" || e.type === "crash") this.jet = false;
    const feat = EVENT_FEAT[e.type];
    return feat && this.open.has(feat) && featDone(feat, sim.stats) ? feat : null;
  }

  close(feat: FeatId) {
    this.open.delete(feat);
    if (feat === "gnome") this.halo?.setVisible(false);
  }

  bounceText(sim: DownhillSim) {
    const left = this.track.surfaces.filter((s) => s.kind === "awning" && s.x0 > this.track.surfaces[sim.surface].x1).length;
    return this.open.has("awnings") && sim.combo + left >= AWNING.count ? this.copy.challenge.awnings(sim.combo, AWNING.count) : null;
  }

  step(sim: DownhillSim): FeatId | null {
    if (this.open.has("clean") && !this.cleanTold && !sim.finished && sim.x > this.lastObstacle + CLEAN_CHECK) {
      this.cleanTold = true;
      if (featDone("clean", sim.stats)) this.hud.shout(this.copy.challenge.cleanSoFar, CSS.mint);
    }
    const set = this.track.set;
    const zone = this.track.standsZone;
    if (set?.kind !== "arraia" || !zone || !this.open.has("stands") || this.slips > 0) return null;
    const total = set.stands.length;
    if (sim.stats.standsSlips > 0) {
      this.slips = sim.stats.standsSlips;
      this.hud.tag("ok", this.copy.challenge.standsLost(this.stand, total), "#ffb08a");
      return null;
    }
    if (sim.mode === "ground") {
      const passed = set.stands.filter((x) => sim.x > x + STAND_DONE).length;
      if (passed > this.stand) {
        this.stand = passed;
        this.hud.tag("stands", this.copy.challenge.stands(passed, total), CSS.mint);
      }
    }
    return this.stand === total && sim.x > zone.x1 + STANDS_CLEAR ? "stands" : null;
  }

  awningBeat(sim: DownhillSim, land: Landing | null): CoachBeat | null {
    if (!land || !this.guides("awnings") || this.track.surfaces[land.surface].kind !== "awning") return null;
    return { kind: "jump", pressed: false, ring: Math.min(1, land.steps / AWNING_RING), now: land.steps <= sim.params.rhythmPre, dir: 1, tone: HEX.mint };
  }

  pigeonBeat(sim: DownhillSim): CoachBeat | null {
    if (this.pigeonX === null || !this.guides("pigeons") || sim.mode !== "ground" || sim.surface !== 0) return null;
    const d = this.pigeonX - sim.x;
    const t = d / Math.max(200, sim.speed);
    if (t > LEAD || d < -PIGEON_LATE) return null;
    if (!sim.crouch && t > PIGEON_CHARGE) return { kind: "hold", pressed: false, ring: 0, now: false, dir: 1 };
    return { kind: "jump", pressed: false, ring: Phaser.Math.Clamp(t / LEAD, 0, 1), now: t <= PIGEON_NOW, dir: 1 };
  }

  floatBeat(sim: DownhillSim): CoachBeat | null {
    if (this.rampX === null || !this.guides("float") || sim.mode !== "ground" || sim.surface !== 0) return null;
    const d = this.rampX - sim.x;
    const t = d / Math.max(200, sim.speed);
    if (d < 0 || t > RAMP_LEAD) return null;
    if (!sim.crouch && t > RAMP_JUMP) return { kind: "hold", pressed: false, ring: 0, now: false, dir: 1 };
    if (t > LEAD) return null;
    return { kind: "jump", pressed: false, ring: Phaser.Math.Clamp(t / LEAD, 0, 1), now: t <= RAMP_NOW, dir: 1 };
  }

  flipBeat(sim: DownhillSim, land: Landing | null, held: boolean): CoachBeat | null {
    const flip = this.flip(sim, land);
    if (flip) return { kind: "spin", pressed: held, ring: 0, now: false, dir: flip.dir };
    const pipe = this.track.surfaces[sim.surface];
    if (!this.guides("jetFlip") || pipe.kind !== "sewer" || sim.mode !== "ground" || (pipe.x1 - sim.x) / Math.max(200, sim.speed) > FLIP_EARLY) return null;
    return { kind: "spin", pressed: held, ring: 0, now: false, dir: -1 };
  }

  flip(sim: DownhillSim, land: Landing | null): { turn: number; dir: -1 | 1 } | null {
    if (!land || !this.jet || !this.open.has("jetFlip")) return null;
    const spun = Math.abs(sim.spun) * DEG;
    if (spun >= FLIP_DEG || (!this.loud && spun < FLIP_COMMITTED)) return null;
    const need = (FLIP_DEG - spun) / (sim.params.spinMax * sim.rules.spin);
    if (need > land.steps / STEP_HZ + FLIP_SLACK) return null;
    return { turn: spun / FLIP_DEG, dir: spun > FLIP_COMMITTED ? (sim.spun < 0 ? -1 : 1) : sim.spin > 0 ? 1 : -1 };
  }

  update(clock: number, still: boolean) {
    if (!this.halo?.visible) return;
    const pulse = still ? 0.5 : 0.5 + Math.sin(clock * 5) * 0.5;
    this.halo.setAlpha(0.45 + pulse * 0.4).setScale(0.92 + pulse * 0.16).setRotation(still ? 0 : clock * 0.7);
  }
}
