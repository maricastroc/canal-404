import { localized, type Localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import type { ProgressState } from "@/lib/progress/store";
import { P } from "@/lib/palette";

export type TapeId = "tape-cartoon" | "tape-street" | "tape-resort" | "tape-karaoke" | "tape" | "tape-static";

export type Tape = {
  id: TapeId;
  label: string;
  note: string;
  name: string;
  sticker: string;
  insertLine: string;
  ejectLine: string;
  torn?: string;
  loose?: boolean;
};

type TapeText = Omit<Tape, "id" | "sticker" | "loose">;

const STICKERS: { id: TapeId; sticker: string; loose?: boolean }[] = [
  { id: "tape-cartoon", sticker: P.cream },
  { id: "tape-street", sticker: P.sky },
  { id: "tape-resort", sticker: P.lime },
  { id: "tape-karaoke", sticker: P.bubblegum },
  { id: "tape", sticker: P.tomato },
  { id: "tape-static", sticker: P.plum300, loose: true },
];

const EJECT = localized({
  "pt-BR": "De volta pra estante. Rebobinar fica pra depois.",
  en: "Back on the shelf. Rewinding can wait.",
});

const TEXT = localized<Record<TapeId, TapeText>>({
  "pt-BR": {
    "tape-cartoon": {
      label: "Desenhos 03",
      note: "gravado do canal",
      name: "Fita: Desenhos 03",
      insertLine: "Ah, Desenhos 03! É aquele episódio em que eu fiquei todo cheio de chiado.",
      ejectLine: EJECT["pt-BR"],
    },
    "tape-street": {
      label: "Rua S/ Saída",
      note: "comercial!!",
      name: "Fita: comercial da Rua Sem Saída",
      insertLine: "Olha esse comercial antigo! Naquela época, tudo tinha que ser novo e radical.",
      ejectLine: EJECT["pt-BR"],
    },
    "tape-resort": {
      label: "Férias 2004",
      note: "não apagar!",
      name: "Fita: Férias 2004",
      insertLine: "Férias 2004... Quem gravou isso? Não lembro dessa viagem.",
      ejectLine: "Eu podia jurar que tinha alguma coisa estranha nessa gravação.",
    },
    "tape-karaoke": {
      label: "Karaokê",
      note: "gravado pela Mila",
      name: "Fita: Karaokê do 404",
      insertLine: "Ah, não! A fita do karaokê que a Mila gravou. Tá bom, eu canto. Só um pedacinho.",
      ejectLine: "Obrigado, obrigado! Autógrafos amanhã.",
    },
    tape: {
      label: "Não assista",
      note: "",
      name: "Fita: Não assista",
      insertLine: "Peraí! Essa não!",
      ejectLine: "Pronto. Vamos fingir que ninguém viu nada.",
      torn: "Não assis",
    },
    "tape-static": {
      label: "Sessão Chiado",
      note: "gravei 3h!",
      name: "Fita do Bruno: Sessão Chiado",
      insertLine: "A fita do Bruno! Ele gravou isso de madrugada pra provar que ganhou a aposta do Déco.",
      ejectLine: "Vou deixar em cima do videocassete, onde o Bruno deixou.",
    },
  },
  en: {
    "tape-cartoon": {
      label: "Cartoons 03",
      note: "taped off TV",
      name: "Tape: Cartoons 03",
      insertLine: "Oh, Cartoons 03! That's the episode where I came down with static.",
      ejectLine: EJECT.en,
    },
    "tape-street": {
      label: "Dead End St.",
      note: "commercial!!",
      name: "Tape: Dead End Street commercial",
      insertLine: "Look at this old commercial! Back then, everything had to be new and radical.",
      ejectLine: EJECT.en,
    },
    "tape-resort": {
      label: "Vacation '04",
      note: "don't erase!",
      name: "Tape: Vacation 2004",
      insertLine: "Vacation 2004... Who filmed this? I don't remember this trip.",
      ejectLine: "I could swear something was off about that video.",
    },
    "tape-karaoke": {
      label: "Karaoke",
      note: "taped by Mila",
      name: "Tape: 404's Karaoke",
      insertLine: "Oh no! The karaoke tape Mila recorded. Fine, I'll sing. Just a little bit.",
      ejectLine: "Thank you, thank you! Autographs tomorrow.",
    },
    tape: {
      label: "Do not watch",
      note: "",
      name: "Tape: Do not watch",
      insertLine: "Wait! Not that one!",
      ejectLine: "There. Let's pretend nobody saw anything.",
      torn: "Do not wat",
    },
    "tape-static": {
      label: "Static Show",
      note: "taped it 3am!",
      name: "Bruno's tape: the Static Show",
      insertLine: "Bruno's tape! He recorded this in the middle of the night to prove he won his bet with Déco.",
      ejectLine: "I'll leave it on top of the VCR, right where Bruno left it.",
    },
  },
});

function build(locale: Locale): Tape[] {
  return STICKERS.map((entry) => ({ ...entry, ...TEXT[locale][entry.id] }));
}

export const TAPES: Localized<Tape[]> = { "pt-BR": build("pt-BR"), en: build("en") };

const BY_ID: Localized<Map<string, Tape>> = {
  "pt-BR": new Map(TAPES["pt-BR"].map((tape) => [tape.id, tape])),
  en: new Map(TAPES.en.map((tape) => [tape.id, tape])),
};

export function isTape(id: string): id is TapeId {
  return BY_ID["pt-BR"].has(id);
}

export function tapeById(id: TapeId, locale: Locale) {
  return BY_ID[locale].get(id)!;
}

export function tapeUnlocked(id: TapeId, progress: ProgressState) {
  if (id !== "tape-static") return true;
  return (progress.games["past-bedtime"]?.levels?.return?.stars ?? 0) > 0;
}
