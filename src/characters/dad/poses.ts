import { arm, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, leg } from "../canon/poses";
import type { Pose } from "../canon/types";

const tall = (pose: Pose): Pose => ({ ...pose, frame: "tall" });

const TUCKED = { deg: [2, 0], len: [0.15, 0.1] } as const;

const dad = (id: string, label: string, body: Omit<Pose, "id" | "label" | "frame">): Pose => ({ ...body, id: `dad-${id}`, label, frame: "tall" });

export const BED_UP = dad("bed-up", "Sentado na cama · frente", {
  view: "front",
  pelvis: [0, -24],
  near: { arm: arm(10, -48, "relaxed"), leg: TUCKED },
  far: { arm: arm(10, -48, "relaxed"), leg: TUCKED },
  contact: { kind: "seat", y: -16 },
  notes: "Assento = colchão. Pernas sob a coberta: o sprite desenha só tronco, cabeça e braços por cima dela.",
});

export const BED_ANGRY = dad("bed-angry", "Bravo na cama · frente", {
  ...BED_UP,
  near: { arm: arm(150, 168, "fist"), leg: TUCKED },
  far: { arm: arm(10, -48, "relaxed"), leg: TUCKED },
});

export const BED_STRETCH = dad("bed-stretch", "Espreguiçando na cama · frente", {
  ...BED_UP,
  near: { arm: arm(10, -48, "relaxed"), leg: TUCKED },
  far: { arm: arm(120, 200, "open"), leg: TUCKED },
});

export const SOFA = dad("sofa", "Sentado no sofá · três quartos", {
  view: "threeQuarter",
  pelvis: [0, -52],
  lean: 2,
  near: { arm: arm(4, 16, "relaxed"), leg: leg(84, 4, 0) },
  far: { arm: arm(2, 12, "relaxed"), leg: leg(82, 2, 0) },
  contact: { kind: "seat", y: -44 },
});

export const DAD_POSES: Pose[] = [tall(IDLE_FRONT), tall(IDLE_THREE_QUARTER), tall(IDLE_PROFILE), tall(IDLE_BACK), BED_UP, BED_ANGRY, BED_STRETCH, SOFA];
