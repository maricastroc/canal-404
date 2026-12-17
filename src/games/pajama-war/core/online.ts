import type { KidId } from "../config";
import { KIDS } from "../config";
import { SPECIAL } from "../special";
import type { FighterCore } from "./fighter";
import { clamp } from "./math";

export const ONLINE_LEVEL = 0;

export const ONLINE_STEP = 1000 / 60;

export const ONLINE_INPUT = { pressWindow: 180, absorbMax: 110, absorbFloor: 20, staleMs: 400, buffer: 2, slack: 3, window: 60, queueMax: 60, stepsMax: 30 };

export type InputStep = { seq: number; mx: number; my: number; press: number; aim: number; steer: number | null };

export type Intent = { steps: InputStep[]; lag: number };

type Held = { queue: InputStep[]; newest: number; last: InputStep | null; at: number; lag: number; press: number; pressAt: number; filling: boolean; low: number; ticks: number };

export function windupFor(f: FighterCore, lag: number) {
  const absorb = clamp(lag, 0, Math.min(ONLINE_INPUT.absorbMax, f.stats.windup - ONLINE_INPUT.absorbFloor));
  return f.stats.windup - absorb + (f.special ? SPECIAL.windup : 0);
}

export class OnlineControl<F extends FighterCore> {
  private held = new Map<F, Held>();

  set(f: F, intent: Intent | null, now: number) {
    if (!intent) {
      this.held.delete(f);
      return;
    }
    const steps = intent.steps;
    if (!steps.length) return;
    let h = this.held.get(f);
    if (!h) {
      h = { queue: [], newest: -1, last: null, at: now, lag: intent.lag, press: steps[0].press, pressAt: -99999, filling: true, low: Infinity, ticks: 0 };
      this.held.set(f, h);
    }
    for (const step of steps) {
      if (step.seq <= h.newest) continue;
      h.queue.push(step);
      h.newest = step.seq;
    }
    if (h.queue.length > ONLINE_INPUT.queueMax) h.queue.splice(0, h.queue.length - ONLINE_INPUT.queueMax);
    h.at = now;
    h.lag = intent.lag;
  }

  ack(f: F) {
    return this.held.get(f)?.last?.seq ?? 0;
  }

  private take(h: Held) {
    if (h.filling) {
      if (h.queue.length < ONLINE_INPUT.buffer) return h.last;
      h.filling = false;
    }
    if (!h.queue.length) {
      h.filling = true;
      return h.last;
    }
    h.low = Math.min(h.low, h.queue.length);
    h.ticks += 1;
    if (h.ticks >= ONLINE_INPUT.window) {
      if (h.low > ONLINE_INPUT.buffer + ONLINE_INPUT.slack) h.queue.shift();
      h.low = Infinity;
      h.ticks = 0;
    }
    return h.queue.shift() ?? h.last;
  }

  control = (f: F, t: number, now: number) => {
    const h = this.held.get(f);
    if (!h || now - h.at > ONLINE_INPUT.staleMs) return { mx: 0, my: 0 };
    const step = this.take(h);
    if (!step) return { mx: 0, my: 0 };
    h.last = step;
    if (step.press !== h.press) {
      h.press = step.press;
      h.pressAt = t;
    }
    if (step.steer !== null) f.steer(step.steer);
    if (t - h.pressAt < ONLINE_INPUT.pressWindow && f.canThrow(t)) {
      f.requestThrow(t, step.aim, windupFor(f, h.lag));
      h.pressAt = -99999;
    }
    return { mx: clamp(step.mx, -1, 1), my: clamp(step.my, -1, 1) };
  };
}

export type WireIntent = { t: "in"; s0: number; st: [mx: number, my: number, press: number, aim: number, steer: number | null][]; lag: number };

export function packIntent(steps: InputStep[], lag: number): WireIntent {
  const r = (v: number) => Math.round(v * 1000) / 1000;
  return { t: "in", s0: steps[0]?.seq ?? 0, st: steps.map((s) => [r(s.mx), r(s.my), s.press, r(s.aim), s.steer === null ? null : r(s.steer)]), lag: Math.round(lag) };
}

export function readIntent(payload: unknown): Intent | null {
  const p = (payload ?? {}) as Partial<WireIntent>;
  const finite = (v: unknown, fallback = 0) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
  if (p.t !== "in" || !Array.isArray(p.st) || p.st.length > ONLINE_INPUT.stepsMax) return null;
  const s0 = Math.max(0, Math.floor(finite(p.s0)));
  const steps: InputStep[] = [];
  p.st.forEach((row, i) => {
    if (!Array.isArray(row)) return;
    const [mx, my, press, aim, steer] = row;
    steps.push({ seq: s0 + i, mx: clamp(finite(mx), -1, 1), my: clamp(finite(my), -1, 1), press: Math.floor(finite(press)), aim: finite(aim), steer: typeof steer === "number" && Number.isFinite(steer) ? steer : null });
  });
  return { steps, lag: clamp(finite(p.lag), 0, 400) };
}

export const kidIndex = (kid: KidId) => KIDS.indexOf(kid);
