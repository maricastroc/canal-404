import type { MatchFactory } from "./match";

const ROUND_MS = Number(process.env.TEMPORARY_ROUND_MS) || 5000;

export const createTemporaryRunner: MatchFactory = (output) => {
  let endsAt = Infinity;
  let clock = 0;
  let order: number[] = [];
  return {
    start(seats, seed, now) {
      endsAt = now + ROUND_MS;
      clock = now;
      let state = seed >>> 0 || 1;
      const next = () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 2 ** 32;
      };
      order = seats.map((_, index) => index);
      for (let i = order.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      output.broadcast({ temporary: true, endsAt });
    },
    input() {},
    presence() {},
    tick(now) {
      clock = now;
    },
    over() {
      return clock >= endsAt;
    },
    places() {
      return [...order];
    },
  };
};
