import type { ReactNode } from "react";
import { ChevronRightIcon } from "@/components/art/Icons";
import { KeyText } from "@/components/ui/KeyText";
import type { ControlHint } from "@/games/registry";

export function HowToCard({ index, title, text, art, compact = false, className = "" }: { index: number; title: string; text: string; art: ReactNode; compact?: boolean; className?: string }) {
  return (
    <li className={`border-[3px] border-ink ${compact ? "rounded-xl bg-cream p-2.5 shadow-[var(--shadow-ink-sm)]" : "paper p-3 shadow-[var(--shadow-ink)] wobbly-sm"} ${className}`}>
      <div aria-hidden className="aspect-[200/130] overflow-hidden rounded-lg border-[3px] border-ink bg-cream-2">
        {art}
      </div>
      <p className={`flex items-center font-display uppercase leading-tight text-ink ${compact ? "mt-2 gap-2 text-lg" : "mt-3 gap-2.5 text-2xl"}`}>
        <span className={`grid shrink-0 place-items-center rounded-full border-[3px] border-ink bg-sun ${compact ? "size-7 text-sm" : "size-9 text-lg"}`}>{index + 1}</span>
        {title}
      </p>
      <p className={`mt-1 leading-snug text-ink-soft ${compact ? "text-[15px]" : ""}`}>{text}</p>
    </li>
  );
}

export function ControlCards({ items }: { items: ControlHint[] }) {
  return (
    <dl className="grid gap-2 sm:grid-cols-2">
      {items.map((c) => (
        <div key={c.input} className="flex flex-col rounded-lg border-2 border-ink bg-cream-2 px-3 py-2 sm:[&:last-child:nth-child(odd)]:col-span-2">
          <dt className="font-display text-sm uppercase tracking-wide text-ink">
            <KeyText text={c.input} />
          </dt>
          <dd className="leading-snug text-ink-soft">
            <KeyText text={c.action} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function MoreControls({ label, items }: { label: string; items: ControlHint[] }) {
  return (
    <details className="group mt-3">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-display text-sm uppercase tracking-wide text-ink underline decoration-2 underline-offset-4 [&::-webkit-details-marker]:hidden">
        <ChevronRightIcon className="size-4 transition-transform group-open:rotate-90" />
        {label}
      </summary>
      <div className="mt-2">
        <ControlCards items={items} />
      </div>
    </details>
  );
}
