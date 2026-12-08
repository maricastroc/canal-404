"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { BaubleBadge } from "@/components/art/Badges";
import { GiftIcon } from "@/components/art/Icons";
import type { ResultKeepsake } from "@/games/types";
import { useLocale } from "@/i18n/client";
import { ordinal } from "@/i18n/format";
import { useSound } from "@/lib/audio/hooks";
import { useCompetition } from "@/lib/competition/hooks";
import { tierOf } from "./ChristmasCardArt";
import { cardData } from "./christmasCard";
import { HEADS, KEEPSAKE_COPY } from "./copy";
import { Garland } from "./Garland";
import { KEEPSAKE_SFX } from "./sounds";
import { useCardSheet } from "./useCardSheet";

const OPEN = "press inline-flex min-h-11 items-center gap-2 rounded-xl border-[3px] border-ink bg-sun px-4 font-display text-base uppercase tracking-wide text-ink shadow-[var(--shadow-ink-sm)]";

export function UnlockMoment({ keepsake, delay }: { keepsake: ResultKeepsake; delay: number }) {
  const locale = useLocale();
  const copy = KEEPSAKE_COPY[locale];
  const reduced = useReducedMotion();
  const { playRecipe } = useSound();
  const competition = useCompetition();
  const sheet = useCardSheet();
  const button = useRef<HTMLButtonElement>(null);
  const { status } = keepsake;
  const card = cardData(keepsake.card, locale, competition.player?.nickname);
  const tier = tierOf(card.place);
  const place = ordinal(card.place, locale);
  const [first, second] = HEADS[tier];
  const head = (face: string) => `/assets/downhill-derby/${card.who}-head-${face}.svg`;

  useEffect(() => {
    if (status === "same") return;
    const id = window.setTimeout(() => playRecipe(status === "new" ? KEEPSAKE_SFX.unlock : KEEPSAKE_SFX.updated), delay * 1000);
    return () => window.clearTimeout(id);
  }, [status, delay, playRecipe]);

  const open = () => void sheet.open(card, button.current);

  if (status === "same") {
    return (
      <section aria-label={copy.title} className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border-[3px] border-ink bg-plum-900 px-3 py-2.5 text-cream shadow-[var(--shadow-ink-sm)] max-sm:mt-3">
        <BaubleBadge className="w-9 shrink-0" />
        <p className="min-w-0 flex-1 basis-48 text-sm leading-snug">
          <span className="font-display uppercase tracking-wide text-sun">{copy.title}</span> · {copy.sameText(copy.tier[tier], place)}
        </p>
        <button ref={button} type="button" onClick={open} className="press inline-flex min-h-11 items-center gap-1.5 font-display text-sm uppercase tracking-wider text-sun underline decoration-2 underline-offset-4 hover:text-cream">
          {copy.openShort}
        </button>
        {sheet.node}
      </section>
    );
  }

  const fresh = status === "new";
  const t = (s: number) => (reduced ? 0 : delay + s);
  return (
    <section aria-label={copy.title} className="relative mt-4 overflow-hidden rounded-2xl border-[3px] border-ink bg-[linear-gradient(#1f1839,#3f3170)] px-3 pb-3 pt-11 text-cream shadow-[var(--shadow-ink-sm)] max-sm:mt-3">
      <Garland count={9} size={18} sag={6} mode={reduced ? "lit" : fresh ? "light-up" : "flash"} start={delay} />
      <motion.div
        aria-hidden
        className="absolute left-2.5 top-5 w-14 origin-top"
        initial={reduced || !fresh ? false : { y: -90 }}
        animate={reduced || !fresh ? { rotate: 0 } : { y: 0, rotate: [0, 9, -6, 3, 0] }}
        transition={{ y: { delay: t(0.2), type: "spring", stiffness: 260, damping: 14 }, rotate: { delay: t(0.55), duration: 1.4, ease: "easeInOut" } }}
      >
        <BaubleBadge className="w-full" />
      </motion.div>
      <motion.div
        aria-hidden
        className="absolute right-[-6px] top-12 size-[72px]"
        initial={reduced ? false : { x: 90 }}
        animate={{ x: 0 }}
        transition={{ delay: t(0.45), type: "spring", stiffness: 300, damping: 18 }}
      >
        <svg viewBox="0 0 72 72" className="absolute inset-0 size-full">
          <image href={head(first)} width={72} height={72} />
          <motion.image href={head(second)} width={72} height={72} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: t(1.05), duration: 0.2 }} />
        </svg>
      </motion.div>
      <div className="ml-16 mr-14 min-w-0">
        <motion.span
          className={`inline-block rounded-md border-2 border-ink px-2 font-display text-[11px] uppercase leading-5 tracking-wider text-ink ${fresh ? "bg-sun" : "bg-mint"}`}
          initial={reduced ? false : { scale: 0.2, rotate: -12, opacity: 0 }}
          animate={{ scale: 1, rotate: -2, opacity: 1 }}
          transition={{ delay: t(0.35), type: "spring", stiffness: 420, damping: 16 }}
        >
          {fresh ? copy.unlocked : copy.updated}
        </motion.span>
        <motion.div initial={reduced ? false : { y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: t(0.55), duration: 0.35 }}>
          <h3 className="mt-1.5 font-display text-2xl uppercase leading-none tracking-wide text-cream">{copy.title}</h3>
          <p className="mt-1 text-sm leading-snug text-plum-300">{fresh ? copy.readyText(copy.tier[tier], place) : copy.updatedText(copy.tier[tier], place, card.time)}</p>
        </motion.div>
      </div>
      <button ref={button} type="button" onClick={open} className={`${OPEN} mt-3`}>
        <GiftIcon className="size-5" /> {copy.open}
      </button>
      {sheet.node}
    </section>
  );
}
