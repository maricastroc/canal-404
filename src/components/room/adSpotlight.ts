import type { GameSlug } from "@/games/registry";

export type AdSpotlight = { game: GameSlug; plain?: boolean };

const SPOTLIGHTS: Record<string, AdSpotlight> = {
  "meta-pijama": { game: "pajama-war" },
  "meta-ceia": { game: "pajama-war" },
  "meta-ladeira": { game: "downhill-derby", plain: true },
  "meta-natal": { game: "downhill-derby" },
  "meta-lanche": { game: "food-fight" },
};

export function adSpotlight(search: string): AdSpotlight | null {
  const source = new URLSearchParams(search).get("utm_source") ?? "";
  return Object.hasOwn(SPOTLIGHTS, source) ? SPOTLIGHTS[source] : null;
}
