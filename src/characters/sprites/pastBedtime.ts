import { BRUNO } from "../bruno/model";
import { GRIP_POINT } from "../canon/Hand";
import { FLASHLIGHT_LENS } from "../canon/props";
import { solve } from "../canon/skeleton";
import { add, dir, mul, rotate, type V } from "../canon/vec";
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

const TIPTOE: Pose = {
  id: "bedtime-tiptoe",
  label: "Madrugada · na ponta dos pés",
  view: "profile",
  pelvis: [0, -59],
  lean: 7,
  head: { tilt: -2 },
  near: { arm: arm(10, 96), leg: leg(24, -16, 34) },
  far: { arm: arm(16, 86, "hold"), leg: leg(-12, -26, 44) },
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

export const BEDTIME_GRANDMA = GRANDMA;

const COVER_GRANDMA: Pose = { ...PATROL_SIDE, id: "bedtime-grandma-cover", near: { ...PATROL_SIDE.near, arm: arm(14, 18, "grip") }, hold: [{ prop: "flashlight", side: "near", angle: 20 }] };

export const GRANDMA_SCENES = {
  cover: { pose: COVER_GRANDMA, expression: "surprised" },
  cardPlan: { pose: PATROL_FRONT, expression: "neutral" },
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
