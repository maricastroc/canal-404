"use client";

import { ExternalLinkIcon } from "@/components/art/Icons";
import { KidBust, type KidId } from "@/components/characters/Heads";
import { useCopy, useLocale } from "@/i18n/client";
import { formatNumber } from "@/i18n/format";
import { addDays } from "@/lib/missions/calendar";
import { METHODOLOGY_URL, type Milestone, type NextMilestone } from "@/lib/metrics/audience";
import { AUDIENCE_COPY } from "./copy";
import { dayLabel } from "./hooks";

const TAPES = ["bg-sun", "bg-mint", "bg-bubblegum", "bg-tangerine", "bg-sky", "bg-lime"];

const CHEERING: Record<Milestone["kind"], KidId> = {
  "first-visitor": "lina",
  "first-match": "bruno",
  visitors: "deco",
  players: "mila",
  matches: "bruno",
  "best-day": "lina",
};

const CONFETTI = [
  { left: "6%", top: "-14%", tone: "bg-sun", turn: "-rotate-12" },
  { left: "30%", top: "-20%", tone: "bg-sky", turn: "rotate-45" },
  { left: "58%", top: "-16%", tone: "bg-bubblegum", turn: "rotate-12" },
  { left: "-5%", top: "40%", tone: "bg-mint", turn: "rotate-[30deg]" },
];

function Reels({ spinning }: { spinning?: boolean }) {
  return (
    <div className="mt-1.5 flex justify-center gap-6" aria-hidden>
      {[0, 1].map((i) => (
        <span key={i} className={`grid size-4 place-items-center rounded-full border-[3px] border-ink bg-plum-950 ${spinning ? "animate-[spin-slow_2.4s_linear_infinite]" : ""}`}>
          {spinning && <span className="h-full w-[2px] bg-cream-3" />}
        </span>
      ))}
    </div>
  );
}

export function Milestones({ items, next, isFresh }: { items: Milestone[]; next: NextMilestone | null; isFresh: (m: Milestone) => boolean }) {
  const copy = useCopy(AUDIENCE_COPY);
  const locale = useLocale();
  if (items.length === 0) return null;
  const cheered = items.findLast(isFresh);
  return (
    <section aria-labelledby="audience-milestones">
      <h2 id="audience-milestones" className="font-display text-2xl uppercase text-cream [text-shadow:3px_3px_0_var(--color-ink)] sm:text-3xl">
        {copy.milestones}
      </h2>
      <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4">
        {items.map((m, i) => {
          const fresh = isFresh(m);
          return (
            <li key={`${m.kind}-${m.value}`} className={`relative ${i % 2 ? "rotate-1" : "-rotate-1"}`}>
              <div className="relative rounded-lg border-[3px] border-ink bg-ink-soft p-1.5 shadow-[var(--shadow-ink)]">
                <div className={`flex items-center gap-2 rounded-md border-2 border-ink px-2.5 py-1.5 ${TAPES[i % TAPES.length]}`}>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xs uppercase tracking-wider text-ink">{dayLabel(m.day, locale)}</p>
                    <p className="font-hand text-lg leading-tight text-ink sm:text-xl">{copy.milestone[m.kind](formatNumber(m.value, locale))}</p>
                  </div>
                  {m === cheered && (
                    <span className="-my-1 block size-11 shrink-0 overflow-hidden rounded-full border-[3px] border-ink bg-cream animate-[pop-in_0.6s_ease-out_0.3s_both]" aria-hidden>
                      <KidBust who={CHEERING[m.kind]} face="happy" className="-mt-0.5 h-auto w-full" />
                    </span>
                  )}
                </div>
                <Reels />
              </div>
              {fresh && (
                <>
                  <span className="absolute -left-2 -top-3 -rotate-12 rounded-md border-2 border-ink bg-tomato px-1.5 font-display text-[11px] uppercase leading-tight text-cream shadow-[var(--shadow-ink-sm)] animate-[pop-in_0.5s_ease-out_both]">
                    {copy.fresh}
                  </span>
                  {m === cheered && CONFETTI.map((c) => (
                    <span key={c.left + c.top} className={`absolute size-2 rounded-[2px] border-[1.5px] border-ink ${c.tone} ${c.turn} animate-[pop-in_0.5s_ease-out_0.5s_both]`} style={{ left: c.left, top: c.top }} aria-hidden />
                  ))}
                </>
              )}
            </li>
          );
        })}
        {next && (
          <li className={`relative ${items.length % 2 ? "rotate-1" : "-rotate-1"}`}>
            <div className="rounded-lg border-[3px] border-dashed border-cream-3/70 bg-plum-900/60 p-1.5">
              <div className="rounded-md border-2 border-dashed border-cream-3/60 px-2.5 py-1.5">
                <p className="flex items-center gap-1.5 font-display text-xs uppercase tracking-wider text-cream-2">
                  <span className="size-2 rounded-full bg-tomato animate-[rec-blink_1.4s_steps(1)_infinite]" aria-hidden />
                  {copy.nextTape}
                  <span className="sr-only">, {copy.recording}</span>
                </p>
                <p className="font-hand text-lg leading-tight text-cream sm:text-xl">{copy.milestone[next.kind](formatNumber(next.value, locale))}</p>
                <p className="text-xs font-semibold text-cream-3">{copy.nextLeft(formatNumber(next.left, locale))}</p>
              </div>
              <Reels spinning />
            </div>
          </li>
        )}
      </ul>
    </section>
  );
}

export function HowWeCount({ cutover }: { cutover: string | null }) {
  const copy = useCopy(AUDIENCE_COPY);
  const locale = useLocale();
  return (
    <section id="how" aria-labelledby="audience-how" className="relative scroll-mt-24 rotate-[0.6deg] border-[3px] border-ink bg-paper p-4 shadow-[var(--shadow-ink-lg)] sm:p-5">
      <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 bg-mint/80" aria-hidden />
      <h2 id="audience-how" className="font-display text-xl uppercase text-ink sm:text-2xl">
        {copy.how}
      </h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-[15px] font-medium leading-snug text-ink-soft marker:text-ink">
        {copy.howItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
        {cutover && <li>{copy.howSources(dayLabel(addDays(cutover, -1), locale))}</li>}
        <li>{copy.howRefresh}</li>
      </ul>
      <a
        href={METHODOLOGY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-display text-sm uppercase text-ink underline decoration-sun decoration-[3px] underline-offset-4 hover:decoration-tangerine"
      >
        {copy.methodology}
        <ExternalLinkIcon className="size-4" />
      </a>
    </section>
  );
}
