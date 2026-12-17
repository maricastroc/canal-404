import * as Phaser from "phaser";
import type { GameHostContext } from "@/games/types";
import { HEX } from "@/games/kit/colors";
import type { MatchMode } from "../core/match";
import type { ArenaWorld } from "../core/world";
import type { Frame } from "../layout";
import { Navigator, type SteerOut } from "../nav";
import type { Fighter } from "../scenes/fighter";
import type { PajamaHud } from "../scenes/hud";

export type WalkHost = {
  frame: () => Frame;
  camAt: { x: number; y: number };
  mode: () => MatchMode;
  hud: () => PajamaHud | null;
  pick: (target: Fighter) => void;
};

export class WalkControl {
  readonly nav: Navigator;
  readonly mark: Phaser.GameObjects.Container;
  readonly dir = { x: 0, y: 0 };
  shown = false;
  private ring: Phaser.GameObjects.Graphics | null = null;
  private seq = 0;
  private out: SteerOut = { x: 0, y: 0, arrived: false };
  private pickedGoal = false;

  constructor(
    private scene: Phaser.Scene,
    private ctx: GameHostContext,
    private world: ArenaWorld,
    private fighters: readonly Fighter[],
    private host: WalkHost,
  ) {
    this.nav = new Navigator(world.nav);
    this.mark = this.drawMark();
  }

  private drawMark() {
    const ring = this.scene.add.graphics();
    ring.lineStyle(8, HEX.ink, 0.85);
    ring.strokeEllipse(0, 0, 104, 38);
    ring.lineStyle(5, HEX.sun, 1);
    ring.strokeEllipse(0, 0, 104, 38);
    const dot = this.scene.add.graphics();
    dot.fillStyle(HEX.ink, 0.9);
    dot.fillEllipse(0, 0, 40, 17);
    dot.fillStyle(HEX.sun, 1);
    dot.fillEllipse(0, -1, 30, 11);
    this.ring = ring;
    return this.scene.add.container(0, 0, [ring, dot]).setDepth(31).setVisible(false);
  }
  private pulse() {
    const ring = this.ring;
    if (!ring) return;
    this.scene.tweens.killTweensOf(ring);
    if (this.ctx.reducedMotion) {
      ring.setScale(1).setAlpha(1);
      return;
    }
    ring.setScale(0.45).setAlpha(1);
    this.scene.tweens.add({ targets: ring, scale: 1.1, alpha: 0.1, duration: 700, ease: "Sine.easeOut", repeat: -1 });
  }
  walkTo(sx: number, sy: number, t: number, fresh: boolean) {
    const walk = this.nav;
    const mark = this.mark;
    if (!walk || !mark || this.host.frame().kind !== "tall") return;
    const z = this.host.frame().zoom;
    const b = this.world.def.bounds;
    let x = Phaser.Math.Clamp(this.host.camAt.x + sx / z, b.x0, b.x1);
    let y = Phaser.Math.Clamp(this.host.camAt.y + sy / z, b.y0, b.y1);
    const nav = this.world.nav;
    if (!nav.clearAt(x, y, 4)) {
      const i = nav.nearest(x, y);
      if (i < 0) return;
      x = nav.centerX(i);
      y = nav.centerY(i);
    }
    walk.setGoal(x, y, t, fresh ? 0 : 20);
    if (!walk.goal) return;
    const at = walk.goal;
    mark.setPosition(at.x, at.y);
    if (!fresh && this.shown) return;
    this.scene.tweens.killTweensOf(mark);
    mark.setVisible(true).setAlpha(1).setScale(1);
    this.shown = true;
    this.pulse();
  }
  tryPick(sx: number, sy: number) {
    if (this.host.frame().kind !== "tall" || this.host.mode() !== "play") return false;
    const z = this.host.frame().zoom;
    const x = this.host.camAt.x + sx / z;
    const y = this.host.camAt.y + sy / z;
    let best: Fighter | null = null;
    let bestD = Infinity;
    for (const f of this.fighters) {
      if (f.isPlayer || !f.alive || Math.abs(x - f.x) > 80 || y < f.top - 30 || y > f.y + 36) continue;
      const d = Math.abs(x - f.x) + Math.abs(y - (f.y + f.top) / 2) * 0.5;
      if (d < bestD) {
        bestD = d;
        best = f;
      }
    }
    if (!best) return false;
    this.host.pick(best);
    return true;
  }
  stop() {
    this.nav.clear();
    this.dir.x = 0;
    this.dir.y = 0;
    const mark = this.mark;
    if (!mark || !this.shown) return;
    this.shown = false;
    this.scene.tweens.killTweensOf(mark);
    if (this.ring) this.scene.tweens.killTweensOf(this.ring);
    if (this.ctx.reducedMotion) mark.setVisible(false);
    else this.scene.tweens.add({ targets: mark, alpha: 0, scale: 0.6, duration: 160, onComplete: () => mark.setVisible(false) });
  }
  steer(p: Fighter, t: number, manual: boolean) {
    const walk = this.nav;
    if (!walk) return null;
    const goal = this.host.hud()?.touch.walk;
    if (goal && goal.seq !== this.seq) {
      this.seq = goal.seq;
      if (goal.fresh) this.pickedGoal = this.tryPick(goal.x, goal.y);
      if (!manual && !this.pickedGoal) this.walkTo(goal.x, goal.y, t, goal.fresh);
    }
    if (manual || !walk.goal) {
      if (walk.goal || this.shown) this.stop();
      return null;
    }
    const mag = walk.steer(p, t, this.out);
    if (this.out.arrived || !walk.goal) {
      this.stop();
      return null;
    }
    this.dir.x = this.out.x;
    this.dir.y = this.out.y;
    return { x: this.out.x * mag, y: this.out.y * mag };
  }}
