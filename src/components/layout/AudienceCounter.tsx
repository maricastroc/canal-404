"use client";

import { useEffect, useState } from "react";
import { RatingStar } from "@/components/art/Icons";
import { useCountUp } from "@/components/audience/hooks";
import { IntentLink } from "@/components/ui/IntentLink";
import { useCopy, useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import { formatNumber } from "@/i18n/format";
import { useSound } from "@/lib/audio/hooks";
import { readAudience } from "@/lib/metrics/audience";

const COPY = localized({
  "pt-BR": {
    players: "JOGADORES",
    matches: "PARTIDAS",
    audience: "Ver a audiência do canal",
    summary: (players: string, matches: string): string => `${players} jogadores e ${matches} partidas até agora.`,
  },
  en: {
    players: "PLAYERS",
    matches: "MATCHES",
    audience: "See the channel ratings",
    summary: (players: string, matches: string): string => `${players} players and ${matches} matches so far.`,
  },
});

type Totals = { players: number; matches: number };

const FRESH_MS = 10 * 60_000;
const DIGITS = 5;

let shared: { at: number; totals: Promise<Totals | null> } | null = null;

function loadTotals() {
  if (shared && Date.now() - shared.at < FRESH_MS) return shared.totals;
  const totals = fetch("/api/metrics")
    .then((response) => (response.ok ? response.json() : null))
    .then((data: unknown) => {
      const audience = readAudience(data);
      return audience && { players: audience.totals.players, matches: audience.totals.starts };
    })
    .catch(() => null);
  shared = { at: Date.now(), totals };
  void totals.then((loaded) => {
    if (!loaded && shared?.totals === totals) shared = null;
  });
  return totals;
}

function useTotals() {
  const [totals, setTotals] = useState<Totals | null>(null);
  useEffect(() => {
    let live = true;
    void loadTotals().then((loaded) => {
      if (live && loaded) setTotals(loaded);
    });
    return () => {
      live = false;
    };
  }, []);
  return totals;
}

function Digits({ value }: { value: number | null }) {
  const shown = useCountUp(value);
  return <>{shown === null ? "—" : String(shown).padStart(DIGITS, "0")}</>;
}

export function AudienceCounter({ className = "" }: { className?: string }) {
  const copy = useCopy(COPY);
  const locale = useLocale();
  const { play } = useSound();
  const totals = useTotals();
  return (
    <IntentLink
      href="/audience"
      onClick={() => play("click")}
      className={`press relative inline-block -rotate-2 border-[3px] border-ink bg-cream px-4 py-2 shadow-[var(--shadow-ink)] wobbly-sm transition-transform hover:rotate-0 ${className}`}
    >
      <span className="absolute -right-3 -top-3" aria-hidden>
        <RatingStar className="size-7" />
      </span>
      <span className="grid grid-cols-[auto_auto] items-baseline gap-x-3 gap-y-0.5" aria-hidden>
        <span className="font-display text-xs tracking-widest text-ink-soft">{copy.players}</span>
        <span className="text-right font-display text-xl leading-none text-ink tabular-nums">
          <Digits value={totals?.players ?? null} />
        </span>
        <span className="font-display text-xs tracking-widest text-ink-soft">{copy.matches}</span>
        <span className="text-right font-display text-xl leading-none text-ink tabular-nums">
          <Digits value={totals?.matches ?? null} />
        </span>
      </span>
      <span className="sr-only">
        {totals ? `${copy.summary(formatNumber(totals.players, locale), formatNumber(totals.matches, locale))} ` : ""}
        {copy.audience}
      </span>
    </IntentLink>
  );
}
