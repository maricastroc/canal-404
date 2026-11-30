import type { CartId } from "./carts";
import type { CourseId } from "./course";
import { RACE_SLOTS } from "./score";
import type { RivalFita, RivalSlot } from "./tapes";

export const FORM_RUNS = 5;

export const RIVAL_SPREAD = 0.4;

export const RIVAL_FLOOR: Readonly<Record<CourseId, Readonly<Record<CartId, number>>>> = {
  arlindo: { deco: 49.5, bruno: 48, lina: 38.4, mila: 43.5 },
  feira: { deco: 50.6, bruno: 48.9, lina: 43.9, mila: 48.2 },
  antena: { deco: 49.6, bruno: 51.2, lina: 46.6, mila: 48.6 },
};

export const LINA_TOP: Readonly<Record<CourseId, Readonly<Record<CartId, number>>>> = {
  arlindo: { deco: 33.918, bruno: 33.997, lina: 32.324, mila: 31.523 },
  feira: { deco: 35.486, bruno: 36.305, lina: 35.475, mila: 34.813 },
  antena: { deco: 40.145, bruno: 40.923, lina: 40.414, mila: 40.145 },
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
