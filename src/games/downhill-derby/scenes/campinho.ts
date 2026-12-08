import * as Phaser from "phaser";
import type { RaceCopy } from "../copy";
import type { AntenaSet, Course } from "../sim/course";
import type { Extra } from "./cast";
import { finishSign, PAD, placed, SAMPLE_RES, SIDE, type SampleSpots, type SignSpec } from "./sample";
import type { Builder } from "./terrain";
import { CSS } from "@/games/kit/colors";

export const CAMPINHO_NAMES = ["alambrado-a", "alambrado-b", "campinho", "refletor", "refletor-luz", "refletor-facho", "muro-campinho", "goleira-idle", "goleira-cheer", "craque-idle", "craque-cheer", "arquibancada", "mureta", ...["menino-bandeira", "menina-balde", "menino-corneta", "cacula"].flatMap((p) => [`${p}-idle`, `${p}-cheer`])];

export const BACKDROP = { city: "a-bg-cidade", cityLights: "a-bg-cidade-luzes", hill: "a-bg-encosta", hillLights: "a-bg-encosta-luzes" } as const;
export const BACKDROP_NAMES = ["bg-cidade", "bg-cidade-luzes", "bg-encosta", "bg-encosta-luzes"];

export const MORRO_NAMES = ["casa-laje-amarela", "casa-laje-rosa", "casa-empilhada-a", "casa-empilhada-b", "casa-terraco-lilas", "casa-terraco-agua", "muro-grafite-a", "muro-grafite-b", "pipa-morro", "obreiro-idle", "obreiro-cheer", "vizinha-neide-idle", "vizinha-neide-cheer", "menina-pipa-idle", "menina-pipa-cheer"];

export const MORRO_SEQUENCE = ["a-casa-laje-amarela", "a-muro-grafite-a", "a-casa-empilhada-a", "a-casa-terraco-lilas", "facade-puxadinho-ceu", "a-casa-laje-rosa", "a-casa-empilhada-b", "a-muro-grafite-b", "a-casa-terraco-agua"];

const FIELD_W = 2200;
const FIELD_SCALE = 0.8;
const FENCE_W = 520;
const FENCE_SCALE = 0.78;
const TOWER_W = 220;
const TOWER_H = 780;
const TOWER_SCALE = 0.47;
const BANK = { x: 110, y: 84 };
const KID = 160;

export const FIELD_KIDS: Record<"keeper" | "striker", Extra> = {
  keeper: { id: "goleira", kind: "full", idle: "a-goleira-idle", cheer: "a-goleira-cheer", height: (KID * 265) / 180 },
  striker: { id: "craque", kind: "full", idle: "a-craque-idle", cheer: "a-craque-cheer", height: (KID * 265) / 180 },
};

export function campinhoSpots(course: Course) {
  const area = (course.set as AntenaSet).plaza;
  const field = course.finish - 300;
  const half = (FIELD_W * FIELD_SCALE) / 2;
  return {
    area,
    field,
    sign: area.x0 + 520,
    fence: [field - half - 200, field + half + 200] as const,
    towers: [field - half + 40, field + half - 40],
    keeper: field - 240,
    striker: course.finish + 700,
  };
}

export function dressCampinho(b: Builder, course: Course, copy: RaceCopy) {
  const s = campinhoSpots(course);
  const wall = placed(b, "a-muro-campinho", s.sign, 0.78, -20, "center", 6);
  const c = b.chunkFor(s.sign);
  const label = b.add(c, b.scene.add.text(s.sign - 30, wall.y - 100, copy.fieldSign, { fontFamily: b.fonts.display, fontSize: "32px", color: CSS.skyDeep, align: "center" }));
  label.setOrigin(0.5).setDepth(-19.9).setRotation(-0.03);
  placed(b, "a-campinho", s.field, FIELD_SCALE, -22, "center", 8);
  const lights = s.towers.map((x) => ({ x, y: placed(b, "a-refletor", x, TOWER_SCALE, -19.8, "center", 8).y }));
  let k = 0;
  for (let x = s.fence[0]; x < s.fence[1]; x += FENCE_W * FENCE_SCALE) {
    placed(b, k % 3 === 1 ? "a-alambrado-b" : "a-alambrado-a", x, FENCE_SCALE, -19.5, "left", 6);
    k += 1;
  }
  b.taken.push([s.area.x0, s.area.x1]);
  return lights;
}

const TERRACE = { scale: 0.8, front: 80, back: 160, flagShift: 18 };
const MURETA: SignSpec = { key: "a-mureta", scale: 0.8, w: 480, h: 124, text: { x: 240, y: 64, w: 280, h: 50, rot: 0, color: CSS.leafDeep, wrap: 900 }, depth: -16.4 };

export function terraceCrowd(b: Builder, course: Course, copy: RaceCopy): SampleSpots["neighbors"] {
  const x0 = course.finish - 1010;
  placed(b, "a-arquibancada", x0, TERRACE.scale, -17, "left", 6);
  finishSign(b, MURETA, x0, copy.finishSigns.antena);
  const front = TERRACE.front * TERRACE.scale;
  const back = TERRACE.back * TERRACE.scale;
  return [
    { who: "bandeira", x: x0 + 70 + TERRACE.flagShift, depth: -16.7, lift: back },
    { who: "cacula", x: x0 + 322, depth: -16.7, lift: back },
    { who: "balde", x: x0 + 168, depth: -16.5, lift: front },
    { who: "corneta", x: x0 + 262, depth: -16.5, lift: front },
  ];
}

export type Floodlight = { lit: Phaser.GameObjects.Image; beam: Phaser.GameObjects.Image; pool: Phaser.GameObjects.Graphics; delay: number };

export function floodlight(scene: Phaser.Scene, x: number, y: number, side: -1 | 1, delay: number): Floodlight {
  const k = TOWER_SCALE / SAMPLE_RES;
  const lit = scene.add.image(x - (TOWER_W * TOWER_SCALE) / 2, y, "a-refletor-luz");
  const src = lit.texture.getSourceImage();
  lit.setOrigin((SIDE * SAMPLE_RES) / (src.width || 1), 1 - (PAD * SAMPLE_RES) / (src.height || 1)).setScale(k).setDepth(-19.79).setVisible(false);
  const bx = x - (TOWER_W * TOWER_SCALE) / 2 + BANK.x * TOWER_SCALE;
  const by = y - (TOWER_H - BANK.y) * TOWER_SCALE;
  const beam = scene.add.image(bx, by, "a-refletor-facho");
  beam.setOrigin(side > 0 ? 0.08 : 0.92, 0.02).setFlipX(side < 0).setScale(0.6 / SAMPLE_RES).setDepth(-19.85).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
  const pool = scene.add.graphics();
  const px = bx + side * 330;
  for (const [rx, ry, a] of [[340, 46, 0.18], [240, 32, 0.22], [140, 20, 0.26]] as const) {
    pool.fillStyle(0xffe2a0, a);
    pool.fillEllipse(px, y - 70, rx * 2, ry * 2);
  }
  pool.setDepth(-21.9).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
  return { lit, beam, pool, delay };
}
