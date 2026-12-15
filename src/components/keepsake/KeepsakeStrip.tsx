"use client";

import { useRef } from "react";
import { BaubleBadge } from "@/components/art/Badges";
import type { LevelKeepsake } from "@/games/types";
import { useLocale } from "@/i18n/client";
import { ordinal } from "@/i18n/format";
import { useCompetition } from "@/lib/competition/hooks";
import type { CardSource } from "@/lib/telemetry";
import { tierOf } from "./ChristmasCardArt";
import { cardData } from "./christmasCard";
import { KEEPSAKE_COPY } from "./copy";
import { useCardSheet } from "./useCardSheet";

export function KeepsakeStrip({ keepsake, from, tone = "dark", className = "" }: { keepsake: LevelKeepsake; from: CardSource; tone?: "dark" | "paper"; className?: string }) {
  const locale = useLocale();
  const copy = KEEPSAKE_COPY[locale];
  const competition = useCompetition();
  const sheet = useCardSheet(from);
  const button = useRef<HTMLButtonElement>(null);
  const dark = tone === "dark";
  const card = keepsake.card ? cardData(keepsake.card, locale, competition.player?.nickname) : null;
  return (
    <div className={`flex items-start gap-2.5 ${dark ? "rounded-xl border-[3px] border-ink bg-plum-900 px-2.5 py-2 text-cream shadow-[var(--shadow-ink-sm)]" : "text-ink"} ${className}`}>
      <BaubleBadge className={`w-8 shrink-0 ${card ? "" : "opacity-60 grayscale"}`} />
      <div className="min-w-0 flex-1 leading-tight">
        {card ? (
          <>
            <p className={`font-display text-xs uppercase tracking-wider ${dark ? "text-sun" : "text-ink"}`}>{copy.card}</p>
            <p className={`text-xs font-semibold ${dark ? "text-cream-2" : "text-ink-soft"}`}>{copy.cardLine(copy.tier[tierOf(card.place)], ordinal(card.place, locale), card.time)}</p>
            <button
              ref={button}
              type="button"
              onClick={() => void sheet.open(card, button.current)}
              className="press mt-1.5 min-h-9 rounded-lg border-2 border-ink bg-sun px-2.5 font-display text-xs uppercase tracking-wider text-ink shadow-[var(--shadow-ink-sm)]"
            >
              {copy.openShort}
            </button>
          </>
        ) : (
          <p className={`text-xs font-semibold ${dark ? "text-cream-2" : "text-ink-soft"}`}>{keepsake.pending ? copy.pending : copy.teaser}</p>
        )}
      </div>
      {sheet.node}
    </div>
  );
}
