import { localized, type Localized } from "@/i18n/copy";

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
  deco: { name: "Déco", title: localized({ "pt-BR": "O veloz", en: "The fast one" }), color: 0xef4f43, css: "#ef4f43", pale: 0xffd6c8, tint: 0xffe0d8 },
  bruno: { name: "Bruno", title: localized({ "pt-BR": "O atirador", en: "The thrower" }), color: 0x2f86c9, css: "#2f86c9", pale: 0xd3ecfc, tint: 0xdff2ff },
  mila: { name: "Mila", title: localized({ "pt-BR": "A incansável", en: "The tireless one" }), color: 0x7b62c4, css: "#7b62c4", pale: 0xe2d8ff, tint: 0xe6ddff },
};

export type KidStats = { speed: number; cooldown: number; regenDelay: number; regenEvery: number; bars: [number, number, number] };

export const STATS: Record<KidId, KidStats> = {
  deco: { speed: 450, cooldown: 760, regenDelay: 3600, regenEvery: 2300, bars: [5, 2, 3] },
  bruno: { speed: 330, cooldown: 470, regenDelay: 3600, regenEvery: 2300, bars: [2, 5, 3] },
  mila: { speed: 380, cooldown: 640, regenDelay: 2200, regenEvery: 1350, bars: [3, 3, 5] },
};

export const HP = 10;
export const ACCEL = 3400;
export const KID_SCALE = 1.08;
export const SPRITE_ORIGIN_Y = 212 / 224;
export const FOOT = { rx: 36, ry: 19 };
export const BODY = { rx: 48, ry: 32 };

export const PILLOW = { speed: 1000, range: 860, windup: 130, lift: 96, radius: 26 };
export const HIT = { stun: 230, invuln: 560, invulnPlayer: 850, knock: 300 };
export const ESCALATE = { heat: 30000, final: 55000 };
export const FORT = { trip: 300, immune: 1500, reachX: 120, reachY: 76 };
export const GLOAT: { ms: number; laugh: number; reach: number; chance: Record<KidId, number> } = { ms: 420, laugh: 520, reach: 760, chance: { deco: 0.55, bruno: 0.35, mila: 0.45 } };

export const SCORE = { hit: 100, ko: 250, win: 1000, hp: 50, second: 300 };

export const PILLOW_ANCHORS: Record<string, { x: number; y: number; angle: number; layer: "front" | "back" }> = {
  "idle-f": { x: 51, y: -62, angle: 18, layer: "front" },
  "run-a-f": { x: 43, y: -58, angle: 10, layer: "front" },
  "run-c-f": { x: 29, y: -70, angle: -6, layer: "front" },
  "run-b-f": { x: 39, y: -64, angle: 6, layer: "front" },
  "run-d-f": { x: 37, y: -70, angle: 2, layer: "front" },
  "run-b-k": { x: 39, y: -62, angle: 8, layer: "back" },
  "run-d-k": { x: 37, y: -68, angle: 2, layer: "back" },
  "windup-f": { x: -5, y: -178, angle: -14, layer: "back" },
  "idle-k": { x: 37, y: -56, angle: 12, layer: "back" },
  "run-a-k": { x: 39, y: -58, angle: 10, layer: "back" },
  "run-c-k": { x: 37, y: -70, angle: -4, layer: "back" },
  "windup-k": { x: 1, y: -172, angle: 10, layer: "front" },
  "idle-s": { x: 25, y: -62, angle: 12, layer: "front" },
  "run-a-s": { x: -31, y: -96, angle: -30, layer: "front" },
  "run-b-s": { x: -11, y: -62, angle: -6, layer: "front" },
  "run-c-s": { x: 43, y: -96, angle: 16, layer: "front" },
  "run-d-s": { x: 27, y: -62, angle: 10, layer: "front" },
  "windup-s": { x: -37, y: -140, angle: -30, layer: "back" },
  "cheer": { x: 65, y: -154, angle: -20, layer: "front" },
};

export type Dir = "f" | "k" | "s";
export const DIRS: Dir[] = ["f", "k", "s"];
export const MOVES = ["idle", "run-a", "run-b", "run-c", "run-d", "windup", "throw"] as const;
export type Move = (typeof MOVES)[number];
export type Pose = `${Move}-${Dir}` | "hurt" | "ko" | "cheer";
export const POSES: Pose[] = [...MOVES.flatMap((m) => DIRS.map((d) => `${m}-${d}` as Pose)), "hurt", "ko", "cheer"];
