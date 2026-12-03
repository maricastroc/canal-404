import { arm, ground, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, leg, STAND } from "../canon/poses";
import type { Hold, Pose } from "../canon/types";

const tall = (pose: Pose): Pose => ({ ...pose, frame: "tall" });
const torch = (side: "near" | "far", angle: number): Hold[] => [{ prop: "flashlight", side, angle }];

const gran = (id: string, label: string, body: Omit<Pose, "id" | "label" | "contact" | "frame" | "pelvis"> & Partial<Pick<Pose, "pelvis">>): Pose => ({
  id: `grandma-${id}`,
  label,
  pelvis: STAND,
  contact: ground,
  frame: "tall",
  ...body,
});

export const PATROL_FRONT = gran("patrol-front", "Ronda · frente", {
  view: "front",
  near: { arm: arm(18, -62, "grip"), leg: leg(3, 0) },
  far: { arm: arm(16, -60, "fist"), leg: leg(3, 0) },
  hold: torch("near", 96),
});

export const PATROL_SIDE = gran("patrol-side", "Ronda · perfil", {
  view: "profile",
  lean: 4,
  near: { arm: arm(20, 30, "grip"), leg: leg(14, 2) },
  far: { arm: arm(8, 30), leg: leg(-10, -6) },
  hold: torch("near", 0),
});

export const ALERT_SIDE = gran("alert-side", "Alerta · perfil", {
  view: "profile",
  lean: -2,
  head: { tilt: -4 },
  near: { arm: arm(70, 140, "grip"), leg: leg(10, 0) },
  far: { arm: arm(30, 150, "open"), leg: leg(-8, -4) },
  hold: torch("near", 4),
});

export const SHOCK_FRONT = gran("shock-front", "Susto · frente", {
  view: "front",
  head: { tilt: -3 },
  near: { arm: arm(140, 160, "grip"), leg: leg(6, 0) },
  far: { arm: arm(140, 160, "open"), leg: leg(6, 0) },
  hold: torch("near", -10),
});

export const SHOCK_SIDE = gran("shock-side", "Susto · perfil", {
  view: "profile",
  lean: -6,
  head: { tilt: -6 },
  near: { arm: arm(150, 170, "grip"), leg: leg(8, 0) },
  far: { arm: arm(130, 160, "open"), leg: leg(-8, -4) },
  hold: torch("near", 80),
});

export const WALK_BACK = gran("walk-back", "Ronda · costas", {
  view: "back",
  near: { arm: arm(16, 40), leg: leg(3, 0) },
  far: { arm: arm(16, 40), leg: leg(3, 0) },
});

export const GRANDMA_POSES: Pose[] = [tall(IDLE_FRONT), tall(IDLE_THREE_QUARTER), tall(IDLE_PROFILE), tall(IDLE_BACK), PATROL_FRONT, PATROL_SIDE, ALERT_SIDE, SHOCK_FRONT, SHOCK_SIDE, WALK_BACK];
