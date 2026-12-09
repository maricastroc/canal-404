import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { boardMeta, type GameSlug, type Metric, type RankKey } from "@/lib/competition/boards";
import type { Evidence, GoalStat } from "./goals";

const MEASURES = {
  steps: { unit: "steps", lowerIsBetter: true },
  interrupts: { unit: "count", lowerIsBetter: false },
  show: { unit: "points", lowerIsBetter: false },
  knocks: { unit: "count", lowerIsBetter: true },
  crooked: { unit: "count", lowerIsBetter: true },
  timeMs: { unit: "racetime", lowerIsBetter: true },
  misses: { unit: "count", lowerIsBetter: true },
  perfect: { unit: "count", lowerIsBetter: false },
  bestStreak: { unit: "count", lowerIsBetter: false },
  dropped: { unit: "count", lowerIsBetter: true },
  missedNotes: { unit: "count", lowerIsBetter: true },
} as const satisfies Partial<Record<GoalStat, Pick<Metric, "unit" | "lowerIsBetter">>>;

export type Measure = keyof typeof MEASURES;

export const MEASURE_STATS = Object.keys(MEASURES) as [Measure, ...Measure[]];

type MeasureText = { label: string; noun?: readonly [string, string]; note: string };

const MEASURE_TEXT = localized<Record<Measure, MeasureText>>({
  "pt-BR": {
    steps: { label: "Tempo da bolinha", note: "No placar do dia, fica na frente a máquina mais rápida, mesmo que use mais peças." },
    interrupts: {
      label: "Na hora H",
      noun: ["acerto na hora H", "acertos na hora H"],
      note: "No placar do dia, fica na frente quem acertar mais colegas na hora H. Os pontos só desempatam.",
    },
    show: { label: "Show", note: "No placar do dia, fica na frente quem fizer mais show. O tempo só desempata." },
    knocks: { label: "Trombadas", noun: ["trombada", "trombadas"], note: "No placar do dia, fica na frente quem trombar em menos coisas. O tempo só desempata." },
    crooked: { label: "Pousos tortos", noun: ["pouso torto", "pousos tortos"], note: "No placar do dia, fica na frente quem pousar torto menos vezes. O tempo só desempata." },
    timeMs: { label: "Tempo", note: "No placar do dia, fica na frente quem terminar mais rápido." },
    misses: { label: "Erros", noun: ["arremesso perdido", "arremessos perdidos"], note: "No placar do dia, fica na frente quem errar menos arremessos." },
    perfect: { label: "Na mosca", noun: ["nota na mosca", "notas na mosca"], note: "No placar do dia, fica na frente quem acertar mais notas na mosca." },
    bestStreak: { label: "Sequência", noun: ["acerto seguido", "acertos seguidos"], note: "No placar do dia, fica na frente a maior sequência de acertos. Os pontos desempatam." },
    dropped: { label: "Notas soltas", noun: ["nota solta", "notas soltas"], note: "No placar do dia, fica na frente quem soltar menos notas compridas antes da hora. Os pontos desempatam." },
    missedNotes: { label: "Notas perdidas", noun: ["nota perdida", "notas perdidas"], note: "No placar do dia, fica na frente quem perder menos notas. Os pontos desempatam." },
  },
  en: {
    steps: { label: "Ball time", note: "On the daily board, the fastest machine comes first, even if it uses more parts." },
    interrupts: {
      label: "Just in time",
      noun: ["just-in-time hit", "just-in-time hits"],
      note: "On the daily board, whoever hits the most classmates just in time comes first. Points only break ties.",
    },
    show: { label: "Show", note: "On the daily board, whoever scores the most show points comes first. Time only breaks ties." },
    knocks: { label: "Bumps", noun: ["bump", "bumps"], note: "On the daily board, whoever bumps into the fewest things comes first. Time only breaks ties." },
    crooked: { label: "Crooked landings", noun: ["crooked landing", "crooked landings"], note: "On the daily board, whoever lands crooked the fewest times comes first. Time only breaks ties." },
    timeMs: { label: "Time", note: "On the daily board, the fastest finish comes first." },
    misses: { label: "Misses", noun: ["missed throw", "missed throws"], note: "On the daily board, whoever misses the fewest throws comes first." },
    perfect: { label: "Bullseye", noun: ["bullseye note", "bullseye notes"], note: "On the daily board, whoever hits the most bullseye notes comes first." },
    bestStreak: { label: "Streak", noun: ["hit in a row", "hits in a row"], note: "On the daily board, the longest streak comes first. Points break ties." },
    dropped: { label: "Early releases", noun: ["early release", "early releases"], note: "On the daily board, whoever lets go of the fewest long notes too early comes first. Points break ties." },
    missedNotes: { label: "Missed notes", noun: ["missed note", "missed notes"], note: "On the daily board, whoever misses the fewest notes comes first. Points break ties." },
  },
});

export function isMeasure(value: unknown): value is Measure {
  return typeof value === "string" && Object.hasOwn(MEASURES, value);
}

export type Measured = { game: GameSlug; measure?: Measure };

export function missionMetrics(mission: Measured, locale: Locale): readonly Metric[] {
  const metrics = boardMeta(mission.game, locale).metrics;
  if (!mission.measure) return metrics;
  const { label, noun } = MEASURE_TEXT[locale][mission.measure];
  return [{ label, ...MEASURES[mission.measure], ...(noun ? { noun } : {}) }, metrics[0], metrics[1]];
}

export function measuredRank(measure: Measure, evidence: Evidence, rank: RankKey): RankKey {
  const value = evidence[measure] ?? 0;
  return [MEASURES[measure].lowerIsBetter ? -value : value, rank[0], rank[1]];
}

export function measureNote(measure: Measure, locale: Locale) {
  return MEASURE_TEXT[locale][measure].note;
}
