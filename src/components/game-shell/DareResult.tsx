"use client";

import { useEffect, useState } from "react";
import type { GameMeta } from "@/games/registry";
import { useCopy, useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import { dareCard } from "@/lib/dares/copy";
import { compareRank, dareGap, dareMark, type DareOutcome, type DareView } from "@/lib/dares/dare";
import { track } from "@/lib/telemetry";

const COPY = localized({
  "pt-BR": {
    mark: "Marca",
    you: "Você",
    checking: "Conferindo a marca…",
    beaten: "Bateu a marca!",
    short: (gap: string) => `Faltou ${gap}.`,
    tie: "Empatou com a marca. Falta pouco!",
    refused: "Essa partida não entra no desafio. A marca continua de pé.",
    offline: "Sem sinal para conferir a marca agora.",
  },
  en: {
    mark: "Mark",
    you: "You",
    checking: "Checking the mark…",
    beaten: "You beat the mark!",
    short: (gap: string) => `Missed by ${gap}.`,
    tie: "You tied the mark. So close!",
    refused: "This match doesn't count for the dare. The mark still stands.",
    offline: "No signal to check the mark right now.",
  },
});

export function useDareOutcome(promise: Promise<DareOutcome> | null) {
  const [settled, setSettled] = useState<{ promise: Promise<DareOutcome>; outcome: DareOutcome } | null>(null);
  useEffect(() => {
    if (!promise) return;
    let live = true;
    void promise.then((outcome) => {
      if (live) setSettled({ promise, outcome });
    });
    return () => {
      live = false;
    };
  }, [promise]);
  return promise && settled?.promise === promise ? settled.outcome : null;
}

export function beatsDare(outcome: DareOutcome | null, rival: DareView | null) {
  return Boolean(rival && outcome?.kind === "granted" && compareRank(outcome.grant.rank, rival.rank) > 0);
}

export function DareLine({ game, rival, outcome }: { game: GameMeta; rival: DareView; outcome: DareOutcome | null }) {
  const copy = useCopy(COPY);
  const locale = useLocale();
  const card = dareCard(rival, game, locale);
  const mine = outcome?.kind === "granted" ? outcome.grant.rank : null;
  const beaten = beatsDare(outcome, rival);
  useEffect(() => {
    if (beaten) track({ name: "dare", step: "beaten", game: rival.game });
  }, [beaten, rival.game]);
  const gap = mine ? dareGap(rival.game, mine, rival.rank, locale) : null;
  const verdict = !outcome ? copy.checking : outcome.kind === "refused" ? copy.refused : outcome.kind === "unavailable" ? copy.offline : beaten ? copy.beaten : gap ? copy.short(gap) : copy.tie;
  return (
    <section aria-labelledby="dare-line-title" className="on-dark mt-5 overflow-hidden rounded-xl border-[3px] border-ink bg-plum-800 text-cream shadow-[var(--shadow-ink-sm)] max-sm:mt-4">
      <p id="dare-line-title" className="truncate border-b-[3px] border-ink bg-tomato px-3 py-1 font-display text-sm uppercase tracking-wider text-cream">
        {card.kicker}
      </p>
      <dl className="grid grid-cols-2 gap-3 px-3 pt-3 sm:px-4">
        <div className="min-w-0">
          <dt className="font-display text-xs uppercase tracking-wider text-plum-300">{copy.mark}</dt>
          <dd className="font-display text-2xl uppercase leading-tight tracking-wide text-cream">{card.mark}</dd>
        </div>
        <div className="min-w-0">
          <dt className="font-display text-xs uppercase tracking-wider text-plum-300">{copy.you}</dt>
          <dd className={`font-display text-2xl uppercase leading-tight tracking-wide ${beaten ? "text-sun" : "text-cream"}`}>{mine ? dareMark(rival.game, mine, locale) : "—"}</dd>
        </div>
      </dl>
      <p role="status" className={`px-3 pb-3 pt-2 font-semibold leading-snug sm:px-4 ${beaten ? "text-sun" : "text-cream-2"}`}>
        {verdict}
      </p>
    </section>
  );
}
