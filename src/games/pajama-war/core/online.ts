import { KIDS, type KidId } from "../config";
import { SPECIAL } from "../special";
import { assistAim, manualAim, pickedAim, pointerAim, type Aim } from "./aim";
import type { FighterCore } from "./fighter";
import type { Match } from "./match";
import { clamp } from "./math";
import type { PillowCore } from "./pillow";

export const ONLINE_INPUT = { pressWindow: 180, shotWindow: 1100, absorbMax: 110, absorbFloor: 20, staleMs: 400 };

export type AimIntent = { kind: "assist"; lock: KidId | null } | { kind: "manual"; angle: number } | { kind: "point"; x: number; y: number } | { kind: "pick"; kid: KidId };

export type Intent = { seq: number; mx: number; my: number; hold: boolean; press: number; tap: number; shot: number | null; aim: AimIntent; steer: number | null; lag: number };

type Held = { intent: Intent; at: number; press: number; pressAt: number; tap: number; tapAt: number };

export function windupFor(f: FighterCore, lag: number) {
  const absorb = clamp(lag, 0, Math.min(ONLINE_INPUT.absorbMax, f.stats.windup - ONLINE_INPUT.absorbFloor));
  return f.stats.windup - absorb + (f.special ? SPECIAL.windup : 0);
}

export class OnlineControl<F extends FighterCore, P extends PillowCore> {
  private held = new Map<F, Held>();

  constructor(private match: Match<F, P>) {}

  set(f: F, intent: Intent | null, now: number) {
    if (!intent) {
      this.held.delete(f);
      return;
    }
    const prev = this.held.get(f);
    this.held.set(f, {
      intent,
      at: now,
      press: prev?.press ?? intent.press,
      pressAt: prev?.pressAt ?? -99999,
      tap: prev?.tap ?? intent.tap,
      tapAt: prev?.tapAt ?? -99999,
    });
  }

  ack(f: F) {
    return this.held.get(f)?.intent.seq ?? 0;
  }

  private kid(kid: KidId | null) {
    return kid ? (this.match.fighters.find((f) => f.kid === kid) ?? null) : null;
  }

  private aimFor(f: F, aim: AimIntent, lead: boolean): Aim<F> {
    const { world, fighters } = this.match;
    if (aim.kind === "manual") return manualAim(world, fighters, f, aim.angle);
    if (aim.kind === "pick") {
      const picked = this.kid(aim.kid);
      const found = picked && picked.alive && picked !== f ? pickedAim(f, picked, lead) : null;
      if (found) return found;
    }
    if (aim.kind === "point") return pointerAim(world, fighters, f, aim.x, aim.y, lead);
    const held = this.held.get(f)?.intent;
    const lock = aim.kind === "assist" ? this.kid(aim.lock) : null;
    return assistAim(fighters, f, held?.mx ?? 0, held?.my ?? 0, lock && lock !== f ? lock : null, lead);
  }

  control = (f: F, t: number, now: number) => {
    const h = this.held.get(f);
    if (!h || now - h.at > ONLINE_INPUT.staleMs) return { mx: 0, my: 0 };
    const intent = h.intent;
    if (intent.press !== h.press) {
      h.press = intent.press;
      h.pressAt = t;
    }
    if (intent.tap !== h.tap) {
      h.tap = intent.tap;
      h.tapAt = t;
    }
    const mx = clamp(intent.mx, -1, 1);
    const my = clamp(intent.my, -1, 1);
    if (intent.steer !== null) f.steer(manualAim(this.match.world, this.match.fighters, f, intent.steer).angle);
    const shotWindow = intent.shot !== null ? ONLINE_INPUT.shotWindow : ONLINE_INPUT.pressWindow;
    const tapped = t - h.tapAt < shotWindow;
    const queued = t - h.pressAt < ONLINE_INPUT.pressWindow || tapped;
    const wants = intent.hold || queued;
    if (wants && f.canThrow(t)) {
      const manual = tapped && intent.shot !== null ? manualAim(this.match.world, this.match.fighters, f, intent.shot).angle : null;
      f.requestThrow(t, manual ?? this.aimFor(f, intent.aim, queued).angle, windupFor(f, intent.lag));
      h.pressAt = -99999;
      h.tapAt = -99999;
    }
    return { mx, my };
  };
}

export const kidIndex = (kid: KidId) => KIDS.indexOf(kid);
