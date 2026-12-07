"use client";

import { ExternalLinkIcon } from "@/components/art/Icons";
import { useCopy, useLocale } from "@/i18n/client";
import { formatNumber } from "@/i18n/format";
import { addDays } from "@/lib/missions/calendar";
import { METHODOLOGY_URL, type Milestone } from "@/lib/metrics/audience";
import { AUDIENCE_COPY } from "./copy";
import { dayLabel } from "./hooks";

const TAPES = ["bg-sun", "bg-mint", "bg-bubblegum", "bg-tangerine"];

export function Milestones({ items }: { items: Milestone[] }) {
  const copy = useCopy(AUDIENCE_COPY);
  const locale = useLocale();
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="audience-milestones">
      <h2 id="audience-milestones" className="font-display text-2xl uppercase text-cream [text-shadow:3px_3px_0_var(--color-ink)] sm:text-3xl">
        {copy.milestones}
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
        {items.map((m, i) => (
          <li key={m.kind} className={`rounded-lg border-[3px] border-ink bg-ink-soft p-1.5 shadow-[var(--shadow-ink)] ${i % 2 ? "rotate-1" : "-rotate-1"}`}>
            <div className={`rounded-md border-2 border-ink px-2.5 py-1.5 ${TAPES[i % TAPES.length]}`}>
              <p className="font-display text-xs uppercase tracking-wider text-ink">{dayLabel(m.day, locale)}</p>
              <p className="font-hand text-lg leading-tight text-ink sm:text-xl">{copy.milestone[m.kind](formatNumber(m.value, locale))}</p>
            </div>
            <div className="mt-1.5 flex justify-center gap-6" aria-hidden>
              <span className="size-4 rounded-full border-[3px] border-ink bg-plum-950" />
              <span className="size-4 rounded-full border-[3px] border-ink bg-plum-950" />
            </div>
          </li>
        ))}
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
