"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { ControlCards, HowToCard, MoreControls } from "@/components/ui/HowTo";
import type { GameMeta } from "@/games/registry";
import type { StageGuide } from "@/games/types";
import { useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { useNarrowScreen, useTouchScreen } from "@/lib/device";

type Step = 0 | 1 | 2;

const ART: Record<string, ComponentType<{ step: Step; locale: Locale }>> = {
  "bad-ideas-lab": dynamic(() => import("@/components/art/BadIdeasLabArt").then((m) => m.BadIdeasLabHowToPanel)),
  "dead-end-street": dynamic(() => import("@/components/art/DeadEndStreetArt").then((m) => m.DeadEndStreetHowToPanel)),
  "downhill-derby": dynamic(() => import("@/components/art/DownhillDerbyArt").then((m) => m.DownhillDerbyHowToPanel)),
  "food-fight": dynamic(() => import("@/components/art/FoodFightArt").then((m) => m.FoodFightHowToPanel)),
  "off-air-vacation": dynamic(() => import("@/components/art/OffAirVacationArt").then((m) => m.OffAirVacationHowToPanel)),
  "operation-recess": dynamic(() => import("@/components/art/OperationRecessArt").then((m) => m.OperationRecessHowToPanel)),
  "pajama-war": dynamic(() => import("@/components/art/PajamaWarArt").then((m) => m.PajamaWarHowToPanel)),
  "past-bedtime": dynamic(() => import("@/components/art/PastBedtimeArt").then((m) => m.PastBedtimeHowToPanel)),
  "talent-show": dynamic(() => import("@/components/art/TalentShowArt").then((m) => m.TalentShowHowToPanel)),
};

const COPY = localized({
  "pt-BR": { stage: "Nesta etapa", steps: "Passos", keys: "Ver controles de teclado e mouse", touch: "Ver controles de toque" },
  en: { stage: "This stage", steps: "Steps", keys: "See keyboard and mouse controls", touch: "See touch controls" },
});

export function HowToPlay({ game, guide }: { game: GameMeta; guide?: StageGuide | null }) {
  const locale = useLocale();
  const copy = COPY[locale];
  const touch = useTouchScreen();
  const narrow = useNarrowScreen();
  const Art = ART[game.slug];
  const device = touch ? "touch" : "keys";
  const controls = game.controls ?? [];
  const mine = controls.filter((c) => !c.on || c.on === device);
  const other = controls.filter((c) => c.on && c.on !== device);
  return (
    <div>
      {guide ? <StageGuideCard guide={guide} label={copy.stage} /> : null}
      {game.howTo?.length ? (
        <ol
          tabIndex={narrow ? 0 : undefined}
          aria-label={copy.steps}
          className="-mx-1 grid snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 outline-none focus-visible:ring-4 focus-visible:ring-sun max-sm:auto-cols-[78%] max-sm:grid-flow-col sm:grid-cols-3 sm:overflow-visible"
        >
          {game.howTo.map((step, i) => (
            <HowToCard key={step.title} compact index={i} title={step.title} text={step.text} art={Art ? <Art step={i as Step} locale={locale} /> : null} className="snap-start" />
          ))}
        </ol>
      ) : null}
      {mine.length ? (
        <div className="mt-3">
          <ControlCards items={mine} />
          {other.length ? <MoreControls label={touch ? copy.keys : copy.touch} items={other} /> : null}
        </div>
      ) : null}
    </div>
  );
}

function StageGuideCard({ guide, label }: { guide: StageGuide; label: string }) {
  return (
    <section aria-label={`${label}: ${guide.title}`} className="mb-4 rounded-xl border-[3px] border-ink bg-cream-2 px-4 py-3 sm:px-5 sm:py-4">
      <p className="font-display text-sm uppercase tracking-wider text-ink-soft">{label}</p>
      <h3 className="font-display text-xl leading-tight text-ink sm:text-2xl">{guide.title}</h3>
      <p className="mt-1 text-base font-bold leading-snug text-ink sm:text-lg">{guide.goal}</p>
      {guide.rules.length ? (
        <ul className="mt-2 space-y-1.5 text-base leading-snug text-ink sm:text-lg">
          {guide.rules.map((rule) => (
            <li key={rule} className="flex gap-2">
              <span aria-hidden="true">–</span>
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {guide.legend.length ? (
        <>
          <h4 className="mt-4 font-display text-sm uppercase tracking-wider text-ink-soft">{guide.legendTitle}</h4>
          <ul className="mt-2 grid gap-x-4 gap-y-2 sm:grid-cols-2">
            {guide.legend.map((item) => (
              <li key={item.text} className="flex items-center gap-3 text-base leading-snug text-ink">
                <span aria-hidden="true" className="size-10 shrink-0 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${item.icon})` }} />
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
