"use client";

import { useMemo, useRef } from "react";
import { GiftIcon } from "@/components/art/Icons";
import { useLocale } from "@/i18n/client";
import { useCompetition } from "@/lib/competition/hooks";
import { cardData } from "./christmasCard";
import { KEEPSAKE_COPY } from "./copy";
import { savedChristmasCard } from "./savedCard";
import { useCardSheet } from "./useCardSheet";

export function ChristmasCardLink() {
  const locale = useLocale();
  const copy = KEEPSAKE_COPY[locale];
  const competition = useCompetition();
  const sheet = useCardSheet("extras");
  const button = useRef<HTMLButtonElement>(null);
  const keepsake = useMemo(() => savedChristmasCard(), []);
  if (!keepsake.card) return keepsake.pending ? <p className="copy-sm mt-1 text-ink-soft">{copy.pending}</p> : null;
  const card = cardData(keepsake.card, locale, competition.player?.nickname);
  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => void sheet.open(card, button.current)}
        className="press mt-1.5 inline-flex min-h-10 items-center gap-1.5 font-display text-sm uppercase tracking-wider text-plum-700 underline decoration-2 underline-offset-4 hover:text-ink"
      >
        <GiftIcon className="size-4" /> {copy.openShort}
      </button>
      {sheet.node}
    </>
  );
}
