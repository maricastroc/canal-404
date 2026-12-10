import type { CartId } from "./carts";
import type { CourseId } from "./course";
import { RACE_SLOTS } from "./score";
import type { RivalFita, RivalSlot } from "./tapes";

export const FORM_RUNS = 5;

export const RIVAL_SPREAD = 0.4;

const slowest = (time: number) => ({ deco: time, bruno: time, lina: time, mila: time });

export const RIVAL_FLOOR: Readonly<Record<CourseId, Readonly<Record<CartId, number>>>> = {
  arlindo: slowest(105.7),
  feira: slowest(118.8),
  antena: slowest(137.1),
  arraia: slowest(105.4),
  christmas: slowest(87.3),
};

export const LINA_TOP: Readonly<Record<CourseId, Readonly<Record<CartId, number>>>> = {
  arlindo: { deco: 32.877, bruno: 33.244, lina: 32.381, mila: 33.616 },
  feira: { deco: 34.947, bruno: 35.24, lina: 35.316, mila: 35.867 },
  antena: { deco: 39.537, bruno: 41.669, lina: 40.816, mila: 41.669 },
  arraia: { deco: 35.548, bruno: 34.765, lina: 34.296, mila: 35.548 },
  christmas: { deco: 32.869, bruno: 34.309, lina: 32.673, mila: 33.49 },
};

export function formPace(recent: readonly number[]) {
  const sorted = [...recent].sort((a, b) => a - b);
  const kept = sorted.length >= 3 ? sorted.slice(1, -1) : sorted;
  return kept.reduce((sum, t) => sum + t, 0) / kept.length;
}

function nearest(fitas: readonly RivalFita[], target: number, allow: (time: number) => boolean) {
  let index = -1;
  let gap = Infinity;
  fitas.forEach((f, i) => {
    if (!allow(f.time)) return;
    const d = Math.abs(f.time - target);
    if (d < gap) {
      gap = d;
      index = i;
    }
  });
  return index;
}

type Ladders = Readonly<Record<RivalSlot, readonly RivalFita[]>>;

function rivalBounds(course: CourseId, cart: CartId) {
  const floor = RIVAL_FLOOR[course][cart];
  const top = LINA_TOP[course][cart];
  return {
    lina: (t: number) => t >= top && t <= floor - 2 * RIVAL_SPREAD,
    bruno: (t: number) => t <= floor,
    mila: (t: number) => t <= floor - RIVAL_SPREAD,
  } satisfies Record<RivalSlot, (time: number) => boolean>;
}

export function pickFitas(course: CourseId, cart: CartId, ladders: Ladders, targets: Readonly<Record<RivalSlot, number>>) {
  const any = () => true;
  const bounds = rivalBounds(course, cart);
  let mila = nearest(ladders.mila, targets.mila, bounds.mila);
  if (mila < 0) mila = Math.max(0, nearest(ladders.mila, targets.mila, any));
  const milaTime = ladders.mila[mila].time;
  let lina = nearest(ladders.lina, targets.lina, bounds.lina);
  if (lina < 0) lina = nearest(ladders.lina, targets.lina, any);
  if (ladders.lina[lina].time > milaTime - RIVAL_SPREAD) {
    const ahead = nearest(ladders.lina, targets.lina, (t) => bounds.lina(t) && t <= milaTime - RIVAL_SPREAD);
    if (ahead >= 0) lina = ahead;
  }
  let bruno = nearest(ladders.bruno, targets.bruno, bounds.bruno);
  if (bruno < 0) bruno = nearest(ladders.bruno, targets.bruno, any);
  if (ladders.bruno[bruno].time < milaTime + RIVAL_SPREAD) {
    const behind = nearest(ladders.bruno, targets.bruno, (t) => t >= milaTime + RIVAL_SPREAD && bounds.bruno(t));
    if (behind >= 0) bruno = behind;
  }
  return { lina, bruno, mila } satisfies Record<RivalSlot, number>;
}

export function picksAllowed(course: CourseId, cart: CartId, ladders: Ladders, picks: Readonly<Record<RivalSlot, number>>) {
  const bounds = rivalBounds(course, cart);
  return RACE_SLOTS.every((slot) => {
    const fitas = ladders[slot];
    const fita = fitas[picks[slot]];
    return !!fita && (bounds[slot](fita.time) || !fitas.some((f) => bounds[slot](f.time)));
  });
}
