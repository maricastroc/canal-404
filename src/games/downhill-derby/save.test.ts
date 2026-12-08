import { describe, expect, it } from "vitest";
import { addWin, christmasKeepsake, emptySave, isMaster, loadSave, MASTER_TOTAL, masterCount, SAVE_KEY, settleCard, writeSave } from "./save";
import { CART_IDS } from "./sim/carts";
import { MASTER_COURSES } from "./sim/score";

const backups = () => Object.keys(window.localStorage).filter((k) => k.startsWith(`${SAVE_KEY}:backup:`));

describe("Ladeira Abaixo save", () => {

  it("keeps one Christmas card race, replaced only by a better place or the same place faster", () => {
    const save = emptySave();
    expect(settleCard(save, { time: 37.9, place: 4, cart: "deco", at: 1 })).toBe("new");
    expect(settleCard(save, { time: 38.5, place: 4, cart: "deco", at: 2 })).toBe("same");
    expect(settleCard(save, { time: 37.1, place: 4, cart: "lina", at: 3 })).toBe("updated");
    expect(settleCard(save, { time: 36.2, place: 2, cart: "deco", at: 4 })).toBe("updated");
    expect(settleCard(save, { time: 34.2, place: 3, cart: "mila", at: 5 })).toBe("same");
    expect(settleCard(save, { time: 35.8, place: 2, cart: "bruno", at: 6 })).toBe("updated");
    expect(save.christmasCard).toEqual({ time: 35.8, place: 2, cart: "bruno", at: 6 });
    writeSave(save);
    expect(loadSave().christmasCard).toEqual({ time: 35.8, place: 2, cart: "bruno", at: 6 });
    expect(christmasKeepsake(loadSave())).toEqual({ id: "christmas-card", card: { who: "bruno", place: 2, time: 35.8 }, pending: false });
  });

  it("drops a broken Christmas card and marks earlier finishers as pending", () => {
    for (const christmasCard of [{ time: 34, place: 0, cart: "deco" }, { time: 34, place: 2.5, cart: "deco" }, { time: -1, place: 1, cart: "deco" }, { time: 34, place: 1, cart: "skate" }, "x"]) {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, christmasCard }));
      expect(loadSave().christmasCard).toBeUndefined();
    }
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, tracks: { christmas: { time: 37.9, show: 125 } } }));
    expect(christmasKeepsake(loadSave())).toEqual({ id: "christmas-card", card: null, pending: true });
  });
  it("saves and loads the garage, the track records, the wins and the track goals", () => {
    const save = { cart: "lina" as const, ghost: true, unlocked: ["lina" as const], reveal: "lina" as const, tracks: { feira: { time: 36.5, show: 8200, splits: [3.1, 4.2, Number.NaN] } }, wins: { feira: { deco: 3, lina: 1 } }, feats: { feira: ["awnings" as const] }, champions: { arlindo: ["deco" as const, "lina" as const] } };
    writeSave(save);
    expect(loadSave()).toEqual(save);
  });

  it("keeps a copy of a save it cannot read and starts empty without erasing it", () => {
    const future = JSON.stringify({ version: 2, cart: "mila" });
    window.localStorage.setItem(SAVE_KEY, future);
    expect(loadSave()).toEqual(emptySave());
    expect(backups().map((k) => window.localStorage.getItem(k))).toEqual([future]);
    expect(window.localStorage.getItem(SAVE_KEY)).toBe(future);
    window.localStorage.setItem(SAVE_KEY, "{");
    expect(loadSave()).toEqual(emptySave());
    expect(backups()).toHaveLength(2);
  });

  it("drops unknown values and never hands out a locked cart", () => {
    window.localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 1,
        cart: "mila",
        ghost: "yes",
        unlocked: ["deco", "skate", "lina"],
        tracks: { arlindo: { time: -3, show: 10 }, feira: { time: 40, show: -5, splits: "x" }, test: { time: 30 } },
        wins: { arlindo: { deco: -2, skate: 4 }, antena: { bruno: 2.7, mila: "3" }, test: { deco: 9 } },
        feats: { arlindo: ["loop", "gnome", "gnome"], feira: "awnings", test: ["gnome"] },
        champions: { antena: ["skate", "mila"], feira: [] },
      }),
    );
    expect(loadSave()).toEqual({ cart: "deco", ghost: false, unlocked: ["lina"], tracks: { feira: { time: 40, show: 0, splits: [] } }, wins: { antena: { bruno: 2 } }, feats: { arlindo: ["gnome"] }, champions: { antena: ["mila"] } });
  });

  it("keeps the Hill Master on the twelve wins of the three original tracks", () => {
    const save = emptySave();
    for (const cart of CART_IDS) addWin(save, "arraia", cart);
    expect(MASTER_TOTAL).toBe(12);
    expect(masterCount(save)).toBe(0);
    for (const course of MASTER_COURSES) for (const cart of CART_IDS) addWin(save, course, cart);
    expect(isMaster(save)).toBe(true);
  });
});
