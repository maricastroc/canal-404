import { BRUNO } from "../bruno/model";
import { GRIP_POINT } from "../canon/Hand";
import { FLASHLIGHT_LENS } from "../canon/props";
import { solve } from "../canon/skeleton";
import { add, dir, mul, rotate, type V } from "../canon/vec";
import { DAD } from "../dad/model";
import { BED_ANGRY, BED_STRETCH, BED_UP, SOFA } from "../dad/poses";
import { GRANDMA } from "../grandma/model";
import { PATROL_FRONT, PATROL_SIDE, SHOCK_FRONT, SHOCK_SIDE, WALK_BACK } from "../grandma/poses";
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

const scene = (id: string, label: string, body: Omit<Pose, "id" | "label" | "contact">): Pose => ({ id: `bedtime-${id}`, label: `Madrugada · ${label}`, contact: ground, ...body });

const COVER_SNEAK = scene("cover-sneak", "capa, fita na mão olhando para trás", {
  view: "profile",
  pelvis: [0, -57],
  lean: 13,
  head: { tilt: -6, back: true, view: "threeQuarter" },
  near: { arm: arm(2, 118, "hold"), leg: leg(26, -14, 24) },
  far: { arm: arm(-34, 24, "open"), leg: leg(-18, -34, 28) },
  hold: [{ prop: "vhs", side: "near", angle: -22 }],
});

const CARD_PLAN = scene("card-plan", "planejando", {
  view: "threeQuarter",
  pelvis: STAND,
  lean: 2,
  head: { tilt: 4 },
  near: { arm: arm(40, 165, "open"), leg: leg(-3, 0) },
  far: { arm: arm(18, 96, "hold"), leg: leg(4, 1) },
  hold: [{ prop: "notebook", side: "far", angle: -20 }],
});

const CARD_QUIET = scene("card-quiet", "pisando com cuidado", {
  view: "profile",
  pelvis: [0, -60],
  lean: -4,
  head: { tilt: 9 },
  near: { arm: arm(60, 96, "open"), leg: leg(30, -6, 24) },
  far: { arm: arm(-60, -40, "open"), leg: leg(-14, -30, 30) },
});

const CARD_TARGET = scene("card-target", "missão cumprida", {
  view: "front",
  pelvis: STAND,
  head: { tilt: -3 },
  near: { arm: arm(14, -110, "hold"), leg: leg(4, 0) },
  far: { arm: arm(20, 152, "fist"), leg: leg(4, 0) },
  hold: [{ prop: "vhs", side: "near", angle: 180 }],
});

export const BEDTIME_SCENES = {
  cover: { pose: COVER_SNEAK, expression: "worried" },
  cardPlan: { pose: CARD_PLAN, expression: "sneaky" },
  cardQuiet: { pose: CARD_QUIET, expression: "worried" },
  cardTarget: { pose: CARD_TARGET, expression: "satisfied" },
  castIntro: sprite("bruno-front-sneak"),
  castWin: sprite("bruno-front-happy"),
  castLose: sprite("bruno-front-caught"),
} satisfies Record<string, BedtimeScene>;

export const BEDTIME_GRANDMA = GRANDMA;

const COVER_GRANDMA: Pose = {
  ...PATROL_SIDE,
  id: "bedtime-grandma-cover",
  label: "Madrugada · Vó procurando o barulho",
  lean: 14,
  head: { tilt: -8 },
  near: { arm: arm(66, 124, "grip"), leg: leg(18, 2) },
  far: { arm: arm(-50, 40), leg: leg(-12, -10, 10) },
  hold: [{ prop: "flashlight", side: "near", angle: 30 }],
};

const CARD_GRANDMA: Pose = {
  ...PATROL_SIDE,
  id: "bedtime-grandma-card",
  label: "Madrugada · Vó na ronda",
  facing: -1,
  lean: 6,
  head: { tilt: -4 },
  near: { arm: arm(40, 70, "grip"), leg: leg(16, 4) },
  far: { arm: arm(-40, 30), leg: leg(-12, -10, 8) },
  hold: [{ prop: "flashlight", side: "near", angle: 76 }],
};

export const GRANDMA_SCENES = {
  cover: { pose: COVER_GRANDMA, expression: "suspicious" },
  cardPlan: { pose: CARD_GRANDMA, expression: "neutral" },
  castIntro: { pose: PATROL_FRONT, expression: "neutral" },
} satisfies Record<string, BedtimeScene>;

export const GRAN_UNIT = 0.7085;

export type GranMood = "walk" | "alert" | "shock";

