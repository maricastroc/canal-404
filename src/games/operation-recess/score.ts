import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";

export const STAR_MAX_HITS = 3;

export type StarRun = { won: boolean; hits: number; kills: number; monitors: number };

const HINT = localized({
  "pt-BR": {
    missing: (left: number) => (left === 1 ? "Faltou derrotar 1 monitor" : `Faltaram ${left} monitores`),
    allMonitors: (missing: string, monitors: number) => `${missing}! Derrote todos os ${monitors} monitores da fase para conquistar a terceira estrela.`,
    fewHits: (hits: number) => `Você perdeu ${hits} corações. Perca no máximo ${STAR_MAX_HITS} para conquistar a terceira estrela.`,
    both: (monitors: number) => `Cada objetivo vale uma estrela: termine a fase perdendo no máximo ${STAR_MAX_HITS} corações e derrote todos os ${monitors} monitores.`,
  },
  en: {
    missing: (left: number) => (left === 1 ? "You missed 1 monitor" : `You missed ${left} monitors`),
    allMonitors: (missing: string, monitors: number) => `${missing}! Defeat all ${monitors} monitors in the level to earn the third star.`,
    fewHits: (hits: number) => `You lost ${hits} hearts. Lose ${STAR_MAX_HITS} or fewer to earn the third star.`,
    both: (monitors: number) => `Each goal is worth a star: finish the level losing ${STAR_MAX_HITS} hearts or fewer, and defeat all ${monitors} monitors.`,
  },
});

export function recessStars({ won, hits, kills, monitors }: StarRun) {
  if (!won) return 0;
  return 1 + (hits <= STAR_MAX_HITS ? 1 : 0) + (kills >= monitors ? 1 : 0);
}

export function recessStarHint({ hits, kills, monitors }: StarRun, locale: Locale) {
  const left = Math.max(0, monitors - kills);
  const careful = hits <= STAR_MAX_HITS;
  if (careful && !left) return undefined;
  const text = HINT[locale];
  const missing = text.missing(left);
  if (careful) return text.allMonitors(missing, monitors);
  if (!left) return text.fewHits(hits);
  return text.both(monitors);
}
