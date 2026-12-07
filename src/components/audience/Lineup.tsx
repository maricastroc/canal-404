"use client";

import { GAME_LOGOS } from "@/components/art/GameLogos";
import { PlayIcon } from "@/components/art/Icons";
import { IntentLink } from "@/components/ui/IntentLink";
import { useCopy, useLocale } from "@/i18n/client";
import { useSound } from "@/lib/audio/hooks";
import { countOf, formatNumber } from "@/i18n/format";
import type { AudienceGame } from "@/lib/metrics/audience";
import { AUDIENCE_COPY } from "./copy";

export type GameNames = Record<string, string>;

export function Lineup({ games, names, state }: { games: AudienceGame[] | null; names: GameNames; state: "loading" | "ready" | "down" }) {
  const copy = useCopy(AUDIENCE_COPY);
  const locale = useLocale();
  const { play } = useSound();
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
            const prime = i === 0;
            return (
              <li key={g.game}>
                <IntentLink
                  href={`/games/${g.game}`}
                  onClick={() => play("click")}
                  className={`group relative grid grid-cols-[3.75rem_minmax(0,1fr)_2.25rem] items-center gap-x-3 gap-y-1 overflow-hidden rounded-xl border-[3px] border-ink px-2 py-2 transition-[transform,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_4px_0_var(--color-ink)] active:translate-y-0.5 active:shadow-none lg:grid-cols-[4.5rem_17rem_minmax(0,1fr)_12.5rem_2.5rem] sm:px-3 ${prime ? "bg-plum-700 hover:bg-plum-600 active:bg-plum-600" : "bg-plum-800 hover:bg-plum-700 active:bg-plum-700"}`}
                >
                  {prime && <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-cream/10 animate-[prime-sweep_6s_ease-in-out_1.5s_infinite]" aria-hidden />}
                  <span className={`relative row-span-3 grid place-items-center self-center rounded-md border-[3px] border-ink py-1 text-center font-display leading-none text-ink lg:row-span-1 lg:self-auto ${prime ? "bg-sun" : "bg-cream"}`}>
                    <span className="text-[15px] tabular-nums sm:text-lg">{`${21 - i}:00`}</span>
                    {prime && (
                      <span className="mt-0.5 flex items-center gap-1 text-[9px] uppercase tracking-wider">
                        <span className="size-1.5 rounded-full bg-tomato animate-[rec-blink_1.6s_steps(1)_infinite]" aria-hidden />
                        {copy.prime}
                      </span>
                    )}
                  </span>
                  <span className="flex min-w-0 items-center gap-2">
                    {Logo && (
                      <span className={`w-[5.5rem] shrink-0 transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105 sm:w-[6.5rem] ${prime ? "animate-[float_3.6s_ease-in-out_infinite]" : ""}`} aria-hidden>
                        <Logo className="h-auto w-full" />
                      </span>
                    )}
                    <span className="min-w-0 font-display text-sm uppercase leading-tight text-cream underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-sun sm:text-base">
                      {name}
                    </span>
                  </span>
                  <span className="col-start-2 flex min-w-0 items-center gap-2 lg:col-start-auto">
                    <span className={`relative block h-4 shrink-0 overflow-hidden rounded-r-md border-[3px] border-ink sm:h-5 ${prime ? "bg-sun" : "bg-sun/85"}`} style={{ width: `max(0.75rem, calc((100% - 9.5rem) * ${g.players / max}))` }} aria-hidden>
                      {prime && <span className="absolute inset-0 [background-image:repeating-linear-gradient(-45deg,rgb(255_255_255/0.35)_0_6px,transparent_6px_14px)] [background-size:20px_20px] animate-[stripe-scroll_1.4s_linear_infinite]" />}
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-display text-sm text-cream sm:text-base">{countOf(g.players, copy.gamePlayers, locale)}</span>
                  </span>
                  <span className="col-start-2 text-xs font-semibold text-cream-2 sm:text-sm lg:col-start-auto lg:text-right">
                    {copy.gameMatches(formatNumber(g.starts, locale), formatNumber(g.finishes, locale))}
                  </span>
                  <span className="col-start-3 row-span-3 row-start-1 grid size-9 place-items-center self-center justify-self-end rounded-full border-[3px] border-ink bg-cream text-ink transition-[transform,background-color] duration-150 group-hover:scale-110 group-hover:bg-sun group-active:scale-95 sm:size-10 lg:col-start-auto lg:row-span-1 lg:row-start-auto" aria-hidden>
                    <PlayIcon className="ml-0.5 size-4 sm:size-[1.1rem]" />
                  </span>
                </IntentLink>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
