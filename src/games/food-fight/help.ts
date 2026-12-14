import type { GameRecord } from "@/lib/progress/store";
import { OPENING_ORDER, ROUND_MS, RUNNING_ORDERS, type RunningOrder } from "./config";

export const HELP = {
  flight: 0.5,
  start: 1,
  max: 1.3,
  opening: 0.7,
  ceiling: [1.3, 1.3, 0.6, 0.3],
  win: [0, 0.06, 0.12, 0.22],
  maxDrop: 0.3,
  loss: { early: 0.16, late: 0.06 },
};

export type RoundEnd = { won: boolean; lives: number; timeMs: number };

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

export function startingHelp(record: Pick<GameRecord, "wins" | "bestStars">) {
  if (!record.wins) return HELP.start;
  return clamp(HELP.start - record.wins * HELP.win[2], HELP.ceiling[record.bestStars] ?? HELP.max);
}

export function nextHelp(help: number, round: RoundEnd, bestStars: number) {
  const { early, late } = HELP.loss;
  const step = round.won ? -HELP.win[Math.min(round.lives, HELP.win.length - 1)] : early + (late - early) * Math.min(round.timeMs / ROUND_MS, 1);
  return Math.max(clamp(help + step, HELP.ceiling[bestStars] ?? HELP.max), help - HELP.maxDrop);
}

export function puddingFlight(help: number) {
  return 1 + HELP.flight * help;
}

export function drawOrder(help: number, last: RunningOrder | undefined): RunningOrder {
  if (help >= HELP.opening) return OPENING_ORDER;
  const fresh = RUNNING_ORDERS.filter((order) => order !== last);
  return fresh[Math.floor(Math.random() * fresh.length)];
}
