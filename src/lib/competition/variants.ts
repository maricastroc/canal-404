import { isCart } from "@/games/downhill-derby/sim/carts";
import { KIDS } from "@/games/pajama-war/config";
import type { GameResult } from "@/games/types";
import type { GameSlug } from "./boards";

export const VARIANTS: Partial<Record<GameSlug, { key: string; read: (value: string) => string | undefined }>> = {
  "downhill-derby": { key: "cart", read: (value) => (isCart(value) ? value : undefined) },
  "pajama-war": { key: "kid", read: (value) => KIDS[Number(value)] },
};

export function resultVariant(game: string, result: Pick<GameResult, "replay" | "stats">) {
  const variant = VARIANTS[game as GameSlug];
  if (!variant) return undefined;
  const raw = (result.replay as Record<string, unknown> | undefined)?.[variant.key] ?? result.stats?.[variant.key];
  return raw === undefined || raw === null ? undefined : variant.read(String(raw));
}
