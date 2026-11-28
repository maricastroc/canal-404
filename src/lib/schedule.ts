import { playableIn, type GameMeta } from "@/games/registry";
import type { Locale } from "@/i18n/locales";
import type { ProgressState } from "@/lib/progress/store";

export function plays(progress: ProgressState | undefined, slug: string) {
  return progress?.games[slug]?.plays ?? 0;
}

export type Pick = { game: GameMeta; reason: "unplayed" | "least" };

export function programOrder(progress: ProgressState | undefined, locale: Locale): GameMeta[] {
  const games = playableIn(locale);
  const shift = progress ? (progress.visitorNumber + progress.visits) % games.length : 0;
  const rotated = [...games.slice(shift), ...games.slice(0, shift)];
  const unplayed = rotated.filter((g) => plays(progress, g.slug) === 0);
  const played = rotated.filter((g) => plays(progress, g.slug) > 0).sort((a, b) => plays(progress, a.slug) - plays(progress, b.slug));
  return [...unplayed, ...played];
}

export function nextPick(progress: ProgressState | undefined, { exclude = [] }: { exclude?: string[] }, locale: Locale): Pick {
  const order = programOrder(progress, locale);
  const game = order.find((g) => !exclude.includes(g.slug)) ?? order[0];
  return { game, reason: plays(progress, game.slug) === 0 ? "unplayed" : "least" };
}

export type ProgramState = "unplayed" | "rerun" | "saved";

export function programState(progress: ProgressState | undefined, game: GameMeta, hasSave: boolean): ProgramState {
  if (game.resumable && hasSave) return "saved";
  return plays(progress, game.slug) === 0 ? "unplayed" : "rerun";
}

export function unplayedGames(progress: ProgressState | undefined, locale: Locale) {
  return playableIn(locale).filter((g) => plays(progress, g.slug) === 0);
}

export function bestRecord(progress: ProgressState | undefined, locale: Locale) {
  const ranked = playableIn(locale)
    .flatMap((game) => {
      const record = progress?.games[game.slug];
      if (!record || record.highScore <= 0) return [];
      return [{ game, score: record.highScore, share: record.bestStars / (3 * (game.levels?.length ?? 1)), stars: record.bestStars, plays: record.plays }];
    })
    .sort((a, b) => b.share - a.share || b.stars - a.stars || b.plays - a.plays);
  return ranked[0] ? { game: ranked[0].game, score: ranked[0].score } : null;
}
