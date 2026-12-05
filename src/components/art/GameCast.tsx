import type React from "react";
import type { Locale } from "@/i18n/locales";
import { BadIdeasLabCast } from "./BadIdeasLabCast";
import { DeadEndStreetCast } from "./DeadEndStreetCast";
import { DownhillDerbyCast } from "./DownhillDerbyArt";
import { FoodFightCast } from "./FoodFightArt";
import { OffAirVacationDecoBust, OffAirVacationResult } from "./OffAirVacationArt";
import { OperationRecessCast } from "./OperationRecessArt";
import { PajamaWarCast } from "./PajamaWarArt";
import { PastBedtimeCast } from "./PastBedtimeArt";
import { TalentShowCast } from "./TalentShowArt";
import { FOLK_INFO, FolkBust, type FolkId } from "@/components/characters/ResortFolks";

export type CastMood = "intro" | "win" | "lose";

function PajamaCast({ mood, featured }: { mood: CastMood; featured?: string }) {
  const size = mood === "intro" ? "w-56 md:w-72" : mood === "win" ? "w-36 sm:w-44 sm:shorter:w-36" : "w-44 sm:w-52 sm:shorter:w-40";
  return <PajamaWarCast mood={mood} featured={featured} className={size} />;
}

function isFolk(id: string | undefined): id is FolkId {
  return Boolean(id && id in FOLK_INFO);
}

function ResortCast({ mood, featured, locale }: { mood: CastMood; featured?: string; locale: Locale }) {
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
}

function StreetCast({ mood }: { mood: CastMood }) {
  return <DeadEndStreetCast mood={mood} className={mood === "intro" ? "w-56 md:w-72" : "w-44 sm:w-52 sm:shorter:w-40"} />;
}

function LabCast({ mood }: { mood: CastMood }) {
  return <BadIdeasLabCast mood={mood} className={mood === "intro" ? "w-56 md:w-64" : "w-44 sm:w-52 sm:shorter:w-40"} />;
}

function RecessCast({ mood, locale }: { mood: CastMood; locale: Locale }) {
  return <OperationRecessCast mood={mood} locale={locale} className={mood === "intro" ? "w-56 md:w-72" : "w-36 sm:w-44 sm:shorter:w-36"} />;
}

function DerbyCast({ mood, featured, locale }: { mood: CastMood; featured?: string; locale: Locale }) {
  return <DownhillDerbyCast mood={mood} featured={featured} locale={locale} className={mood === "intro" ? "w-56 md:w-72" : "w-40 sm:w-48 sm:shorter:w-40"} />;
}

function NightCast({ mood }: { mood: CastMood }) {
  return <PastBedtimeCast mood={mood} className={mood === "intro" ? "w-56 md:w-72" : "w-40 sm:w-48 sm:shorter:w-40"} />;
}

function ShowCast({ mood, featured }: { mood: CastMood; featured?: string }) {
  return <TalentShowCast mood={mood} featured={featured} className={mood === "intro" ? "w-56 md:w-72" : "w-40 sm:w-48 sm:shorter:w-40"} />;
}

function CanteenCast({ mood }: { mood: CastMood }) {
  return <FoodFightCast mood={mood} className={mood === "intro" ? "w-56 md:w-64" : "w-44 sm:w-52 sm:shorter:w-40"} />;
}

export const GAME_CAST: Record<string, (props: { mood: CastMood; featured?: string; locale: Locale }) => React.JSX.Element> = {
  "dead-end-street": StreetCast,
  "bad-ideas-lab": LabCast,
  "food-fight": CanteenCast,
  "pajama-war": PajamaCast,
  "operation-recess": RecessCast,
  "off-air-vacation": ResortCast,
  "downhill-derby": DerbyCast,
  "past-bedtime": NightCast,
  "talent-show": ShowCast,
};

export function guestCardClass(id: string) {
  if (isFolk(id)) return FOLK_INFO[id].card;
  return "bg-cream";
}

export function GuestBust({ id, className }: { id: string; className?: string }) {
  if (isFolk(id)) return <FolkBust id={id} mood="happy" className={className} clip />;
  return null;
}
