import { BRUNO } from "../bruno/model";
import { turnAround } from "../canon/mirror";
import { arm, ground, IDLE_BACK, leg, STAND } from "../canon/poses";
import type { Expression, Pose } from "../canon/types";

export type BedtimeMood = "calm" | "sneak" | "tense" | "breath" | "scared" | "caught" | "happy" | "relief";
export type BedtimeSprite = { key: string; pose: Pose; expression: Expression; blink?: boolean };

export const BEDTIME_BRUNO = BRUNO;
export const BEDTIME_OUTFIT = "pajama";

export const BEDTIME_FRAME = { x: 4, y: -24, w: 142, h: 244, ground: [75, 210] as const, unit: 1.05 };

export const BEDTIME_FACES: Record<BedtimeMood, Expression> = {
  calm: "neutral",
  sneak: "sneaky",
  tense: "worried",
  breath: "holdingBreath",
  scared: "scared",
  caught: "grimace",
  happy: "celebrating",
  relief: "relieved",
};

const MOODS = Object.keys(BEDTIME_FACES) as BedtimeMood[];
const BLINKS: readonly BedtimeMood[] = ["calm", "sneak", "tense", "scared"];

const FRONT: Pose = {
  id: "bedtime-front",
  label: "Madrugada · frente",
  view: "front",
  pelvis: STAND,
  near: { arm: arm(12, -98, "hold"), leg: leg(2, 0) },
  far: { arm: arm(12, 4), leg: leg(2, 0) },
  hold: [{ prop: "notebook", side: "near", angle: 180 }],
  contact: ground,
};

const SIDE: Pose = {
  id: "bedtime-side",
  label: "Madrugada · perfil",
  view: "profile",
  pelvis: STAND,
  near: { arm: arm(-8, 10), leg: leg(8, 0) },
  far: { arm: arm(14, 78, "hold"), leg: leg(-6, -2) },
  hold: [{ prop: "notebook", side: "far", angle: -6 }],
  contact: ground,
};

const BACK: Pose = { ...IDLE_BACK, id: "bedtime-back", label: "Madrugada · costas" };

const TIPTOE: Pose = {
  id: "bedtime-tiptoe",
  label: "Madrugada · na ponta dos pés",
  view: "profile",
  pelvis: [0, -58],
  lean: 10,
  head: { tilt: -4 },
  near: { arm: arm(40, 150), leg: leg(78, -8, 30) },
  far: { arm: arm(20, 90, "hold"), leg: leg(-12, -40, 40) },
  hold: [{ prop: "notebook", side: "far", angle: -6 }],
  contact: ground,
};

const withTape = (id: string, a: number, b: number): Pose => ({ ...FRONT, id: `bedtime-${id}`, label: `Madrugada · ${id}`, far: { arm: arm(a, b, "grip"), leg: leg(2, 0) } });

export const BEDTIME_TAPE_HOLDERS = ["bruno-ending-night", "bruno-ending-morning"] as const;

const SIDE_LEFT = turnAround(SIDE);

export const BEDTIME_SPRITES: BedtimeSprite[] = [
  ...MOODS.flatMap((mood) => [
    { key: `bruno-front-${mood}`, pose: FRONT, expression: BEDTIME_FACES[mood] },
    { key: `bruno-side-${mood}`, pose: SIDE, expression: BEDTIME_FACES[mood] },
    { key: `bruno-side-${mood}-l`, pose: SIDE_LEFT, expression: BEDTIME_FACES[mood] },
  ]),
  ...BLINKS.map((mood) => ({ key: `bruno-front-${mood}-blink`, pose: FRONT, expression: BEDTIME_FACES[mood], blink: true })),
  { key: "bruno-back", pose: BACK, expression: "neutral" },
  { key: "bruno-ending-night", pose: withTape("ending-night", 24, 50), expression: "relieved" },
  { key: "bruno-ending-morning", pose: withTape("ending-morning", 34, 120), expression: "celebrating" },
];

export type BedtimeScene = { pose: Pose; expression: Expression };

const sprite = (key: string): BedtimeScene => {
  const spec = BEDTIME_SPRITES.find((s) => s.key === key)!;
  return { pose: spec.pose, expression: spec.expression };
};

export const BEDTIME_SCENES = {
  cover: { pose: TIPTOE, expression: "worried" },
  cardPlan: sprite("bruno-side-sneak"),
  cardQuiet: sprite("bruno-side-tense"),
  cardTarget: sprite("bruno-front-happy"),
  castIntro: sprite("bruno-front-sneak"),
  castWin: sprite("bruno-front-happy"),
  castLose: sprite("bruno-front-caught"),
} satisfies Record<string, BedtimeScene>;
