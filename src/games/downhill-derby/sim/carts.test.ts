import { describe, expect, it } from "vitest";
import { CART_BARS, CART_IDS, CART_RULES, type CartBars, type CartId } from "./carts";

const BARS: (keyof CartBars)[] = ["speed", "accel", "tricks", "control"];

const holder = (bar: keyof CartBars, value: number) => CART_IDS.filter((cart) => CART_BARS[cart][bar] === value);

const most = (score: (cart: CartId) => number) => [...CART_IDS].sort((a, b) => score(b) - score(a))[0];

describe("garage bars", () => {
  it("give each cart one 5 and one 2, and each bar to a single 5", () => {
    for (const cart of CART_IDS) {
      const values = BARS.map((bar) => CART_BARS[cart][bar]);
      expect(values.filter((v) => v === 5)).toHaveLength(1);
      expect(values.filter((v) => v === 2)).toHaveLength(1);
    }
    for (const bar of BARS) expect(holder(bar, 5)).toHaveLength(1);
  });

  it("match the cart rules", () => {
    const r = CART_RULES;
    expect(holder("speed", 5)).toEqual([most((c) => -r[c].drag)]);
    expect(holder("speed", 2)).toEqual([most((c) => r[c].drag)]);
    expect(holder("accel", 5)).toEqual([most((c) => r[c].fanPush)]);
    expect(holder("accel", 2)).toEqual([most((c) => r[c].rolling)]);
    expect(holder("tricks", 5)).toEqual([most((c) => r[c].pop * r[c].spin)]);
    expect(holder("tricks", 2)).toEqual([most((c) => -r[c].spin)]);
    expect(holder("control", 5)).toEqual([most((c) => r[c].perfectTol)]);
    expect(holder("control", 2)).toEqual([most((c) => -r[c].perfectTol)]);
  });
});
