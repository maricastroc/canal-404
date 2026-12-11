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

export type PaceAnchor = { idle: number; crouch: number; par: number };

export const PACE_ANCHORS: Readonly<Record<CourseId, Readonly<Record<CartId, PaceAnchor>>>> = {
  arlindo: { deco: { idle: 55.95, crouch: 43.78, par: 40.4 }, bruno: { idle: 51.77, crouch: 44.54, par: 40 }, lina: { idle: 53.43, crouch: 41.58, par: 40.2 }, mila: { idle: 55.18, crouch: 44.39, par: 40.4 } },
  feira: { deco: { idle: 62.85, crouch: 49.13, par: 44.2 }, bruno: { idle: 57.13, crouch: 50.47, par: 44.1 }, lina: { idle: 59.74, crouch: 47.22, par: 44.1 }, mila: { idle: 62.18, crouch: 50.61, par: 44.1 } },
  antena: { deco: { idle: 70.7, crouch: 48.1, par: 46.8 }, bruno: { idle: 64.37, crouch: 49.61, par: 47.3 }, lina: { idle: 67.49, crouch: 48.12, par: 47.7 }, mila: { idle: 69.2, crouch: 49.14, par: 47.2 } },
  arraia: { deco: { idle: 55.46, crouch: 46.42, par: 41.5 }, bruno: { idle: 50.31, crouch: 45.63, par: 41 }, lina: { idle: 53.57, crouch: 44.86, par: 41.7 }, mila: { idle: 60.98, crouch: 50.38, par: 44.6 } },
  christmas: { deco: { idle: 49.85, crouch: 36.67, par: 35.6 }, bruno: { idle: 45.49, crouch: 37.84, par: 35.7 }, lina: { idle: 48.55, crouch: 36.16, par: 36 }, mila: { idle: 48.57, crouch: 37.26, par: 35.2 } },
};

export const FIRST_SKILL: Readonly<Record<RivalSlot, number>> = { lina: 0, bruno: 1, mila: 0.85 };

export const RIVAL_PACE: Readonly<Record<RivalSlot, number>> = { lina: 0.975, bruno: 1.055, mila: 1.015 };

export const FOLLOW_FAST = 0.8;

export const FOLLOW_SLOW = 0.9;

export const IDLE_GAP = 0.3;

export const CROUCH_GAP = 0.3;

export const RECORD_PACE = 1.03;

export const NEW_CART_PACE = 1.07;

export const NEW_TRACK_PACE = 1.05;

export type PaceSource = "first" | "form" | "record" | "skill";

export function formPace(recent: readonly number[]) {
  const sorted = [...recent].sort((a, b) => a - b);
  const kept = sorted.length >= 3 ? sorted.slice(1, -1) : sorted;
  return kept.reduce((sum, t) => sum + t, 0) / kept.length;
}

export function firstTargets(course: CourseId, cart: CartId): Record<RivalSlot, number> {
  const a = PACE_ANCHORS[course][cart];
  const at = (share: number) => a.crouch + share * (a.idle - a.crouch);
  return { lina: at(FIRST_SKILL.lina), bruno: at(FIRST_SKILL.bruno), mila: at(FIRST_SKILL.mila) };
}

export function paceTargets(pace: number, course: CourseId, cart: CartId): Record<RivalSlot, number> {
  const par = PACE_ANCHORS[course][cart].par;
  const lead = Math.log(pace / par);
  const even = par * Math.exp(lead * (lead < 0 ? FOLLOW_FAST : FOLLOW_SLOW));
  return { lina: even * RIVAL_PACE.lina, bruno: even * RIVAL_PACE.bruno, mila: even * RIVAL_PACE.mila };
}

export type RivalLimits = { floor?: number; lina?: number };

export function rivalLimits(course: CourseId, cart: CartId): RivalLimits {
  const a = PACE_ANCHORS[course][cart];
  return { floor: a.idle - IDLE_GAP, lina: a.crouch - CROUCH_GAP };
}

export function skillOf(time: number, course: CourseId, cart: CartId) {
  const a = PACE_ANCHORS[course][cart];
  const lead = Math.log(time / a.par);
  return lead >= 0 ? lead / Math.log(a.idle / a.par) : lead / Math.log(a.par / LINA_TOP[course][cart]);
}

export function skillPace(skill: number, course: CourseId, cart: CartId) {
  const a = PACE_ANCHORS[course][cart];
  return a.par * Math.exp(skill >= 0 ? skill * Math.log(a.idle / a.par) : skill * Math.log(a.par / LINA_TOP[course][cart]));
}

export function recordSkill(records: Partial<Record<CourseId, number>>, except: CourseId, cart: CartId) {
  const skills = (Object.keys(records) as CourseId[])
    .filter((course) => course !== except && Number.isFinite(records[course]))
    .map((course) => skillOf((records[course] as number) * RECORD_PACE, course, cart))
    .sort((a, b) => a - b);
  return skills.length > 0 ? skills[Math.floor(skills.length / 2)] : null;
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

function rivalBounds(course: CourseId, cart: CartId, limits: RivalLimits = {}) {
  const floor = Math.min(RIVAL_FLOOR[course][cart], limits.floor ?? Infinity);
  const lina = Math.min(floor - 2 * RIVAL_SPREAD, limits.lina ?? Infinity);
  return {
    lina: (t: number) => t <= lina,
    bruno: (t: number) => t <= floor,
    mila: (t: number) => t <= floor - RIVAL_SPREAD,
  } satisfies Record<RivalSlot, (time: number) => boolean>;
}

export function pickFitas(course: CourseId, cart: CartId, ladders: Ladders, targets: Readonly<Record<RivalSlot, number>>, limits: RivalLimits = {}) {
  const any = () => true;
  const bounds = rivalBounds(course, cart, limits);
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
