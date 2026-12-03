"use client";

import type * as PhaserTypes from "phaser";
import { useEffect, useRef } from "react";
import { HERO_FRAME } from "../sprites/operationRecess";

const W = 960;
const H = 230;
const FLOOR = 200;
const FIG = 124;
const RES = 2;
const STRIDE = 52 * (FIG / 203);
const SPEED = 470 * (FIG / 203);
const SIDES = ["", "-l"];

export function PhaserDemo() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dead = false;
    let destroy: (() => void) | undefined;
    import("phaser").then((Phaser) => {
      if (dead || !host.current) return;
      const runner = { sprite: null as PhaserTypes.GameObjects.Image | null, dir: 1, dist: 0 };
      class Demo extends Phaser.Scene {
        preload() {
          for (const k of "abcd") for (const side of SIDES) this.load.svg(`run-${k}${side}`, `/assets/operation-recess/hero-run-${k}${side}.svg`, { width: HERO_FRAME.w * RES, height: HERO_FRAME.h * RES });
          this.load.svg("lockers", "/assets/operation-recess/lockers-a.svg", { width: 342, height: 244 });
          this.load.svg("door", "/assets/operation-recess/door-class-a.svg", { width: 180, height: 276 });
        }
        create() {
          const top = FLOOR - 182;
          this.add.rectangle(0, top, W, 150, 0xf3e6c4).setOrigin(0, 0);
          this.add.rectangle(0, FLOOR - 52, W, 52, 0x63d6c1).setOrigin(0, 0);
          this.add.image(150, FLOOR, "lockers").setOrigin(0.5, 1).setScale(0.48);
          this.add.image(760, FLOOR, "door").setOrigin(0.5, 1).setScale(0.52);
          this.add.rectangle(0, FLOOR, W, 28, 0xe6dcc4).setOrigin(0, 0);
          this.add.rectangle(0, FLOOR, W, 5, 0x7b62c4).setOrigin(0, 0);
          this.add.text(12, top + 8, "Quadros de corrida do jogo: cada lado tem o seu arquivo (-l), e a espada fica na mão direita", { fontFamily: "sans-serif", fontSize: "15px", color: "#1d1830", backgroundColor: "#fffaf0", padding: { x: 6, y: 3 } });
          runner.sprite = this.add.image(120, FLOOR, "run-a").setOrigin(0.5, HERO_FRAME.ground[1] / HERO_FRAME.h).setScale(FIG / (200 * HERO_FRAME.unit * RES));
        }
        update(_: number, dt: number) {
          const s = runner.sprite;
          if (!s) return;
          const step = (SPEED * dt) / 1000;
          s.x += step * runner.dir;
          runner.dist += step;
          if (s.x > W - 110 || s.x < 110) runner.dir *= -1;
          s.setTexture(`run-${"abcd"[Math.floor(runner.dist / STRIDE) % 4]}${runner.dir < 0 ? "-l" : ""}`);
        }
      }
      const game = new Phaser.Game({ type: Phaser.AUTO, parent: host.current, width: W, height: H, backgroundColor: "#2b2150", scene: Demo, banner: false, audio: { noAudio: true } });
      destroy = () => game.destroy(true);
    });
    return () => {
      dead = true;
      destroy?.();
    };
  }, []);
  return <div ref={host} data-demo="phaser" style={{ width: W, height: H }} className="overflow-hidden rounded-xl border-[3px] border-ink" />;
}
