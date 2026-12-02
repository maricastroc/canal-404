"use client";

import type * as PhaserTypes from "phaser";
import { useEffect, useRef } from "react";
import { BRUNO } from "../bruno/model";
import { RUN_SWORD_CYCLE } from "../bruno/poses";
import { figureSvg } from "../canon/export";
import { turnAround } from "../canon/mirror";
import { FRAMES } from "../canon/units";

const W = 960;
const H = 420;
const FIG = 124;
const PX = FIG / 200;
const RES = 2;
const STRIDE = 52 * (FIG / 203);
const SPEED = 470 * (FIG / 203);
const HERO = { w: 300, h: 214, cx: 146, feet: 206, tall: 191 };
const LANES = [
  { floor: 190, label: "Atual · sprite do jogo virado com flipX (a espada troca de mão)" },
  { floor: 392, label: "Canônico · quadros exportados para cada lado (a espada fica na mão direita)" },
];

const uri = (svg: string) => `data:image/svg+xml;base64,${btoa(svg)}`;

export function PhaserDemo() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dead = false;
    let destroy: (() => void) | undefined;
    import("phaser").then((Phaser) => {
      if (dead || !host.current) return;
      const f = FRAMES.wide;
      const size = { width: Math.round(f.w * PX * RES), height: Math.round(f.h * PX * RES) };
      const right = RUN_SWORD_CYCLE.map((p) => figureSvg({ model: BRUNO, pose: p, expression: "angry" }, size));
      const left = RUN_SWORD_CYCLE.map((p) => figureSvg({ model: BRUNO, pose: turnAround(p), expression: "angry" }, size));
      const runners: { sprite: PhaserTypes.GameObjects.Image; dir: number; dist: number; canon: boolean }[] = [];
      class Demo extends Phaser.Scene {
        preload() {
          right.forEach((svg, i) => this.load.image(`canon-r-${i}`, uri(svg)));
          left.forEach((svg, i) => this.load.image(`canon-l-${i}`, uri(svg)));
          ["a", "b", "c", "d"].forEach((k) => this.load.svg(`hero-run-${k}`, `/assets/operation-recess/hero-run-${k}.svg`, { width: HERO.w * 2, height: HERO.h * 2 }));
          this.load.svg("lockers", "/assets/operation-recess/lockers-a.svg", { width: 342, height: 244 });
          this.load.svg("door", "/assets/operation-recess/door-class-a.svg", { width: 180, height: 276 });
        }
        create() {
          for (const [i, lane] of LANES.entries()) {
            const top = lane.floor - 182;
            this.add.rectangle(0, top, W, 150, 0xf3e6c4).setOrigin(0, 0);
            this.add.rectangle(0, lane.floor - 52, W, 52, 0x63d6c1).setOrigin(0, 0);
            this.add.image(150, lane.floor, "lockers").setOrigin(0.5, 1).setScale(0.48);
            this.add.image(760, lane.floor, "door").setOrigin(0.5, 1).setScale(0.52);
            this.add.rectangle(0, lane.floor, W, 28, 0xe6dcc4).setOrigin(0, 0);
            this.add.rectangle(0, lane.floor, W, 5, 0x7b62c4).setOrigin(0, 0);
            this.add.text(12, top + 8, lane.label, { fontFamily: "sans-serif", fontSize: "15px", color: "#1d1830", backgroundColor: "#fffaf0", padding: { x: 6, y: 3 } });
            const canon = i === 1;
            const sprite = canon
              ? this.add.image(120, lane.floor, "canon-r-0").setOrigin(-f.x / f.w, -f.y / f.h).setScale(1 / RES)
              : this.add.image(120, lane.floor, "hero-run-a").setOrigin(HERO.cx / HERO.w, HERO.feet / HERO.h).setScale(FIG / (HERO.tall * 2));
            runners.push({ sprite, dir: 1, dist: 0, canon });
          }
        }
        update(_: number, dt: number) {
          for (const r of runners) {
            const step = (SPEED * dt) / 1000;
            r.sprite.x += step * r.dir;
            r.dist += step;
            if (r.sprite.x > W - 110 || r.sprite.x < 110) r.dir *= -1;
            const k = Math.floor(r.dist / STRIDE) % 4;
            if (r.canon) r.sprite.setTexture(`canon-${r.dir > 0 ? "r" : "l"}-${k}`);
            else r.sprite.setTexture(`hero-run-${"abcd"[k]}`).setFlipX(r.dir < 0);
          }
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
