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

const SPRAWL = { deg: [62, -2], len: [0.62, 1], foot: 0 } as const;

export const SOFA = dad("sofa", "Sentado no sofá · frente", {
  view: "front",
  pelvis: [0, -60],
  near: { arm: arm(14, 6, "relaxed"), leg: SPRAWL },
  far: { arm: arm(14, 6, "relaxed"), leg: SPRAWL },
  contact: { kind: "seat", y: -52 },
  notes: "De frente, afundado no assento: coxas encurtadas vindo para a câmera, joelhos abertos, canelas até o chão e mãos no assento.",
});

export const SOFA_NAP = dad("sofa-nap", "Cochilando no sofá · frente", {
  ...SOFA,
  near: { arm: { reach: [6, -92], bend: -1, hand: "relaxed" }, leg: SPRAWL },
  far: { arm: { reach: [-6, -92], bend: 1, hand: "relaxed" }, leg: SPRAWL },
});

export const DAD_POSES: Pose[] = [tall(IDLE_FRONT), tall(IDLE_THREE_QUARTER), tall(IDLE_PROFILE), tall(IDLE_BACK), BED_UP, BED_ANGRY, BED_STRETCH, SOFA, SOFA_NAP];
