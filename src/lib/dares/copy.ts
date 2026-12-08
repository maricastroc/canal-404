import type { GameMeta } from "@/games/registry";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { dareMark, type DareView } from "./dare";

type LevelWord = NonNullable<GameMeta["levelWord"]>;

const WORD = localized<Record<LevelWord, string>>({
  "pt-BR": { fase: "Fase", arena: "Arena", pista: "Pista", etapa: "Etapa", música: "Música" },
  en: { fase: "Level", arena: "Arena", pista: "Track", etapa: "Stage", música: "Song" },
});

const CARD = localized({
  "pt-BR": { kicker: (nickname: string | null) => (nickname ? `Desafio de ${nickname}` : "Desafio"), question: "Consegue bater?" },
  en: { kicker: (nickname: string | null) => (nickname ? `Dare from ${nickname}` : "Dare"), question: "Can you beat it?" },
});

export type DarePlace = { index: number; label: string };

export function darePlace(game: GameMeta, level: string | null, locale: Locale): DarePlace | null {
  if (!level || !game.levels) return null;
  const index = game.levels.findIndex((l) => l.id === level);
  if (index < 0) return null;
  return { index, label: `${WORD[locale][game.levelWord ?? "fase"]} ${index + 1} · ${game.levels[index].title}` };
}

export function dareCard(dare: DareView, game: GameMeta, locale: Locale) {
  return {
    kicker: CARD[locale].kicker(dare.nickname),
    mark: dareMark(dare.game, dare.rank, locale),
    place: darePlace(game, dare.level, locale)?.label ?? null,
    question: CARD[locale].question,
  };
}

export type DareCard = ReturnType<typeof dareCard>;
