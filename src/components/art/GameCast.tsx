"use client";

import type React from "react";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/locales";

export type CastMood = "intro" | "win" | "lose";

type CastProps = { mood: CastMood; featured?: string; locale: Locale };

type CastArt = (props: CastProps) => React.ReactNode;

const CASTS: Record<string, () => Promise<CastArt>> = {
  "dead-end-street": () =>
    import("./DeadEndStreetCast").then(({ DeadEndStreetCast }) => {
      return function render({ mood }: CastProps) {
        return <DeadEndStreetCast mood={mood} className={mood === "intro" ? "w-56 md:w-72" : "w-44 sm:w-52 sm:shorter:w-40"} />;
      };
    }),
  "bad-ideas-lab": () =>
    import("./BadIdeasLabCast").then(({ BadIdeasLabCast }) => {
      return function render({ mood }: CastProps) {
        return <BadIdeasLabCast mood={mood} className={mood === "intro" ? "w-56 md:w-64" : "w-44 sm:w-52 sm:shorter:w-40"} />;
      };
    }),
  "food-fight": () =>
    import("./FoodFightArt").then(({ FoodFightCast }) => {
      return function render({ mood }: CastProps) {
        return <FoodFightCast mood={mood} className={mood === "intro" ? "w-56 md:w-64" : "w-44 sm:w-52 sm:shorter:w-40"} />;
      };
    }),
  "pajama-war": () =>
    import("./PajamaWarArt").then(({ PajamaWarCast }) => {
      return function render({ mood, featured }: CastProps) {
        const size = mood === "intro" ? "w-56 md:w-72" : "w-36 sm:w-44 sm:shorter:w-36";
        return <PajamaWarCast mood={mood} featured={featured} className={size} />;
      };
    }),
  "operation-recess": () =>
    import("./OperationRecessArt").then(({ OperationRecessCast }) => {
      return function render({ mood, locale }: CastProps) {
        return <OperationRecessCast mood={mood} locale={locale} className={mood === "intro" ? "w-56 md:w-72" : "w-36 sm:w-44 sm:shorter:w-36"} />;
      };
    }),
  "off-air-vacation": () =>
    Promise.all([import("./OffAirVacationArt"), import("@/components/characters/ResortFolks")]).then(([{ OffAirVacationDecoBust, OffAirVacationResult }, { FolkBust }]) => {
      return function render({ mood, featured, locale }: CastProps) {
        if (mood === "intro") {
          return (
            <div className="flex shrink-0 items-end">
              <FolkBust id="bigodes" mood="look" className="w-20 -rotate-6 sm:w-24" />
              <OffAirVacationDecoBust className="-ml-4 w-20 sm:w-24" />
              <FolkBust id="marola" mood="happy" className="-ml-4 w-20 rotate-6 sm:w-24" />
            </div>
          );
        }
        return <OffAirVacationResult ending={featured === "off" ? "off" : "on"} locale={locale} className="w-36 sm:w-44 sm:shorter:w-36" />;
      };
    }),
  "downhill-derby": () =>
    import("./DownhillDerbyArt").then(({ DownhillDerbyCast }) => {
      return function render({ mood, featured, locale }: CastProps) {
        return <DownhillDerbyCast mood={mood} featured={featured} locale={locale} className={mood === "intro" ? "w-56 md:w-72" : "w-40 sm:w-48 sm:shorter:w-40"} />;
      };
    }),
  "past-bedtime": () =>
    import("./PastBedtimeArt").then(({ PastBedtimeCast }) => {
      return function render({ mood }: CastProps) {
        return <PastBedtimeCast mood={mood} className={mood === "intro" ? "w-56 md:w-72" : "w-40 sm:w-48 sm:shorter:w-40"} />;
      };
    }),
  "talent-show": () =>
    import("./TalentShowArt").then(({ TalentShowCast }) => {
      return function render({ mood, featured }: CastProps) {
        return <TalentShowCast mood={mood} featured={featured} className={mood === "intro" ? "w-56 md:w-72" : "w-40 sm:w-48 sm:shorter:w-40"} />;
      };
    }),
};

const ready = new Map<string, CastArt>();
const pending = new Map<string, Promise<CastArt | null>>();

export function loadCast(slug: string): Promise<CastArt | null> {
  const known = pending.get(slug);
  if (known) return known;
  const load = CASTS[slug];
  const next = load
    ? load().then(
        (view) => {
          ready.set(slug, view);
          return view;
        },
        () => {
          pending.delete(slug);
          return null;
        },
      )
    : Promise.resolve(null);
  pending.set(slug, next);
  return next;
}

export function useCastArt(slug: string) {
  const [view, setView] = useState<CastArt | null | undefined>(() => ready.get(slug) ?? (slug in CASTS ? undefined : null));
  useEffect(() => {
    if (view !== undefined) return;
    let live = true;
    void loadCast(slug).then((next) => {
      if (live) setView(() => next);
    });
    return () => {
      live = false;
    };
  }, [slug, view]);
  return view;
}
