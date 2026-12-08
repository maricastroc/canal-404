"use client";

import type { GameMeta } from "@/games/registry";
import { useCopy, useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import { dareCard } from "@/lib/dares/copy";
import type { DareView } from "@/lib/dares/dare";

const COPY = localized({
  "pt-BR": { goal: "Faça melhor que essa marca." },
  en: { goal: "Do better than this mark." },
});

export function DareBrief({ game, dare }: { game: GameMeta; dare: DareView }) {
  const copy = useCopy(COPY);
  const locale = useLocale();
  const card = dareCard(dare, game, locale);
  return (
    <section aria-labelledby="dare-brief-title" className="on-dark mt-4 overflow-hidden rounded-xl border-[3px] border-ink bg-plum-800 text-cream shadow-[var(--shadow-ink-sm)]">
      <p className="truncate border-b-[3px] border-ink bg-tomato px-3 py-1 font-display text-sm uppercase tracking-wider text-cream">{card.kicker}</p>
      <div className="p-3 sm:p-4">
        {card.place ? <p className="font-display text-xs uppercase tracking-wider text-plum-300">{card.place}</p> : null}
        <h2 id="dare-brief-title" className="font-display text-4xl uppercase leading-none tracking-wide text-sun [text-shadow:2px_3px_0_var(--color-ink)]">
          {card.mark}
        </h2>
        <p className="copy-lede mt-1.5 text-cream">{copy.goal}</p>
      </div>
    </section>
  );
}
