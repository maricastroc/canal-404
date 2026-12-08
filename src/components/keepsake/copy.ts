import { localized } from "@/i18n/copy";
import type { CardTier } from "./ChristmasCardArt";

export const KEEPSAKE_COPY = localized({
  "pt-BR": {
    title: "Trenó Sem Freio",
    tier: { gift: "presentão", small: "lembrancinha", sock: "meia de novo" } satisfies Record<CardTier, string>,
    unlocked: "Conquista desbloqueada",
    updated: "Cartão atualizado",
    readyText: (tier: string, place: string) => `Seu cartão de Natal ficou pronto: ${tier}, ${place} lugar.`,
    updatedText: (tier: string, place: string, time: string) => `Agora no cartão: ${tier}, ${place} lugar em ${time}.`,
    sameText: (tier: string, place: string) => `Esta corrida não muda o seu cartão (${tier}, ${place} lugar).`,
    open: "Ver meu cartão",
    openShort: "Ver cartão",
    card: "Seu cartão de Natal",
    cardLine: (tier: string, place: string, time: string) => `${tier[0].toUpperCase()}${tier.slice(1)} · ${place} lugar · ${time}`,
    teaser: "Termine a pista, em qualquer posição, e ganhe seu cartão de Natal.",
    pending: "Termine mais uma descida para montar seu cartão de Natal.",
  },
  en: {
    title: "No-Brakes Sleigh",
    tier: { gift: "big present", small: "little gift", sock: "socks again" } satisfies Record<CardTier, string>,
    unlocked: "Achievement unlocked",
    updated: "Card updated",
    readyText: (tier: string, place: string) => `Your Christmas card is ready: ${tier}, ${place} place.`,
    updatedText: (tier: string, place: string, time: string) => `Now on your card: ${tier}, ${place} place in ${time}.`,
    sameText: (tier: string, place: string) => `This race doesn't change your card (${tier}, ${place} place).`,
    open: "See my card",
    openShort: "See card",
    card: "Your Christmas card",
    cardLine: (tier: string, place: string, time: string) => `${tier[0].toUpperCase()}${tier.slice(1)} · ${place} place · ${time}`,
    teaser: "Finish the track, in any place, and get your Christmas card.",
    pending: "Finish one more run to put your Christmas card together.",
  },
});

export const HEADS: Record<CardTier, readonly [string, string]> = { gift: ["wow", "happy"], small: ["wow", "smug"], sock: ["sad", "happy"] };
