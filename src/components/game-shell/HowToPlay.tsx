"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { ControlCards, HowToCard, MoreControls } from "@/components/ui/HowTo";
import type { GameMeta } from "@/games/registry";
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
  "pt-BR": { steps: "Passos", keys: "Ver controles de teclado e mouse", touch: "Ver controles de toque" },
  en: { steps: "Steps", keys: "See keyboard and mouse controls", touch: "See touch controls" },
});

export function HowToPlay({ game }: { game: GameMeta }) {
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
