import type { Chalk, Course, Section } from "./course";
import { finishSurface, obstacle, PathBuilder, type Lip, type Obstacle, type Ramp, type Sign } from "./track";

export const SANTA_WINDOW = { period: 460, on: 170, phase: 40 };

export const CHRISTMAS_LAYOUT = { runIn: 0.14, runLine: 700, lift: 200, gap: 340, floatSlope: 0.12 };

export function buildChristmas(layout = CHRISTMAS_LAYOUT): Course {
  const o = layout;
  const b = new PathBuilder(-2400, 0, 0);
  const lips: Lip[] = [];
  const obstacles: Obstacle[] = [];
  const signs: Sign[] = [];
  const sections: Section[] = [];
  const ramps: Ramp[] = [];
  const chalk: Chalk[] = [];
  const puddles: { x0: number; x1: number; surface: number }[] = [];
  const lip = () => lips.push({ surface: 0, x: b.x });
  const ramp = (dx: number, height: number, lipSlope: number) => {
    const r = b.ramp(dx, height, lipSlope);
    ramps.push(r);
    lips.push({ surface: 0, x: r.x1 });
    return r;
  };
  const section = (key: string) => sections.push({ key, x: b.x });
  const roller = (len: number, bump: number, slope: number) => {
    b.curve(len, slope * len + bump, slope);
    b.curve(len, slope * len - bump, slope);
    chalk.push({ x: b.x - 70, kind: "jump", surface: 0 });
    lip();
  };
  const foam = (len: number) => {
    const x0 = b.x;
    b.line(len);
    puddles.push({ x0, x1: b.x, surface: 0 });
  };

  b.line(2400);
  section("start");
  b.line(500);

  section("lights");
  signs.push({ x: b.x + 600, key: "crouch" });
  for (const d of [900, 2000]) chalk.push({ x: b.x + d, kind: "hold", surface: 0 });
  b.ease(700, 0.24).line(2800).ease(700, 0.08);

  section("gifts");
  signs.push({ x: b.x + 150, key: "rollers" });
  b.line(500);
  roller(700, 80, 0.08);
  b.line(600);
  roller(700, 80, 0.08);
  b.ease(500, 0.18).line(1500).ease(600, 0.09);
  const g = b.x;
  signs.push({ x: g + 100, key: "gifts" });
  obstacles.push(obstacle(g + 900, "crate"));
  obstacles.push(obstacle(g + 1900, "cone"), obstacle(g + 2030, "cone"));
  b.line(2700);

  section("santa");
  const s = b.x;
  signs.push({ x: s + 150, key: "santa" });
  const santa = s + 1000;
  obstacles.push(obstacle(santa, "hose", { window: SANTA_WINDOW }));
  b.ease(300, 0.06).line(1500);

  section("baubles");
  const r0 = b.x;
  signs.push({ x: r0 + 150, key: "baubles" });
  b.ease(400, 0.09);
  const baubles = { x0: b.x + 600, x1: b.x + 600 + 3000 };
  b.line(3800);
  for (const [kind, period, phase] of [["melon", 300, 0], ["orange", 210, 90], ["melon", 300, 170]] as const) obstacles.push(obstacle(baubles.x0, kind, { roll: { length: baubles.x1 - baubles.x0, period, phase } }));
  b.ease(400, 0.06);

  section("foam");
  const f = b.x;
  signs.push({ x: f + 100, key: "foam" });
  b.ease(400, 0.11).line(500);
  const machine = b.x - 120;
  foam(520);
  b.line(420);
  foam(460);
  b.line(300).ease(400, o.runIn).line(o.runLine);

  section("float");
  signs.push({ x: b.x - 200, key: "float" });
  b.ease(250, 0.02);
  const giftRamp = ramp(240, 92, -0.5);
  const top = new PathBuilder(giftRamp.x1 + o.gap, giftRamp.lipY - o.lift, o.floatSlope);
  top.line(1500);
  const floatSurface = finishSurface("rail", top.xs, top.ys);
  lips.push({ surface: 1, x: floatSurface.x1 });
  chalk.push({ x: floatSurface.x1 - 70, kind: "jump", surface: 1 });
  b.ease(250, 0.06);
  b.line(floatSurface.x1 - 300 - b.x);
  obstacles.push(obstacle(giftRamp.x1 + 980, "crate"));
  b.ease(500, 0.2).line(900).ease(500, 0.09);

  section("garland");
  const c = b.x;
  signs.push({ x: c + 250, key: "lights" });
  const garland = c + 1050;
  obstacles.push(obstacle(garland, "line"));
  b.ease(400, 0.1).line(2300);

  section("final");
  signs.push({ x: b.x + 100, key: "land" });
  b.ease(500, 0.02);
  b.ease(700, -0.18);
  const crestStart = b.x;
  b.ease(700, 0.4);
  lips.push({ surface: 0, x: crestStart + 700 * (0.18 / 0.58) });
  b.line(1500).ease(800, 0.07);
  for (let i = 0; i < 2; i += 1) {
    b.curve(600, 0.07 * 600 + 70, 0.07);
    b.curve(600, 0.07 * 600 - 70, 0.07);
    lip();
  }
  b.ease(500, 0.12).line(1300).ease(600, 0.03);
  const plaza = b.x;
  b.line(1200);
  const finish = b.x + 500;
  signs.push({ x: finish - 900, key: "finish" });
  b.line(3000);

  const road = b.build("road");
  obstacles.sort((p, q) => p.x - q.x);
  lips.sort((p, q) => p.x - q.x);
  signs.sort((p, q) => p.x - q.x);
  return {
    id: "christmas",
    surfaces: [road, floatSurface],
    puddles,
    lips,
    obstacles,
    ramps,
    cobbles: [],
    signs,
    sections,
    zones: [{ key: "christmas", x0: road.x0, x1: road.x1 }],
    chalk,
    set: {
      kind: "christmas",
      gifts: g,
      santa,
      baubles,
      machine,
      foam: puddles.map((p) => ({ x0: p.x0, x1: p.x1 })),
      giftRamp,
      float: { x0: floatSurface.x0, x1: floatSurface.x1 },
      garland,
      plaza,
    },
    start: 200,
    finish,
    grid: { lina: 540, bruno: -140, mila: -480 },
  };
}
