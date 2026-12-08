"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { CheckIcon, ShareIcon } from "@/components/art/Icons";
import { InkButton } from "@/components/ui/Primitives";
import type { GameMeta } from "@/games/registry";
import { useCopy, useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import { dareCard } from "@/lib/dares/copy";
import type { GameSlug, RankKey } from "@/lib/competition/boards";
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
    refused: "Essa partida não entra no duelo. A marca continua de pé.",
    offline: "Sem sinal para conferir a marca agora.",
    duel: "Duelo",
    yourMark: (mark: string) => `Sua marca: ${mark}`,
    callSomeone: "Chame alguém pra tentar bater.",
    youBeat: (mark: string) => `Você bateu ${mark}!`,
    sendBack: "Agora manda a sua marca de volta.",
  },
  en: {
    mark: "Mark",
    you: "You",
    checking: "Checking the mark…",
    beaten: "You beat the mark!",
    short: (gap: string) => `Missed by ${gap}.`,
    tie: "You tied the mark. So close!",
    refused: "This match doesn't count for the duel. The mark still stands.",
    offline: "No signal to check the mark right now.",
    duel: "Duel",
    yourMark: (mark: string) => `Your mark: ${mark}`,
    callSomeone: "Call someone to try and beat it.",
    youBeat: (mark: string) => `You beat ${mark}!`,
    sendBack: "Now send your mark back.",
  },
});

export type ShareKit = { share: (from: "card" | "link") => Promise<void>; copied: boolean; label: string };

export function DuelInvite({ game, mark, rival, kit }: { game: GameSlug; mark: RankKey; rival: DareView | null; kit: ShareKit }) {
  const copy = useCopy(COPY);
  const locale = useLocale();
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      aria-labelledby="duel-invite-title"
      className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border-[3px] border-ink bg-sun p-3 shadow-[var(--shadow-ink-sm)] sm:p-4 wideshort:col-span-2"
    >
      <div className="min-w-0 flex-1 basis-56">
        <p className="font-display text-xs uppercase tracking-wider text-ink-soft">{copy.duel}</p>
        <h3 id="duel-invite-title" className="font-display text-2xl uppercase leading-tight tracking-wide text-ink">
          {rival ? copy.youBeat(dareMark(rival.game, rival.rank, locale)) : copy.yourMark(dareMark(game, mark, locale))}
        </h3>
        <p className="copy-sm text-ink">{rival ? copy.sendBack : copy.callSomeone}</p>
      </div>
      <InkButton tone="cream" onClick={() => void kit.share("card")} className="shrink-0 whitespace-nowrap max-sm:w-full">
        {kit.copied ? <CheckIcon className="size-5" /> : <ShareIcon className="size-5" />} {kit.label}
      </InkButton>
      <span role="status" className="sr-only">
        {kit.copied ? kit.label : ""}
      </span>
    </motion.section>
  );
}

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
