"use client";

import { RatingStar } from "@/components/art/Icons";
import { IntentLink } from "@/components/ui/IntentLink";
import { useCopy } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import { useSound } from "@/lib/audio/hooks";
import { useHydrated, useProgress } from "@/lib/progress/hooks";

const COPY = localized({
  "pt-BR": { visitor: "VISITANTE", number: "Nº", audience: "Ver a audiência do canal" },
  en: { visitor: "VISITOR", number: "No.", audience: "See the channel ratings" },
});

export function VisitorCounter({ className = "" }: { className?: string }) {
  const copy = useCopy(COPY);
  const { play } = useSound();
  const progress = useProgress();
  const hydrated = useHydrated();
  const number = hydrated ? progress.visitorNumber + Math.max(0, progress.visits - 1) : null;
  return (
    <IntentLink
      href="/audience"
      onClick={() => play("click")}
      className={`press relative inline-block -rotate-2 border-[3px] border-ink bg-cream px-4 py-2 shadow-[var(--shadow-ink)] wobbly-sm transition-transform hover:rotate-0 ${className}`}
    >
      <span className="absolute -right-3 -top-3" aria-hidden>
        <RatingStar className="size-7" />
      </span>
      <span className="block font-display text-xs tracking-widest text-ink-soft">{copy.visitor}</span>
      <span className="block font-display text-xl leading-none text-ink tabular-nums">
        {copy.number} {number === null ? "—" : String(number).padStart(7, "0")}
      </span>
      <span className="sr-only">. {copy.audience}</span>
    </IntentLink>
  );
}
