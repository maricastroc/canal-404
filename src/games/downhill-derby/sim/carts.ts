export type CartId = "deco" | "bruno" | "lina" | "mila";

export const CART_IDS: readonly CartId[] = ["deco", "bruno", "lina", "mila"];

export function isCart(value: unknown): value is CartId {
  return typeof value === "string" && (CART_IDS as readonly string[]).includes(value);
}

export type CartRules = {
  crashTime: number;
  crashLoss: number;
  drag: number;
  rolling: number;
  pop: number;
  perfectTol: number;
  spin: number;
  rightSelf: number;
  floor: number;
  fanPush: number;
  hitLoss: number;
  puddle: number;
  bumpy: boolean;
  jumpLine: boolean;
  tuck: number;
};

export const NEUTRAL_RULES: Readonly<CartRules> = Object.freeze({
  crashTime: 1,
  crashLoss: 1,
  drag: 1,
  rolling: 1,
  pop: 1,
  perfectTol: 0,
  spin: 1,
  rightSelf: 0,
  floor: 0,
  fanPush: 0,
  hitLoss: 1,
  puddle: -380,
  bumpy: false,
  jumpLine: false,
  tuck: 0,
});

export const CART_RULES: Readonly<Record<CartId, Readonly<CartRules>>> = Object.freeze({
  deco: Object.freeze({ ...NEUTRAL_RULES, drag: 0.95, spin: 0.7 }),
  bruno: Object.freeze({ ...NEUTRAL_RULES, rolling: 1.15, perfectTol: 10, rightSelf: 220, crashTime: 0.6, crashLoss: 0.3, jumpLine: true, tuck: 0.45 }),
  lina: Object.freeze({ ...NEUTRAL_RULES, drag: 1.08, floor: 600, fanPush: 200, hitLoss: 0.6 }),
  mila: Object.freeze({ ...NEUTRAL_RULES, drag: 1.05, rolling: 0.6, pop: 1.08, perfectTol: -6, spin: 1.5, puddle: 300, bumpy: true, hitLoss: 1.3 }),
});

export const RIVAL_RULES: Readonly<Record<CartId, Readonly<CartRules>>> = Object.freeze({
  deco: Object.freeze({ ...NEUTRAL_RULES, crashTime: 0.6 }),
  bruno: Object.freeze({ ...NEUTRAL_RULES, drag: 1.03, pop: 0.95, perfectTol: 4, rightSelf: 120, jumpLine: true }),
  lina: Object.freeze({ ...NEUTRAL_RULES, drag: 1.04, pop: 0.97, spin: 0.65, floor: 800, fanPush: 120, hitLoss: 0.6 }),
  mila: Object.freeze({ ...NEUTRAL_RULES, drag: 1.05, rolling: 0.6, pop: 1.08, perfectTol: -6, spin: 1.5, puddle: 520, bumpy: true }),
});

export type CartBars = { speed: number; accel: number; tricks: number; control: number };

export const CART_BARS: Readonly<Record<CartId, Readonly<CartBars>>> = Object.freeze({
  deco: Object.freeze({ speed: 5, accel: 3, tricks: 2, control: 3 }),
  bruno: Object.freeze({ speed: 3, accel: 2, tricks: 3, control: 5 }),
  lina: Object.freeze({ speed: 2, accel: 5, tricks: 3, control: 3 }),
  mila: Object.freeze({ speed: 3, accel: 3, tricks: 5, control: 2 }),
});

export const UNLOCKS: Readonly<Record<CartId, { course: "arlindo" | "feira" | "antena"; beat: CartId } | null>> = Object.freeze({
  deco: null,
  bruno: null,
  lina: { course: "feira", beat: "lina" },
  mila: { course: "antena", beat: "mila" },
});
