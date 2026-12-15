"use client";

import { useCallback, useRef, useState, type ComponentType } from "react";
import { track, type CardSource } from "@/lib/telemetry";
import { tierOf, type ChristmasCardData } from "./ChristmasCardArt";

type Sheet = ComponentType<{ card: ChristmasCardData; from: CardSource; onClose: () => void }>;

export function useCardSheet(from: CardSource) {
  const [sheet, setSheet] = useState<{ Component: Sheet; card: ChristmasCardData } | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = useCallback(async (card: ChristmasCardData, origin?: HTMLElement | null) => {
    opener.current = origin ?? (document.activeElement as HTMLElement | null);
    track({ name: "card_action", action: "open", from, tier: tierOf(card.place), touch: window.matchMedia("(pointer: coarse)").matches });
    const { CardSheet } = await import("./CardSheet");
    setSheet({ Component: CardSheet, card });
  }, [from]);
  const close = useCallback(() => {
    setSheet(null);
    window.setTimeout(() => opener.current?.focus(), 0);
  }, []);
  const node = sheet ? <sheet.Component card={sheet.card} from={from} onClose={close} /> : null;
  return { open, node };
}
