import { GRIP_POINT, HAND_SIZE } from "./Hand";
import { PROPS } from "./props";
import { armBend, legBend, SEAT_DROP, solve, type Skeleton } from "./skeleton";
import type { CharacterModel, Pose, Side } from "./types";
import { FRAMES } from "./units";
import { add, dir, dist, mul, rotate, type V } from "./vec";

export type Check = { id: string; ok: boolean; level: "error" | "warn"; message: string };
export type Box = { x0: number; y0: number; x1: number; y1: number };
export type Report = { pose: Pose; checks: Check[]; bounds: Box; skeleton: Skeleton };

const SIDES: Side[] = ["near", "far"];
const SIDE_LABEL: Record<Side, string> = { near: "lado de perto", far: "lado de longe" };
const r1 = (n: number) => Math.round(n * 10) / 10;

function grow(box: Box, p: V, r = 0): Box {
  return { x0: Math.min(box.x0, p[0] - r), y0: Math.min(box.y0, p[1] - r), x1: Math.max(box.x1, p[0] + r), y1: Math.max(box.y1, p[1] + r) };
}

function corners([x, y, w, h]: readonly [number, number, number, number]): V[] {
  return [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h],
  ];
}

export function figureBounds(model: CharacterModel, pose: Pose, sk: Skeleton): Box {
  let box: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const { arm, leg } = model.body;
  for (const side of SIDES) {
    const a = sk.arms[side];
    const l = sk.legs[side];
    box = grow(box, a.s, arm.w[0] + 1.5);
    box = grow(box, a.e, arm.w[1] + 1.5);
    box = grow(box, add(a.w, mul(dir(a.dir), 7 * HAND_SIZE)), 9 * HAND_SIZE);
    box = grow(box, l.h, leg.w[0] + 1.5);
    box = grow(box, l.k, leg.w[1] + 1.5);
    box = grow(box, l.a, 9);
    box = grow(box, [l.a[0] + l.toe * 18, l.sole]);
    box = grow(box, [l.a[0] - l.toe * 10, l.sole]);
  }
  for (const p of [sk.chest.back, sk.chest.front, sk.hem.back, sk.hem.front]) box = grow(box, p, 3);
  const art = model.heads[sk.head.view];
  const k = art.box.scale;
  const [bx, by, bw, bh] = art.bounds;
  for (let i = 0; i < 24; i++) {
    const t = (i / 24) * Math.PI * 2;
    const c: V = [bx + bw / 2 + (Math.cos(t) * bw) / 2, by + bh / 2 + (Math.sin(t) * bh) / 2];
    const local: V = [(sk.head.flip ? -1 : 1) * k * (c[0] - art.box.anchor[0]), k * (c[1] - art.box.anchor[1])];
    box = grow(box, add(sk.head.at, rotate(local, sk.head.rotate)), 1.5);
  }
  for (const h of pose.hold ?? []) {
    const prop = PROPS[h.prop];
    if (!prop) continue;
    const a = sk.arms[h.side];
    const grip = add(a.w, mul(dir(a.dir), GRIP_POINT[0]));
    const angle = sk.facing === 1 ? h.angle : 180 - h.angle;
    const b = prop.bounds;
    for (const c of corners([b.x, b.y, b.w, b.h])) box = grow(box, add(grip, rotate([c[0] - (h.slide ?? 0), c[1] * sk.facing], angle)), 1.5);
  }
  for (const item of pose.items ?? []) {
    const b = PROPS[item.prop]?.bounds;
    if (!b) continue;
    for (const c of corners([b.x, b.y, b.w, b.h])) {
      const r = rotate(c, item.angle ?? 0);
      box = grow(box, add(item.at, [r[0] * sk.facing, r[1]]), 1.5);
    }
  }
  return box;
}

export function skullOf(model: CharacterModel, sk: Skeleton) {
  const art = model.heads[sk.head.view];
  const k = art.box.scale;
  const place = ([x, y]: V): V => add(sk.head.at, rotate([(sk.head.flip ? -1 : 1) * k * (x - art.box.anchor[0]), k * (y - art.box.anchor[1])], sk.head.rotate));
  if (art.hull) {
    const pts = art.hull.flatMap((d) => [...d.matchAll(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g)].map((m): V => place([Number(m[1]), Number(m[2])])));
    const bottom = Math.max(...pts.map((p) => p[1]));
    return { at: [sk.head.at[0], bottom] as V, r: 0 };
  }
  const [cx, cy, r] = art.skull;
  return { at: place([cx, cy]), r: r * k };
}

