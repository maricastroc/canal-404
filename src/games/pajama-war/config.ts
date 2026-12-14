import { localized, type Localized } from "@/i18n/copy";
import { CSS, HEX } from "@/games/kit/colors";

export const W = 1920;
export const H = 1080;

export type KidId = "deco" | "bruno" | "mila";
export const KIDS: KidId[] = ["deco", "bruno", "mila"];
export const LEGACY_KIDS: Record<string, KidId> = { lia: "deco", nico: "bruno", bia: "mila" };

export function kidOf(id: string | null | undefined): KidId | null {
  const kid = id ? (LEGACY_KIDS[id] ?? id) : "";
  return (KIDS as string[]).includes(kid) ? (kid as KidId) : null;
}

export const KID_INFO: Record<KidId, { name: string; title: Localized<string>; color: number; css: string; pale: number; tint: number }> = {
  deco: { name: "Déco", title: localized({ "pt-BR": "O veloz", en: "The fast one" }), color: HEX.tomato, css: CSS.tomato, pale: 0xffd6c8, tint: 0xffe0d8 },
  bruno: { name: "Bruno", title: localized({ "pt-BR": "O atirador", en: "The thrower" }), color: HEX.skyDeep, css: CSS.skyDeep, pale: 0xd3ecfc, tint: 0xdff2ff },
  mila: { name: "Mila", title: localized({ "pt-BR": "A incansável", en: "The tireless one" }), color: HEX.plum500, css: CSS.plum500, pale: 0xe2d8ff, tint: 0xe6ddff },
};

export type KidStats = { speed: number; cooldown: number; windup: number; pillow: number; rest: number; regenDelay: number; regenEvery: number; bars: [number, number, number] };

export const STATS: Record<KidId, KidStats> = {
  deco: { speed: 450, cooldown: 760, windup: 130, pillow: 1, rest: 1, regenDelay: 3600, regenEvery: 2300, bars: [5, 2, 1] },
  bruno: { speed: 330, cooldown: 470, windup: 70, pillow: 1.25, rest: 1, regenDelay: 3600, regenEvery: 2300, bars: [2, 5, 1] },
  mila: { speed: 380, cooldown: 640, windup: 130, pillow: 1, rest: 0.5, regenDelay: 2200, regenEvery: 1350, bars: [3, 3, 5] },
};

export const HP = 10;
export const ACCEL = 3400;
export const KID_SCALE = 1.08;
export const FOOT = { rx: 36, ry: 19 };
export const BODY = { rx: 48, ry: 32 };

export const PILLOW = { speed: 1000, range: 860, windup: 130, lift: 96, radius: 26 };
export const HIT = { stun: 230, invuln: 560, invulnPlayer: 850, knock: 300 };
export const REST_PAUSE = 400;
export const ESCALATE = { heat: 30000, final: 55000 };
export const FORT = { trip: 300, immune: 1500, reachX: 120, reachY: 76 };
export const GIFT = { damage: 2, momentum: 0.7, speed: 980, drag: 900, strike: 240, stun: 520, knock: 1.5, rebound: 0.74, pass: 0.86, side: 20, back: 10, front: 8, step: 10, reach: 0.92 };
export const GLOAT: { ms: number; laugh: number; reach: number; chance: Record<KidId, number> } = { ms: 420, laugh: 520, reach: 760, chance: { deco: 0.55, bruno: 0.35, mila: 0.45 } };

export const SCORE = { hit: 100, ko: 250, win: 1000, hp: 50, second: 300 };

export type Dir = "f" | "k" | "s";
export const DIRS: Dir[] = ["f", "k", "s"];
export const MOVES = ["idle", "run-a", "run-b", "run-c", "run-d", "windup", "throw"] as const;
export type Move = (typeof MOVES)[number];
export type Pose = `${Move}-${Dir}` | "hurt" | "ko" | "cheer" | "react" | "sleep" | "hush";
export const POSES: Pose[] = [...MOVES.flatMap((m) => DIRS.map((d) => `${m}-${d}` as Pose)), "hurt", "ko", "cheer", "react"];
