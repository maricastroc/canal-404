import type { MascotExpression } from "@/components/mascot/Mascot404";
import { localized } from "@/i18n/copy";
import { ordinal } from "@/i18n/format";
import type { Locale } from "@/i18n/locales";
import type { MissionState } from "@/lib/missions/types";

export type MissionMoment = { title: string; game: string; state: MissionState; minutesLeft: number; position: number | null };

export type MissionLine = { text: string; expression: MascotExpression };

export const LAST_HOUR_MINUTES = 60;

const LINES = localized({
  "pt-BR": {
    doneSoon: "Missão de hoje cumprida! Daqui a pouco tem desafio novo.",
    donePlace: (position: number) => `Você cumpriu a missão de hoje e tá em ${position}º lugar no placar do dia!`,
    done: "Missão de hoje cumprida! Amanhã tem mais.",
    hurry: (title: string, minutes: number) =>
      `Ainda dá tempo! ${minutes <= 1 ? "Falta 1 minuto" : `Faltam ${minutes} minutos`} pra missão “${title}” acabar.`,
    started: (title: string) => `A missão “${title}” ainda tá valendo. Quer tentar de novo?`,
    fresh: (title: string, game: string, onTv: boolean) =>
      `A Missão 404 de hoje é “${title}”, em ${game}. ${onTv ? "Tá passando na TV agora!" : "Clica na placa NO AR pra ver o desafio."}`,
    signDone: "Você já cumpriu essa missão! Ainda dá pra melhorar sua posição no placar.",
    sign: (title: string) => `A missão de hoje é “${title}”. Clica na tela da TV pra jogar!`,
    channelDone: (number: string) => `Canal ${number}: Missão 404. Essa você já cumpriu!`,
    channel: (number: string, title: string) => `Canal ${number}: Missão 404! O desafio de hoje é “${title}”.`,
    newDay: (title: string) => `Dia novo, missão nova! O desafio de hoje é “${title}”.`,
  },
  en: {
    doneSoon: "Today's mission is done! A new challenge is coming soon.",
    donePlace: (position: number) => `You completed today's mission and you're ${ordinal(position, "en")} on today's board!`,
    done: "Today's mission is done! There's more tomorrow.",
    hurry: (title: string, minutes: number) => `There's still time! “${title}” ends in ${minutes <= 1 ? "1 minute" : `${minutes} minutes`}.`,
    started: (title: string) => `The mission “${title}” is still on. Want to try again?`,
    fresh: (title: string, game: string, onTv: boolean) =>
      `Today's Mission 404 is “${title}”, in ${game}. ${onTv ? "It's on the TV right now!" : "Click the ON AIR sign to see the challenge."}`,
    signDone: "You already completed this one! You can still climb today's board.",
    sign: (title: string) => `Today's mission is “${title}”. Click the TV screen to play!`,
    channelDone: (number: string) => `Channel ${number}: Mission 404. You already completed this one!`,
    channel: (number: string, title: string) => `Channel ${number}: Mission 404! Today's challenge is “${title}”.`,
    newDay: (title: string) => `New day, new mission! Today's challenge is “${title}”.`,
  },
});

export function missionGreeting(m: MissionMoment, locale: Locale, onTv: boolean): MissionLine {
  const lines = LINES[locale];
  if (m.state === "completed") {
    if (m.minutesLeft <= LAST_HOUR_MINUTES) return { text: lines.doneSoon, expression: "happy" };
    return m.position ? { text: lines.donePlace(m.position), expression: "excited" } : { text: lines.done, expression: "happy" };
  }
  if (m.minutesLeft <= LAST_HOUR_MINUTES) return { text: lines.hurry(m.title, m.minutesLeft), expression: "surprised" };
  if (m.state === "started") return { text: lines.started(m.title), expression: "wink" };
  return { text: lines.fresh(m.title, m.game, onTv), expression: "excited" };
}

export function missionSignLine(m: MissionMoment, locale: Locale): MissionLine {
  const lines = LINES[locale];
  if (m.state === "completed") return { text: lines.signDone, expression: "wink" };
  return { text: lines.sign(m.title), expression: "excited" };
}

export function missionChannelLine(m: MissionMoment, number: string, locale: Locale) {
  const lines = LINES[locale];
  return m.state === "completed" ? lines.channelDone(number) : lines.channel(number, m.title);
}

export function newMissionLine(m: MissionMoment, locale: Locale): MissionLine {
  return { text: LINES[locale].newDay(m.title), expression: "excited" };
}