function faceOf(model: CharacterModel, sk: Skeleton) {
  const art = model.heads[sk.head.view];
  const [mx, my, mrx, mry] = art.mask;
  if (mrx === 0) return null;
  const k = art.box.scale;
  const local: V = [(sk.head.flip ? -1 : 1) * k * (mx - art.box.anchor[0]), k * (my - art.box.anchor[1])];
  return { c: add(sk.head.at, rotate(local, sk.head.rotate)), rx: mrx * k * 0.8, ry: mry * k * 0.8 };
}

export function validatePose(model: CharacterModel, pose: Pose): Report {
  const sk = solve(model.body, pose);
  const checks: Check[] = [];
  const push = (id: string, ok: boolean, level: Check["level"], message: string) => checks.push({ id, ok, level, message });
  const { arm, leg } = model.body;
  const flex = pose.view === "profile" || pose.view === "threeQuarter";

  for (const side of SIDES) {
    const a = sk.arms[side];
    const l = sk.legs[side];
    const upper = dist(a.s, a.e);
    const fore = dist(a.e, a.w);
    const thigh = dist(l.h, l.k);
    const shin = dist(l.k, l.a);
    const lengthsOk = Math.abs(upper - arm.upper * a.ratio[0]) < 0.3 && Math.abs(fore - arm.fore * a.ratio[1]) < 0.3 && Math.abs(thigh - leg.thigh * l.ratio[0]) < 0.3 && Math.abs(shin - leg.shin * l.ratio[1]) < 0.3;
    push(`lengths-${side}`, lengthsOk, "error", `Comprimentos de braço e perna (${SIDE_LABEL[side]}) iguais ao modelo`);
    const short = Math.min(...a.ratio, ...l.ratio);
    push(`foreshorten-${side}`, short >= 0.6, "warn", short < 1 ? `Escorço intencional (${SIDE_LABEL[side]}): ${Math.round(short * 100)}%` : `Sem escorço (${SIDE_LABEL[side]})`);
    if (a.reach) push(`reach-${side}`, a.reach.miss < 1, "error", a.reach.miss < 1 ? `Mão alcança o alvo (${SIDE_LABEL[side]})` : `Mão não alcança o alvo (${SIDE_LABEL[side]}): faltam ${r1(a.reach.miss)} u`);
    const elbow = armBend(a) * (flex ? sk.facing : 1);
    const knee = legBend(l) * (flex ? sk.facing : 1);
    const elbowOk = flex ? elbow <= 8 && elbow >= -165 : Math.abs(elbow) <= 165;
    const kneeOk = flex ? knee >= -8 && knee <= 165 : Math.abs(knee) <= 165;
    push(`elbow-${side}`, elbowOk, "error", `Cotovelo ${elbowOk ? "dobra para o lado natural" : "dobrado ao contrário"} (${SIDE_LABEL[side]}): ${r1(Math.abs(elbow))}°`);
    push(`knee-${side}`, kneeOk, "error", `Joelho ${kneeOk ? "dobra para o lado natural" : "dobrado ao contrário"} (${SIDE_LABEL[side]}): ${r1(Math.abs(knee))}°`);
  }

  const soles = SIDES.map((s) => sk.legs[s].sole);
  const lowestSole = Math.max(...soles);
  const lowestJoint = Math.max(...SIDES.flatMap((s) => [sk.arms[s].w[1], sk.legs[s].k[1] + leg.w[1]]), sk.pelvis[1]);
  const c = pose.contact;
  if (c.kind === "ground") {
    push("contact", Math.abs(lowestSole) < 0.5, "error", `Pé de apoio no chão (sola a ${r1(-lowestSole)} u)`);
    push("below", lowestJoint <= 0.5, "error", lowestJoint <= 0.5 ? "Nenhuma parte atravessa o chão" : `Uma articulação atravessa o chão em ${r1(lowestJoint)} u`);
  } else if (c.kind === "air") {
    push("contact", -lowestSole >= c.min, "error", `No ar: pés a ${r1(-lowestSole)} u do chão (mínimo ${c.min})`);
  } else if (c.kind === "seat") {
    push("contact", Math.abs(sk.pelvis[1] + SEAT_DROP - c.y) < 0.5, "error", `Quadril apoiado no assento (y ${c.y})`);
    push("below", lowestSole <= 0.5, "error", lowestSole > 0.5 ? `Pés atravessam o chão em ${r1(lowestSole)} u` : lowestSole > -0.5 ? "Pés apoiados no chão" : `Pés a ${r1(-lowestSole)} u do chão`);
  } else {
    const lowest = Math.max(lowestSole, lowestJoint, sk.neck[1] + 6);
    push("contact", lowest <= c.y + 1 && lowest >= c.y - 6, "error", `Corpo deitado sobre a superfície (y ${c.y})`);
  }

  for (const h of pose.hold ?? []) {
    const prop = PROPS[h.prop];
    const a = sk.arms[h.side];
    if (!prop) {
      push(`hold-${h.prop}`, false, "error", `Objeto desconhecido: ${h.prop}`);
      continue;
    }
    const kindOk = prop.grip === "fist" ? a.hand === "grip" || a.hand === "fist" : a.hand === "hold" || a.hand === "open" || a.hand === "relaxed";
    push(`hand-${h.prop}`, kindOk, "error", `Mão em "${a.hand}" combina com ${prop.label.toLowerCase()}`);
    if (prop.grip === "fist") {
      const axis = sk.facing === 1 ? h.angle : 180 - h.angle;
      const across = (((axis - a.dir) % 180) + 180) % 180;
      const gripOk = across >= 50 && across <= 130;
      push(`grip-${h.prop}`, gripOk, "warn", `${gripOk ? "Cabo atravessa a palma" : "Cabo quase paralelo à mão"} (${Math.round(across)}° em relação ao antebraço)`);
    }
  }

  const skull = skullOf(model, sk);
  const skullBottom = skull.at[1] + skull.r;
  push("head-ground", skullBottom <= (c.kind === "ground" || c.kind === "air" || c.kind === "seat" ? 0.5 : c.y + 0.5), "error", skullBottom <= 0.5 ? "Cabeça acima do chão" : `Cabeça atravessa o chão em ${r1(skullBottom)} u`);
  if (c.kind === "lying") push("head-rest", skullBottom >= c.y - 3, "warn", skullBottom >= c.y - 3 ? "Cabeça apoiada no chão" : `Cabeça flutua ${r1(c.y - skullBottom)} u acima do chão`);

  const face = faceOf(model, sk);
  if (face) {
    const front = (side: Side) => sk.view === "front" || sk.view === "back" || side === "near" || (pose.layers ?? []).indexOf("farArm") > (pose.layers ?? []).indexOf("head");
    for (const side of SIDES) {
      if (!front(side)) continue;
      const g = sk.arms[side].grip;
      const inside = ((g[0] - face.c[0]) / face.rx) ** 2 + ((g[1] - face.c[1]) / face.ry) ** 2 < 1;
      push(`face-${side}`, !inside, "warn", inside ? `Mão sobre o rosto (${SIDE_LABEL[side]})` : `Rosto livre da mão (${SIDE_LABEL[side]})`);
    }
  }

  const bounds = figureBounds(model, pose, sk);
  const f = FRAMES[pose.frame ?? "standard"];
  const inside = bounds.x0 >= f.x + 1 && bounds.x1 <= f.x + f.w - 1 && bounds.y0 >= f.y + 1 && bounds.y1 <= f.y + f.h - 1;
  push("frame", inside, "error", inside ? `Cabe no quadro "${pose.frame ?? "standard"}"` : `Sai do quadro "${pose.frame ?? "standard"}" (${r1(bounds.x0)}…${r1(bounds.x1)}, ${r1(bounds.y0)}…${r1(bounds.y1)})`);

  const headView = sk.head.view;
  const twist = (pose.view === "front" && headView === "profile") || (pose.view === "profile" && headView === "front") || (pose.view === "back" && headView !== "back");
  push("head-turn", !twist, "warn", twist ? "Cabeça vira mais de 90° em relação ao corpo" : "Giro da cabeça compatível com o corpo");

  return { pose, checks, bounds, skeleton: sk };
}

export function failing(report: Report, level: Check["level"] = "error") {
  return report.checks.filter((c) => !c.ok && c.level === level);
}

