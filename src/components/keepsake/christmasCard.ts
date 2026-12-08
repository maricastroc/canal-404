import type { RiderId } from "@/components/art/DownhillDerbyArt";
import { formatTime } from "@/games/downhill-derby/time";
import type { KeepsakeCard } from "@/games/types";
import type { Locale } from "@/i18n/locales";
import { boardNickname } from "@/lib/competition/nickname";
import type { ChristmasCardData } from "./ChristmasCardArt";

const RIDERS: readonly RiderId[] = ["deco", "lina", "bruno", "mila"];

export function cardData(card: KeepsakeCard, locale: Locale, nickname: string | null | undefined): ChristmasCardData {
  const who = RIDERS.find((r) => r === card.who) ?? "deco";
  return { who, place: card.place, time: formatTime(card.time, locale), name: nickname ? boardNickname(nickname) : null };
}
