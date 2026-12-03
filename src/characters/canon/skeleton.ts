import type { ArmPose, BodyModel, Facing, HandKind, LegPose, Pose, Side, View } from "./types";
import { add, angleOf, bendOf, dist, fromDown, mul, rotate, sub, unit, type V } from "./vec";

export const PALM = 8;

export type ArmJoints = { side: Side; s: V; e: V; w: V; grip: V; dir: number; hand: HandKind; thumb: Facing; reach?: { target: V; miss: number }; ratio: readonly [number, number] };
export type LegJoints = { side: Side; h: V; k: V; a: V; foot: number; toe: Facing; sole: number; ratio: readonly [number, number] };

export type Skeleton = {
  view: View;
  facing: Facing;
  pelvis: V;
  neck: V;
  up: V;
  across: V;
  lean: number;
  chest: { back: V; front: V };
  hem: { back: V; front: V };
  arms: Record<Side, ArmJoints>;
  legs: Record<Side, LegJoints>;
  head: { at: V; rotate: number; view: View; flip: boolean; facing: Facing };
};

const frameOf = (facing: Facing, lean: number) => {
  const r = (lean * Math.PI) / 180;
  const up: V = [facing * Math.sin(r), -Math.cos(r)];
  const across: V = [facing * Math.cos(r), Math.sin(r)];
  return { up, across };
};

function twoBone(s: V, target: V, l1: number, l2: number, bend: 1 | -1) {
  const span = dist(s, target);
  const d = Math.min(Math.max(span, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const a = (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI;
  const toward = unit(sub(target, s));
  const e = add(s, mul(rotate(toward, bend * a), l1));
  return { e, miss: Math.max(0, span - (l1 + l2)) };
}

function solveArm(model: BodyModel, side: Side, s: V, pose: ArmPose, facing: Facing): ArmJoints {
  const { upper, fore } = model.arm;
  const thumbBase: Facing = facing;
  if ("reach" in pose) {
    const [k1, k2] = pose.len ?? [1, 1];
    const { e, miss } = twoBone(s, pose.reach, upper * k1, fore * k2 + PALM, pose.bend);
    const d2 = unit(sub(pose.reach, e));
    const w = add(e, mul(d2, fore * k2));
    const thumb = (pose.flipThumb ? -thumbBase : thumbBase) as Facing;
    return { side, s, e, w, grip: add(w, mul(d2, PALM)), dir: angleOf(e, w) + (pose.turn ?? 0), hand: pose.hand, thumb, reach: { target: pose.reach, miss }, ratio: [k1, k2] };
  }
  const [k1, k2] = pose.len ?? [1, 1];
  const e = add(s, mul(fromDown(pose.deg[0], facing), upper * k1));
  const w = add(e, mul(fromDown(pose.deg[1], facing), fore * k2));
  const d2 = unit(sub(w, e));
  const thumb = (pose.flipThumb ? -thumbBase : thumbBase) as Facing;
  return { side, s, e, w, grip: add(w, mul(d2, PALM)), dir: angleOf(e, w) + (pose.turn ?? 0), hand: pose.hand, thumb, ratio: [k1, k2] };
}

function solveLeg(model: BodyModel, side: Side, h: V, pose: LegPose, facing: Facing): LegJoints {
  const { thigh, shin, ankle } = model.leg;
  const [k1, k2] = pose.len ?? [1, 1];
  const k = add(h, mul(fromDown(pose.deg[0], facing), thigh * k1));
  const a = add(k, mul(fromDown(pose.deg[1], facing), shin * k2));
  const foot = pose.foot ?? 0;
  const heel = add(a, rotate([-facing * 6, ankle], facing * foot));
  const toe = add(a, rotate([facing * 16, ankle], facing * foot));
  return { side, h, k, a, foot, toe: facing, sole: Math.max(heel[1], toe[1]), ratio: [k1, k2] };
}

export const SEAT_DROP = 8;

function sideFacing(view: View, side: Side, facing: Facing): Facing {
  if (view === "front" || view === "back") return (side === "near" ? facing : -facing) as Facing;
  return facing;
}

export function solve(model: BodyModel, pose: Pose): Skeleton {
  const first = solveAt(model, pose, pose.pelvis);
  if (pose.contact.kind === "ground") {
    const sole = Math.max(first.legs.near.sole, first.legs.far.sole);
    return solveAt(model, pose, [pose.pelvis[0], pose.pelvis[1] - sole]);
  }
  if (pose.contact.kind === "seat") return solveAt(model, pose, [pose.pelvis[0], pose.contact.y - SEAT_DROP]);
  return first;
}

function solveAt(model: BodyModel, pose: Pose, pelvis: V): Skeleton {
  const facing: Facing = pose.facing ?? 1;
  const lean = pose.lean ?? 0;
  const shape = model.views[pose.view];
  const { up, across } = frameOf(facing, lean);
  const flat: V = [facing, 0];
  const neck = add(add(pelvis, mul(up, model.torso)), mul(across, shape.neck));
  const at = (origin: V, [x, drop]: V) => add(add(origin, mul(across, x)), mul(up, -drop));
  const atHip = (origin: V, [x, drop]: V) => add(add(origin, mul(flat, x)), [0, drop]);
  const shoulder = { near: at(neck, shape.shoulder.near), far: at(neck, shape.shoulder.far) };
  const hip = { near: atHip(pelvis, shape.hip.near), far: atHip(pelvis, shape.hip.far) };
  const headView = pose.head?.view ?? pose.view;
  const native = headView === "profile" || headView === "threeQuarter";
  const headFacing = (pose.head?.back ? -facing : facing) as Facing;
  return {
    view: pose.view,
    facing,
    pelvis,
    neck,
    up,
    across,
    lean,
    chest: { back: at(neck, [shape.chest[0], -4]), front: at(neck, [shape.chest[1], -4]) },
    hem: { back: atHip(pelvis, [shape.hem[0], -3]), front: atHip(pelvis, [shape.hem[1], -3]) },
    arms: {
      near: solveArm(model, "near", shoulder.near, pose.near.arm, sideFacing(pose.view, "near", facing)),
      far: solveArm(model, "far", shoulder.far, pose.far.arm, sideFacing(pose.view, "far", facing)),
    },
    legs: {
      near: solveLeg(model, "near", hip.near, pose.near.leg, sideFacing(pose.view, "near", facing)),
      far: solveLeg(model, "far", hip.far, pose.far.leg, sideFacing(pose.view, "far", facing)),
    },
    head: { at: neck, rotate: facing * ((pose.head?.tilt ?? 0) + lean * 0.35), view: headView, flip: native && headFacing === -1, facing: headFacing },
  };
}

export function armBend(arm: ArmJoints) {
  return bendOf(sub(arm.e, arm.s), sub(arm.w, arm.e));
}

export function legBend(leg: LegJoints) {
  return bendOf(sub(leg.k, leg.h), sub(leg.a, leg.k));
}
