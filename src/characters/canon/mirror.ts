import type { ArmPose, Facing, Pose, Side } from "./types";
import type { V } from "./vec";

const other = (s: Side): Side => (s === "near" ? "far" : "near");

function turnArm(arm: ArmPose, flip: (p: V) => V): ArmPose {
  return "reach" in arm ? { ...arm, reach: flip(arm.reach), bend: (-arm.bend) as 1 | -1 } : arm;
}

export function turnAround(pose: Pose): Pose {
  const facing = -(pose.facing ?? 1) as Facing;
  const flip = ([x, y]: V): V => [2 * pose.pelvis[0] - x, y];
  const items = pose.items?.map((i) => ({ ...i, at: flip(i.at) }));
  if (pose.view === "front" || pose.view === "back") {
    return { ...pose, id: `${pose.id}-turned`, facing, items, near: { ...pose.near, arm: turnArm(pose.near.arm, flip) }, far: { ...pose.far, arm: turnArm(pose.far.arm, flip) } };
  }
  const touchesScene = Boolean(pose.items?.length) || "reach" in pose.near.arm || "reach" in pose.far.arm;
  if (touchesScene || !pose.hold?.length) {
    return {
      ...pose,
      id: `${pose.id}-turned`,
      facing,
      near: { ...pose.near, arm: turnArm(pose.near.arm, flip) },
      far: { ...pose.far, arm: turnArm(pose.far.arm, flip) },
      items,
    };
  }
  return {
    ...pose,
    id: `${pose.id}-turned`,
    facing,
    near: { ...pose.far, arm: turnArm(pose.far.arm, flip) },
    far: { ...pose.near, arm: turnArm(pose.near.arm, flip) },
    hold: pose.hold?.map((h) => ({ ...h, side: other(h.side) })),
    items,
    layers: undefined,
  };
}
