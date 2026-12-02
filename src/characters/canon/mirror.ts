import type { Facing, Pose, Side } from "./types";

const other = (s: Side): Side => (s === "near" ? "far" : "near");

export function turnAround(pose: Pose): Pose {
  const facing = -(pose.facing ?? 1) as Facing;
  if (pose.view === "front" || pose.view === "back") return { ...pose, id: `${pose.id}-turned`, facing };
  return {
    ...pose,
    id: `${pose.id}-turned`,
    facing,
    near: pose.far,
    far: pose.near,
    hold: pose.hold?.map((h) => ({ ...h, side: other(h.side) })),
    layers: undefined,
  };
}
