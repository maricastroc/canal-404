import type { Course, Section } from "./course";
import { finishSurface, obstacle, PathBuilder, type Lip, type Obstacle, type Ramp, type Sign, type Surface } from "./track";

export const ARRAIA_LAYOUT = {
  standsA: 7,
  standsB: 6,
  gapA: 300,
  gapB: 340,
  kickA: 45,
  kickB: 52,
  landsA: [0.06, 0.16, 0.1],
  landsB: [0.12, 0.04, 0.18],
  drop: 0.5,
  gateLine: 1800,
  runIn: 0.14,
  roofLift: 220,
  roofLen: 4600,
  roofPitch: 22,
  roofEndGap: 90,
  roofGap: 480,
  roofLand: 0.28,
  quad: { period: 480, on: 200, phase: 90 },
  barrelGap: 380,
  barrelLand: 0.24,
  bigKicks: 4,
  bigKick: 115,
  bonfireLand: 0.34,
  finalDescent: 2200,
  finalLine: 1600,
};

const STALL_SLOPE = 0.08;

export function buildArraia(layout = ARRAIA_LAYOUT): Course {
  const o = layout;
  const b = new PathBuilder(-2400, 0, 0);
  const lips: Lip[] = [];
  const obstacles: Obstacle[] = [];
  const signs: Sign[] = [];
  const sections: Section[] = [];
  const ramps: Ramp[] = [];
  const puddles: { x0: number; x1: number; surface: number }[] = [];
  const stands: number[] = [];
  const bonfire: Ramp[] = [];
  const lip = () => lips.push({ surface: 0, x: b.x });
  const section = (key: string) => sections.push({ key, x: b.x });
  const ramp = (dx: number, h: number, lipSlope: number) => {
    const r = b.ramp(dx, h, lipSlope);
    ramps.push(r);
    lips.push({ surface: 0, x: r.x1 });
    return r;
  };
  const puddle = (len: number) => {
    const x0 = b.x;
    b.line(len);
    puddles.push({ x0, x1: b.x, surface: 0 });
  };
  const ditch = () => {
    b.curve(500, STALL_SLOPE * 500 + 40, STALL_SLOPE);
    b.curve(500, STALL_SLOPE * 500 - 40, STALL_SLOPE);
    lip();
  };
  const step = (gap: number, kick: number, land: number, first: boolean) => {
    b.line(first ? 450 : gap);
    const r = ramp(170, kick, -0.3);
    stands.push(r.x1);
    b.ease(170, o.drop).line(100).ease(300, land);
  };

  b.line(2400);
  section("start");
  b.line(500);
  section("gate");
  const gate = b.x;
  b.ease(600, 0.22).line(o.gateLine).ease(500, 0.1);

  section("stands");
  for (let k = 0; k < o.standsA; k += 1) step(o.gapA, o.kickA, o.landsA[k % 3], k === 0);
  b.line(500);
  const flags = b.x + 200;
  signs.push({ x: flags - 700, key: "flags" });
  obstacles.push(obstacle(flags, "line"));
  b.line(600).ease(300, 0.12).line(500);
  for (let k = 0; k < o.standsB; k += 1) step(o.gapB, o.kickB, o.landsB[k % 3], k === 0);
  const standsEnd = b.x;
  b.line(500);

  section("stalls");
  b.ease(300, o.runIn).line(400).ease(200, STALL_SLOPE);
  signs.push({ x: b.x - 700, key: "roofs" });
  const roofRamp = ramp(240, 92, -0.5);
  const roofStart = roofRamp.x1 + 360;
  const roofY0 = roofRamp.lipY - o.roofLift;
  b.ease(250, o.roofLand).line(250).ease(400, STALL_SLOPE);
  b.line(400);
  ditch();
  b.line(500);
  obstacles.push(obstacle(b.x, "bin"), obstacle(b.x + 140, "bin"));
  b.line(150);
  puddle(450);
  b.line(200);
  const quad = b.x;
  signs.push({ x: quad - 900, key: "quadrilha" });
  obstacles.push(obstacle(quad, "hose", { window: o.quad }));
  b.line(600);
  ramp(150, 40, -0.3);
  b.ease(200, 0.14).line(300).ease(250, STALL_SLOPE);
  b.line(300);
  obstacles.push(obstacle(b.x, "crate"));
  b.line(500);
  ditch();
  b.line(600);
  const roofEndX = roofStart + o.roofLen;
  while (b.x < roofEndX + 900) b.line(200);
  const roadAtEnd = b.ys[b.ys.length - 1] - STALL_SLOPE * (b.x - roofEndX);
  const rejoin = b.x;
  const roofY1 = roadAtEnd - o.roofEndGap;
  b.line(300);
  b.line(300);
  obstacles.push(obstacle(b.x, "crate"));
  b.line(600);
  ditch();
  b.line(500);
  const barrelRamp = ramp(170, 55, -0.4);
  const barrels = [barrelRamp.x1 + o.barrelGap, barrelRamp.x1 + o.barrelGap + 130];
  b.ease(250, o.barrelLand).line(500).ease(300, STALL_SLOPE);
  puddle(400);
  obstacles.push(obstacle(barrels[0], "bin"), obstacle(barrels[1], "bin"));
  b.line(500);
  obstacles.push(obstacle(b.x, "crate"));
  b.line(700);
  b.line(900);
  b.line(600);

  const slope = (roofY1 - roofY0) / o.roofLen;
  const roofSurfaces: Surface[] = [];
  const roofPart = (x0: number, len: number, y0: number) => {
    const r = new PathBuilder(x0, y0, slope);
    const peaks = Math.max(1, Math.round(len / 900));
    const w = len / peaks;
    for (let i = 0; i < peaks; i += 1) {
      r.curve(w / 2, slope * (w / 2) - o.roofPitch, slope);
      r.curve(w / 2, slope * (w / 2) + o.roofPitch, slope);
    }
    const surface = finishSurface("rail", r.xs, r.ys);
    roofSurfaces.push(surface);
    lips.push({ surface: roofSurfaces.length, x: surface.x1 });
  };
  if (o.roofGap > 0) {
    const first = Math.round(o.roofLen / 2 - o.roofGap / 2);
    roofPart(roofStart, first, roofY0);
    const second = roofStart + first + o.roofGap;
    roofPart(second, roofEndX - second, roofY0 + slope * (second - roofStart));
  } else roofPart(roofStart, o.roofLen, roofY0);

  section("bonfire");
  b.ease(400, 0.12).line(600);
  signs.push({ x: b.x - 400, key: "bonfire" });
  for (let i = 0; i < o.bigKicks; i += 1) {
    bonfire.push(ramp(300, o.bigKick, -0.55));
    b.ease(350, o.bonfireLand - (i % 2 ? 0.02 : 0));
    if (i === 1) {
      b.line(200);
      puddle(400);
    } else b.line(i % 2 ? 600 : 700);
    b.ease(500, i % 2 ? 0.1 : 0.12);
    b.line(550);
  }

  section("final");
  b.ease(600, 0.24).line(o.finalDescent).ease(700, 0.04);
  const stage = b.x;
  b.line(o.finalLine);
  const finish = b.x + 500;
  signs.push({ x: finish - 900, key: "finish" });
  b.line(3000);

  const road = b.build("road");
  obstacles.sort((p, q) => p.x - q.x);
  lips.sort((p, q) => p.x - q.x);
  signs.sort((p, q) => p.x - q.x);
  return {
    id: "arraia",
    surfaces: [road, ...roofSurfaces],
    puddles,
    lips,
    obstacles,
    ramps,
    cobbles: [],
    signs,
    sections,
    zones: [{ key: "arraia", x0: road.x0, x1: road.x1 }],
    standsZone: { x0: stands[0], x1: standsEnd },
    chalk: [],
    set: {
      kind: "arraia",
      gate,
      stands,
      standsEnd,
      flags,
      roofRamp,
      roofs: roofSurfaces.map((s) => ({ x0: s.x0, x1: s.x1 })),
      quad,
      rejoin,
      barrels,
      bonfire,
      stage,
    },
    start: 200,
    finish,
    grid: { lina: 540, bruno: -140, mila: -480 },
  };
}
