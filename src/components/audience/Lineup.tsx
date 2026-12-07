"use client";

import { GAME_LOGOS } from "@/components/art/GameLogos";
import { IntentLink } from "@/components/ui/IntentLink";
import { useCopy, useLocale } from "@/i18n/client";
import { countOf, formatNumber } from "@/i18n/format";
import type { AudienceGame } from "@/lib/metrics/audience";
import { AUDIENCE_COPY } from "./copy";

export type GameNames = Record<string, string>;

export function Lineup({ games, names, state }: { games: AudienceGame[] | null; names: GameNames; state: "loading" | "ready" | "down" }) {
  const copy = useCopy(AUDIENCE_COPY);
  const locale = useLocale();
  const rows = (games ?? []).filter((g) => names[g.game]);
  const max = Math.max(1, ...rows.map((g) => g.players));
  return (
    <section aria-labelledby="audience-lineup" className="on-dark relative rounded-[22px] border-[4px] border-ink bg-plum-900 p-2.5 shadow-[var(--shadow-ink-lg)] sm:p-5">
      <div className="-mx-2.5 -mt-2.5 mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 rounded-t-[18px] border-b-[4px] border-ink bg-sun px-4 py-2.5 sm:-mx-5 sm:-mt-5 sm:px-5">
        <h2 id="audience-lineup" className="font-display text-2xl uppercase leading-none text-ink sm:text-3xl">
          {copy.lineup}
        </h2>
        <p className="text-sm font-semibold text-ink-soft">{copy.lineupNote}</p>
      </div>
      {state !== "ready" || rows.length === 0 ? (
        <p className="px-2 py-8 text-center font-display uppercase tracking-wider text-cream-2">{state === "loading" ? copy.tuning : copy.lineupDown}</p>
      ) : (
        <ol className="space-y-2">
          {rows.map((g, i) => {
            const Logo = GAME_LOGOS[g.game];
            const name = names[g.game];
            return (
              <li
                key={g.game}
                className={`grid grid-cols-[3.75rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-xl border-[3px] border-ink px-2 py-2 sm:grid-cols-[4.5rem_17rem_minmax(0,1fr)_12.5rem] sm:px-3 ${i === 0 ? "bg-plum-700" : "bg-plum-800"}`}
              >
                <span className={`row-span-3 grid place-items-center self-center rounded-md border-[3px] border-ink py-1 text-center font-display leading-none text-ink sm:row-span-1 sm:self-auto ${i === 0 ? "bg-sun" : "bg-cream"}`}>
                  <span className="text-[15px] tabular-nums sm:text-lg">{`${21 - i}:00`}</span>
                  {i === 0 && <span className="mt-0.5 text-[9px] uppercase tracking-wider">{copy.prime}</span>}
                </span>
                <IntentLink href={`/games/${g.game}`} className="group flex min-w-0 items-center gap-2 rounded-md">
                  {Logo && (
                    <span className="w-[5.5rem] shrink-0 sm:w-[6.5rem]" aria-hidden>
                      <Logo className="h-auto w-full" />
                    </span>
                  )}
                  <span className="min-w-0 font-display text-sm uppercase leading-tight text-cream underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-sun sm:text-base">
                    {name}
                  </span>
                </IntentLink>
                <span className="col-start-2 flex min-w-0 items-center gap-2 sm:col-start-auto">
                  <span className="block h-4 shrink-0 rounded-r-md border-[3px] border-ink bg-sun sm:h-5" style={{ width: `max(0.75rem, calc((100% - 9.5rem) * ${g.players / max}))` }} aria-hidden />
                  <span className="shrink-0 whitespace-nowrap font-display text-sm text-cream sm:text-base">{countOf(g.players, copy.gamePlayers, locale)}</span>
                </span>
                <span className="col-start-2 text-xs font-semibold text-cream-2 sm:col-start-auto sm:text-right sm:text-sm">
                  {copy.gameMatches(formatNumber(g.starts, locale), formatNumber(g.finishes, locale))}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
