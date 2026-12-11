"use client";

import { useEffect, useState } from "react";
import { Sparkle } from "@/components/art/Badges";
import { CheckIcon } from "@/components/art/Icons";
import { Mascot404 } from "@/components/mascot/Mascot404";
import { useCopy } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { KeyText } from "@/components/ui/KeyText";

export const LOADING_STEPS = localized({
  "pt-BR": [
    { at: 0, text: "Ligando a transmissão..." },
    { at: 0.3, text: "Procurando o controle remoto..." },
    { at: 0.55, text: "Aquecendo os pixels..." },
    { at: 0.9, text: "Quase lá..." },
    { at: 1, text: "Pronto! (talvez)" },
  ],
  en: [
    { at: 0, text: "Starting the broadcast..." },
    { at: 0.3, text: "Looking for the remote..." },
    { at: 0.55, text: "Warming up the pixels..." },
    { at: 0.9, text: "Almost there..." },
    { at: 1, text: "Ready! (maybe)" },
  ],
});

const DEFAULT_TIPS = localized({
  "pt-BR": ["Toda grande invenção começou como uma péssima ideia.", "Se travar, tente desligar e ligar de novo."],
  en: ["Every great invention started out as a terrible idea.", "If it freezes, try turning it off and on again."],
});

const COPY = localized({
  "pt-BR": { title: "Carregando", label: "Carregando o jogo", tip: "Dica 404:", slow: "Está demorando mais que o normal. Ainda carregando..." },
  en: { title: "Loading", label: "Loading the game", tip: "404 tip:", slow: "This is taking longer than usual. Still loading..." },
});

const SLOW_MS = 12000;

export function pickTip(seed: number, tips: string[] | undefined, locale: Locale) {
  const pool = tips ?? DEFAULT_TIPS[locale];
  return pool[Math.abs(seed) % pool.length];
}

export function LoadingScreen({
  progress,
  tip,
  leaving,
}: {
  progress: number;
  tip: string;
  leaving: boolean;
}) {
  const pct = Math.round(progress * 100);
  const copy = useCopy(COPY);
  const steps = useCopy(LOADING_STEPS);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (leaving) return;
    const timer = window.setTimeout(() => setSlow(true), SLOW_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);
  return (
    <div
      className={`absolute inset-0 z-40 grid place-items-center overflow-y-auto bg-plum-900 p-4 transition-opacity duration-300 ${leaving ? "pointer-events-none opacity-0" : "opacity-100"}`}
      style={{ backgroundImage: "var(--dots-dark)", backgroundSize: "18px 18px" }}
    >
      <div className="paper relative grid w-full max-w-3xl items-center gap-4 border-[3px] border-ink p-5 shadow-[var(--shadow-ink-lg)] wobbly sm:grid-cols-[1fr_1.25fr] sm:p-8">
        <Sparkle className="absolute -left-4 top-6 w-10 -rotate-12" />
        <Sparkle className="absolute right-6 -top-5 w-9" color="#b9a6ef" />
        <div className="relative order-2 mx-auto w-44 sm:order-1 sm:w-full sm:max-w-64">
          <div style={{ animation: "float 1.8s ease-in-out infinite" }}>
            <Mascot404 pose="controller" expression={progress >= 1 ? "excited" : "happy"} className="w-full" />
          </div>
        </div>
        <div className="order-1 sm:order-2">
          <h1 className="font-display text-4xl uppercase tracking-wide text-ink sm:text-5xl">
            {copy.title}<span style={{ animation: "blink-caret 1s steps(2) infinite" }}>...</span>
          </h1>
          <div
            role="progressbar"
            aria-label={copy.label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="mt-4 h-9 overflow-hidden rounded-full border-[3px] border-ink bg-cream-2 shadow-[var(--shadow-ink-sm)]"
          >
            <div
              className="relative h-full overflow-hidden rounded-full border-r-[3px] border-ink bg-plum-500 transition-[width] duration-200 ease-out"
              style={{ width: `${Math.max(6, pct)}%` }}
            >
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "linear-gradient(-45deg, rgba(255,255,255,.18) 25%, transparent 25% 50%, rgba(255,255,255,.18) 50% 75%, transparent 75%)",
                  backgroundSize: "40px 40px",
                  animation: "stripe-scroll 0.8s linear infinite",
                }}
              />
              <div className="absolute inset-y-0 right-0 w-8 bg-tangerine" />
            </div>
          </div>
          <ul className="mt-4 space-y-1.5" aria-hidden>
            {steps.map((step) => {
              const done = progress >= step.at && (step.at < 1 || progress >= 1);
              return (
                <li key={step.text} className={`flex items-center gap-2 font-hand text-lg ${done ? "text-ink" : "text-ink/35"}`}>
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-md border-[2.5px] border-ink text-sm font-bold ${done ? "bg-mint" : "bg-cream"}`}
                  >
                    {done ? <CheckIcon className="size-4" /> : null}
                  </span>
                  {step.text}
                </li>
              );
            })}
          </ul>
          <p role="status" className={slow ? "mt-3 font-hand text-lg leading-snug text-tomato-deep" : "sr-only"}>
            {slow ? copy.slow : ""}
          </p>
          <div className="mt-5 -rotate-2 rounded-xl border-[3px] border-ink bg-sun px-4 py-2 shadow-[var(--shadow-ink)]">
            <p className="font-display text-sm uppercase tracking-wider text-ink">{copy.tip}</p>
            <p className="font-hand text-lg leading-snug text-ink">
              <KeyText text={tip} />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
