import type { GameResult } from "@/games/types";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { NIGHT_COPY } from "./copy";
import type { WinReport } from "./scenes/NightScene";
import { LEVELS } from "./sim/levels";
import { MOVE_POINTS, movesSaved, PART_POINTS, partScore } from "./sim/score";
import { STAR_SLACK } from "./sim/sim";

export const REPLAY_KIND = "bedtime-moves";

const COPY = localized({
  "pt-BR": {
    part: "Etapa concluída",
    bonus: "Bônus de jogadas",
    again: "Refazer a etapa",
    summary: (turns: number, par: number) => `Jogadas: ${turns} · Meta para 3 estrelas: ${par} jogadas`,
    hinted: "Nesta tentativa, você podia conquistar até 2 estrelas porque consultou o caderno. Para conquistar a terceira, conclua a etapa sem usar dicas.",
    second: (n: number) => `Conclua a etapa em até ${n} jogadas para conquistar a segunda estrela.`,
    third: (n: number, hinted: boolean) => `Conclua a etapa em até ${n} jogadas${hinted ? ", sem consultar o caderno," : ""} para conquistar a terceira estrela.`,
  },
  en: {
    part: "Stage done",
    bonus: "Move bonus",
    again: "Replay stage",
    summary: (turns: number, par: number) => `Moves: ${turns} · Target for 3 stars: ${par} moves`,
    hinted: "This time you could earn 2 stars at most because you checked the notebook. To earn the third, clear the stage without hints.",
    second: (n: number) => `Clear the stage in ${n} moves or fewer to earn the second star.`,
    third: (n: number, hinted: boolean) => `Clear the stage in ${n} moves or fewer${hinted ? ", without checking the notebook," : ""} to earn the third star.`,
  },
});

function starHint(report: WinReport, locale: Locale) {
  const copy = COPY[locale];
  if (report.stars >= 3) return undefined;
  if (report.turns > report.par + STAR_SLACK) return copy.second(report.par + STAR_SLACK);
  if (report.turns > report.par) return copy.third(report.par, report.hints > 0);
  return report.hints > 0 ? copy.hinted : undefined;
}

export function partResult(report: WinReport, locale: Locale): GameResult {
  const copy = COPY[locale];
  const night = NIGHT_COPY[locale];
  const saved = movesSaved(report.par, report.turns);
  const achievements: string[] = [];
  if (report.index === 0) achievements.push("bedtime-first");
  if (report.stars === 3) achievements.push("bedtime-par");
  if (report.index === LEVELS.length - 1) achievements.push("bedtime-tape");
  return {
    won: true,
    score: partScore(report.par, report.turns),
    stars: report.stars,
    breakdown: [
      { label: copy.part, value: PART_POINTS },
      { label: copy.bonus, value: saved * MOVE_POINTS },
    ],
    stats: { turns: report.turns, hints: report.hints, wakes: report.wakes, creaks: report.creaks, covered: report.covered },
    replay: { kind: REPLAY_KIND, version: 1, moves: report.moves },
    level: { index: report.index, id: report.level, title: night.levels[report.level]?.title ?? report.level, total: LEVELS.length },
    copy: { title: report.index === LEVELS.length - 1 ? night.wonTitle : night.stageTitle, text: night.lines.brunoWin[report.level] ?? night.notes.won },
    summary: copy.summary(report.turns, report.par),
    starHint: starHint(report, locale),
    restartLabel: copy.again,
    achievements,
  };
}