const GRAN_FACES: Record<GranMood, Expression> = { walk: "neutral", alert: "surprised", shock: "scared" };
const GRAN_SIDE: Record<GranMood, Pose> = { walk: PATROL_SIDE, alert: PATROL_SIDE, shock: SHOCK_SIDE };
const GRAN_FRONT: Record<GranMood, Pose> = { walk: PATROL_FRONT, alert: PATROL_FRONT, shock: SHOCK_FRONT };

export const GRAN_SPRITES: BedtimeSprite[] = [
  ...(Object.keys(GRAN_FACES) as GranMood[]).flatMap((mood) => [
    { key: `gran-front-${mood}`, pose: GRAN_FRONT[mood], expression: GRAN_FACES[mood] },
    { key: `gran-side-${mood}`, pose: GRAN_SIDE[mood], expression: GRAN_FACES[mood] },
    { key: `gran-side-${mood}-l`, pose: turnAround(GRAN_SIDE[mood]), expression: GRAN_FACES[mood] },
  ]),
  { key: "gran-back", pose: WALK_BACK, expression: "neutral" },
];

export const GRAN_LENS_POSES = { walk: { front: PATROL_FRONT, side: PATROL_SIDE }, shock: { front: SHOCK_FRONT, side: SHOCK_SIDE } } as const;

export function flashlightLens(pose: Pose): V {
  const hold = pose.hold?.find((h) => h.prop === "flashlight");
  if (!hold) return [0, 0];
  const sk = solve(GRANDMA.body, pose);
  const a = sk.arms[hold.side];
  const angle = sk.facing === 1 ? hold.angle : 180 - hold.angle;
  return add(add(a.w, mul(dir(a.dir), GRIP_POINT[0])), rotate([FLASHLIGHT_LENS, 0], angle));
}

export const BEDTIME_DAD = DAD;

export const DAD_BED_UNIT = 0.5526;
export const DAD_SEAT_UNIT = 0.6908;

export type DadLook = "up" | "right" | "down" | "left";
export type DadSprite = { key: string; place: "lying" | "bed" | "seat"; pose: Pose; expression: Expression; look?: V };

const STARTLED_LOOK: Record<DadLook, V> = { up: [0, -4], right: [6, 0], down: [0, 4], left: [-6, 0] };
const SIDE_EYE: Record<DadLook, V> = { up: [0, -3], right: [6, 1], down: [0, 4], left: [-6, 1] };

const SOFA_DOZE: Pose = { ...SOFA, id: "dad-sofa-doze", label: "Cochilando no sofá · três quartos", head: { tilt: 14 } };
const SOFA_STIR: Pose = { ...SOFA, id: "dad-sofa-stir", label: "Mexendo no sofá · três quartos", head: { tilt: 7 } };
const SOFA_ANGRY: Pose = { ...SOFA, id: "dad-sofa-angry", label: "Bravo no sofá · três quartos", far: { ...SOFA.far, arm: BED_ANGRY.near.arm } };
const SOFA_STRETCH: Pose = { ...SOFA, id: "dad-sofa-stretch", label: "Espreguiçando no sofá · três quartos", far: { ...SOFA.far, arm: BED_STRETCH.far.arm } };

const LOOKS = Object.keys(STARTLED_LOOK) as DadLook[];

export const DAD_SPRITES: DadSprite[] = [
  { key: "dad-bed-sleep", place: "lying", pose: BED_UP, expression: "asleep" },
  { key: "dad-bed-stir", place: "lying", pose: BED_UP, expression: "tired" },
  { key: "dad-bed-sleepy", place: "bed", pose: BED_STRETCH, expression: "yawning" },
  { key: "dad-bed-angry", place: "bed", pose: BED_ANGRY, expression: "angry" },
  ...LOOKS.flatMap((look): DadSprite[] => [
    { key: `dad-bed-startled-${look}`, place: "bed", pose: BED_UP, expression: "surprised", look: STARTLED_LOOK[look] },
    { key: `dad-bed-suspicious-${look}`, place: "bed", pose: BED_UP, expression: "suspicious", look: SIDE_EYE[look] },
  ]),
  { key: "dad-seat-sleep", place: "seat", pose: SOFA_DOZE, expression: "asleep" },
  { key: "dad-seat-stir", place: "seat", pose: SOFA_STIR, expression: "tired" },
  { key: "dad-seat-sleepy", place: "seat", pose: SOFA_STRETCH, expression: "yawning" },
  { key: "dad-seat-angry", place: "seat", pose: SOFA_ANGRY, expression: "angry" },
  ...LOOKS.flatMap((look): DadSprite[] => [
    { key: `dad-seat-startled-${look}`, place: "seat", pose: SOFA, expression: "surprised", look: STARTLED_LOOK[look] },
    { key: `dad-seat-suspicious-${look}`, place: "seat", pose: SOFA, expression: "suspicious", look: SIDE_EYE[look] },
  ]),
];
