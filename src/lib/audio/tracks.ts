import { localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import type { Wave } from "./types";

export type TrackId = "theme" | "recess" | "street" | "sign-off" | "karaoke" | "live" | "downhill" | "lunch" | "inspector" | "street-finale" | "bedtime-finale" | "pajama" | "vacation-radio" | "vacation-party";

export type TrackUnlock =
  | { type: "default" }
  | { type: "achievement"; id: string }
  | { type: "secrets"; count: number };

export type TrackText = {
  title: string;
  mood: string;
  unlock: string;
};

export const TRACK_TEXT = localized<Record<TrackId, TrackText>>({
  "pt-BR": {
    theme: {
      title: "Tema do Canal 404",
      mood: "A vinheta oficial do canal. No ar desde 2004 (pelo menos na nossa cabeça).",
      unlock: "",
    },
    recess: {
      title: "Vinheta de Intervalo",
      mood: "A trilha oficial da espera pelo lanche no micro-ondas.",
      unlock: "Ligue o rádio da sala de transmissão.",
    },
    street: {
      title: "Rua Sem Saída (Tema)",
      mood: "A trilha sonora da maior bagunça do bairro.",
      unlock: "Faça seu primeiro lançamento em Rua Sem Saída.",
    },
    "sign-off": {
      title: "Fim de Transmissão",
      mood: "A música que anunciava o fim da transmissão. Mas ninguém desligava a TV.",
      unlock: "Encontre 5 segredos na sala de transmissão.",
    },
    karaoke: {
      title: "Balada do Chuvisco",
      mood: "A fita do karaokê do 404. Ninguém pediu bis.",
      unlock: "",
    },
    live: {
      title: "Ao Vivo no 404 (Gravação)",
      mood: "A banda da turma no grande show de calouros. Sim, aquilo é um balde.",
      unlock: "Termine o Pot-pourri do 404 em Ao Vivo no 404.",
    },
    downhill: {
      title: "Ladeira Abaixo (Chegada)",
      mood: "A vinheta da linha de chegada. Do pódio ao trombone triste.",
      unlock: "",
    },
    lunch: {
      title: "Guerra de Lanche (Cantina)",
      mood: "A trilha da guerra de comida. Acelera quando a turma aperta e termina no sinal (ou no coro de deboche).",
      unlock: "",
    },
    inspector: {
      title: "Operação: Recreio (Inspetor)",
      mood: "A marcha do Inspetor do Silêncio. Da sala da diretoria ao sinal do recreio.",
      unlock: "",
    },
    "street-finale": {
      title: "Rua Sem Saída (Bagunça Completa)",
      mood: "O tema da rua em tom de festa, enquanto o Seu Arlindo junta os gnomos.",
      unlock: "",
    },
    "bedtime-finale": {
      title: "Madrugada (Missão Cumprida)",
      mood: "Uma canção de ninar que vira manhã. Termina com o cuco, claro.",
      unlock: "",
    },
    pajama: {
      title: "Guerra do Pijama (Travesseirada)",
      mood: "A trilha da guerra de travesseiros. Esquenta junto com a briga e termina em festa (ou em bico).",
      unlock: "",
    },
    "vacation-radio": {
      title: "Férias Fora do Ar (Radinho do Quiosque)",
      mood: "A vinheta que o radinho do quiosque toca desde 2004. Sempre no ar, nunca no fim.",
      unlock: "",
    },
    "vacation-party": {
      title: "Férias Fora do Ar (Festa na Piscina)",
      mood: "A vinheta do radinho, enfim inteira, no volume máximo da festa da piscina.",
      unlock: "",
    },
  },
  en: {
    theme: {
      title: "Canal 404 Theme",
      mood: "The channel's official jingle. On the air since 2004 (at least in our heads).",
      unlock: "",
    },
    recess: {
      title: "Commercial Break Jingle",
      mood: "The official soundtrack for waiting on your snack in the microwave.",
      unlock: "Turn on the radio in the broadcast room.",
    },
    street: {
      title: "Dead End Street (Theme)",
      mood: "The soundtrack to the neighborhood's biggest mess.",
      unlock: "Make your first launch in Dead End Street.",
    },
    "sign-off": {
      title: "Sign-Off",
      mood: "The song that announced the end of the broadcast. Nobody ever turned off the TV.",
      unlock: "Find 5 secrets in the broadcast room.",
    },
    karaoke: {
      title: "The Static Ballad",
      mood: "404's karaoke tape. Nobody asked for an encore.",
      unlock: "",
    },
    live: {
      title: "Live on 404 (Recording)",
      mood: "The kids' band at the big talent show. Yes, that's a bucket.",
      unlock: "Finish the 404 Medley in Live on 404.",
    },
    downhill: {
      title: "Downhill Derby (Finish)",
      mood: "The finish-line sting. From the podium to the sad trombone.",
      unlock: "",
    },
    lunch: {
      title: "Food Fight (Cafeteria)",
      mood: "The food fight's soundtrack. It speeds up as the rival gang closes in and ends at the bell (or in a playground taunt).",
      unlock: "",
    },
    inspector: {
      title: "Operation: Recess (The Inspector)",
      mood: "The Silence Inspector's march. From the principal's office to the recess bell.",
      unlock: "",
    },
    "street-finale": {
      title: "Dead End Street (The Big Mess)",
      mood: "The street's theme turned into a party while Mr. Arlindo picks up his gnomes.",
      unlock: "",
    },
    "bedtime-finale": {
      title: "Past Bedtime (Mission Accomplished)",
      mood: "A lullaby that turns into morning. It ends with the cuckoo, of course.",
      unlock: "",
    },
    pajama: {
      title: "Pajama War (Pillow Fight)",
      mood: "The pillow war's soundtrack. It heats up with the fight and ends in a party (or a pout).",
      unlock: "",
    },
    "vacation-radio": {
      title: "Off-Air Vacation (Kiosk Radio)",
      mood: "The jingle the kiosk radio has been playing since 2004. Always on the air, never at the end.",
      unlock: "",
    },
    "vacation-party": {
      title: "Off-Air Vacation (Pool Party)",
      mood: "The radio jingle, finally in one piece, at full blast at the pool party.",
      unlock: "",
    },
  },
});

export function trackText(id: TrackId, locale: Locale) {
  return TRACK_TEXT[locale][id];
}

export type BellKind = "glock" | "celesta" | "chime";

export type BellLayer = { notes: string; gain: number; kind: BellKind };

export type Track = {
  id: TrackId;
  station: string;
  bpm: number;
  swing?: number;
  lead: { wave: Wave; notes: string; gain: number; octave?: number; vibrato?: number };
  bass: { wave: Wave; notes: string; gain: number };
  pad?: { wave: Wave; notes: string; gain: number };
  bells?: BellLayer[];
  drums: { kick: string; snare: string; hat: string; jingle?: string; gain: number };
  unlock: TrackUnlock;
};

const bars = (...parts: string[]) => parts.join(" ");

export const TRACKS: Track[] = [
  {
    id: "theme",
    station: "FM 404.0",
    bpm: 126,
    lead: {
      wave: "pulse",
      gain: 0.11,
      notes: bars(
        "E5 - G5 - C6 - B5 A5 G5 - - - E5 - . .",
        "A5 - . A5 G5 - E5 - C5 - D5 - E5 - . .",
        "F5 - A5 - C6 - A5 - G5 - F5 - E5 - D5 -",
        "D5 - G5 - B5 - D6 - - - B5 - G5 - . .",
        "E5 - G5 - C6 - B5 A5 G5 - - - E5 - G5 -",
        "A5 - C6 - E6 - D6 C6 B5 - A5 - G5 - . .",
        "F5 - E5 - D5 - F5 - A5 - G5 - F5 - E5 -",
        "D5 - - - G5 - - - C6 - - - - - . .",
      ),
    },
    bass: {
      wave: "triangle",
      gain: 0.22,
      notes: bars(
        "C3 . C4 . C3 . C4 . C3 . C4 . G2 . B2 .",
        "A2 . A3 . A2 . A3 . A2 . A3 . E3 . G3 .",
        "F2 . F3 . F2 . F3 . F2 . F3 . A2 . C3 .",
        "G2 . G3 . G2 . G3 . B2 . B3 . D3 . G2 .",
        "C3 . C4 . C3 . C4 . C3 . C4 . G2 . B2 .",
        "A2 . A3 . A2 . A3 . A2 . A3 . E3 . G3 .",
        "F2 . F3 . F2 . F3 . G2 . G3 . G2 . G3 .",
        "C3 . C4 . G2 . G3 . C3 . . . C3 . . .",
      ),
    },
    drums: {
      gain: 0.5,
      kick: "x.......x.x.....",
      snare: "....x.......x...",
      hat: "x.x.x.x.x.x.x.xx",
    },
    unlock: { type: "default" },
  },
  {
    id: "recess",
    station: "FM 88.4",
    bpm: 92,
    swing: 0.18,
    lead: {
      wave: "triangle",
      gain: 0.16,
      vibrato: 5,
      notes: bars(
        "A4 - C5 - E5 - - - D5 - C5 - A4 - - -",
        "G4 - B4 - D5 - - - C5 - B4 - G4 - - -",
        "F4 - A4 - C5 - - - E5 - D5 - C5 - A4 -",
        "G4 - - - B4 - - - C5 - - - - - - -",
      ),
    },
    bass: {
      wave: "sine",
      gain: 0.3,
      notes: bars(
        "F2 - - - . . F2 . C3 - - - . . A2 .",
        "E2 - - - . . E2 . B2 - - - . . G2 .",
        "D2 - - - . . D2 . A2 - - - . . F2 .",
        "C2 - - - . . C2 . G2 - - - E2 - - -",
      ),
    },
    pad: {
      wave: "sine",
      gain: 0.05,
      notes: bars(
        "A3 - - - - - - - C4 - - - - - - -",
        "G3 - - - - - - - B3 - - - - - - -",
        "F3 - - - - - - - A3 - - - - - - -",
        "E3 - - - - - - - G3 - - - - - - -",
      ),
    },
    drums: {
      gain: 0.38,
      kick: "x.....x...x.....",
      snare: "....x.......x...",
      hat: "..x...x...x...x.",
    },
    unlock: { type: "achievement", id: "radio-on" },
  },
  {
    id: "street",
    station: "FM 101.3",
    bpm: 148,
    lead: {
      wave: "square",
      gain: 0.075,
      notes: bars(
        "A4 . A4 C5 . A4 E5 . D5 . C5 . B4 . G4 .",
        "A4 . A4 C5 . A4 E5 . G5 - - - E5 . . .",
        "F5 . F5 E5 . D5 C5 . D5 . E5 . C5 . A4 .",
        "B4 . B4 C5 . D5 E5 - - - D5 . B4 . G4 .",
        "A4 . A4 C5 . A4 E5 . D5 . C5 . B4 . G4 .",
        "A4 . C5 . E5 . A5 - - - G5 . E5 . . .",
        "F5 . E5 . D5 . C5 . D5 . C5 . B4 . G4 .",
        "A4 - - - . . E4 . A4 . . . A4 . . .",
      ),
    },
    bass: {
      wave: "sawtooth",
      gain: 0.07,
      notes: bars(
        "A2 A2 A3 A2 A2 A2 A3 A2 A2 A2 A3 A2 G2 G2 G3 G2",
        "A2 A2 A3 A2 A2 A2 A3 A2 C3 C3 C4 C3 C3 C3 C4 C3",
        "F2 F2 F3 F2 F2 F2 F3 F2 G2 G2 G3 G2 G2 G2 G3 G2",
        "E2 E2 E3 E2 E2 E2 E3 E2 E2 E2 E3 E2 G2 G2 G3 G2",
        "A2 A2 A3 A2 A2 A2 A3 A2 A2 A2 A3 A2 G2 G2 G3 G2",
        "A2 A2 A3 A2 A2 A2 A3 A2 C3 C3 C4 C3 C3 C3 C4 C3",
        "F2 F2 F3 F2 F2 F2 F3 F2 G2 G2 G3 G2 G2 G2 G3 G2",
        "A2 A2 A3 A2 E2 E2 E3 E2 A2 . . . A2 . . .",
      ),
    },
    drums: {
      gain: 0.55,
      kick: "x...x...x...x.x.",
      snare: "....x.......x...",
      hat: "xxxxxxxxxxxxxxxx",
    },
    unlock: { type: "achievement", id: "first-launch" },
  },
  {
    id: "sign-off",
    station: "AM 404",
    bpm: 76,
    lead: {
      wave: "sine",
      gain: 0.17,
      vibrato: 6,
      notes: bars(
        "E5 - - - D5 - C5 - G4 - - - - - - -",
        "B4 - - - C5 - D5 - E5 - - - - - - -",
        "F5 - - - E5 - D5 - C5 - - - A4 - - -",
        "A4 - - - G#4 - - - - - - - . . . .",
      ),
    },
    bass: {
      wave: "triangle",
      gain: 0.24,
      notes: bars(
        "C3 - - - - - - - G2 - - - - - - -",
        "E2 - - - - - - - B2 - - - - - - -",
        "F2 - - - - - - - A2 - - - - - - -",
        "F2 - - - - - - - E2 - - - - - - -",
      ),
    },
    pad: {
      wave: "triangle",
      gain: 0.045,
      notes: bars(
        "G4 - - - - - - - E4 - - - - - - -",
        "G4 - - - - - - - G4 - - - - - - -",
        "A4 - - - - - - - C5 - - - - - - -",
        "G#4 - - - - - - - B4 - - - - - - -",
      ),
    },
    drums: {
      gain: 0.2,
      kick: "x...............",
      snare: "........x.......",
      hat: "....x.......x...",
    },
    unlock: { type: "secrets", count: 5 },
  },
  {
    id: "live",
    station: "FM 404.4",
    bpm: 132,
    lead: {
      wave: "square",
      gain: 0.08,
      notes: bars(
        "E5 - G5 - C6 - B5 A5 G5 - - - E5 - . .",
        "A5 - . A5 G5 - E5 - C5 - D5 - E5 - . .",
        "F5 - A5 - C6 - A5 - G5 - F5 - E5 - D5 -",
        "D5 - G5 - B5 - D6 - - - B5 - G5 - . .",
        "E5 - G5 - C6 - B5 A5 G5 - - - E5 - G5 -",
        "A5 - C6 - E6 - D6 C6 B5 - A5 - G5 - . .",
        "F5 - E5 - D5 - F5 - A5 - G5 - F5 - E5 -",
        "D5 - - - G5 - - - C6 - - - - - . .",
      ),
    },
    bass: {
      wave: "triangle",
      gain: 0.22,
      notes: bars(
        "C3 . C3 C4 . C3 C3 . C3 . C4 . G2 . B2 .",
        "A2 . A2 A3 . A2 A2 . A2 . A3 . E3 . G3 .",
        "F2 . F2 F3 . F2 F2 . F2 . F3 . A2 . C3 .",
        "G2 . G2 G3 . G2 G2 . B2 . B3 . D3 . G2 .",
        "C3 . C3 C4 . C3 C3 . C3 . C4 . G2 . B2 .",
        "A2 . A2 A3 . A2 A2 . A2 . A3 . E3 . G3 .",
        "F2 . F2 F3 . F2 F2 . G2 . G3 . G2 . G3 .",
        "C3 . C4 . G2 . G3 . C3 . . . C3 . . .",
      ),
    },
    drums: {
      gain: 0.5,
      kick: "x..x..x.x..x..x.",
      snare: "....x.......x...",
      hat: "x.x.x.x.x.x.x.x.",
    },
    unlock: { type: "achievement", id: "talent-finale" },
  },
];

export const KARAOKE_SONG: Track = {
  id: "karaoke",
  station: "AV",
  bpm: 75,
  lead: {
    wave: "pulse",
    gain: 0.11,
    vibrato: 5,
    notes: bars(
      "C5 E5 G5 C6 G4 . . . G4 . . . G4 . . .",
      "G4 - C5 - E5 - - D5 C5 - E5 - G5 - E5 -",
      "A4 - B4 - C5 - - D5 E5 - C5 - E5 - A4 -",
      "C5 - F5 - - - E5 - F5 - G5 A5 C6 - A5 -",
      "B4 - D5 - D5 - G5 - F5 - E5 - G5 - D5 -",
      "E5 - G5 - C6 - - - - - - - C#6 - - -",
    ),
  },
  bass: {
    wave: "triangle",
    gain: 0.2,
    notes: bars(
      "C3 - - - G2 - - - A2 - - - B2 - - -",
      "C3 - - - G3 - - - C3 - - - G3 - E3 -",
      "A2 - - - E3 - - - A2 - - - E3 - C3 -",
      "F2 - - - C3 - - - F2 - - - C3 - A2 -",
      "G2 - - - D3 - - - G2 - - - B2 - D3 -",
      "C3 - - - G2 - - - C2 - - - - - - -",
    ),
  },
  pad: {
    wave: "sine",
    gain: 0.05,
    notes: bars(
      "E4 - - - D4 - - - C4 - - - D4 - - -",
      "G4 - - - - - - - E4 - - - - - - -",
      "E4 - - - - - - - C4 - - - - - - -",
      "A4 - - - - - - - F4 - - - - - - -",
      "B4 - - - - - - - F4 - - - - - - -",
      "G4 - - - - - - - - - - - - - - -",
    ),
  },
  drums: {
    gain: 0.32,
    kick: "x.......x.x.....",
    snare: "....x.......x...",
    hat: "x.x.x.x.x.x.x.x.",
  },
  unlock: { type: "default" },
};

const NOTE_INDEX: Record<string, number> = {
  C: 0,
  "C#": 1,
  D: 2,
  "D#": 3,
  E: 4,
  F: 5,
  "F#": 6,
  G: 7,
  "G#": 8,
  A: 9,
  "A#": 10,
  B: 11,
};

export type ParsedNote = { midi: number; steps: number } | null;

export function parseNotes(source: string): ParsedNote[] {
  const tokens = source.split(/\s+/).filter(Boolean);
  const result: ParsedNote[] = tokens.map(() => null);
  let lastIndex = -1;
  tokens.forEach((token, index) => {
    if (token === "-") {
      if (lastIndex >= 0) {
        const prev = result[lastIndex];
        if (prev) prev.steps += 1;
      }
      return;
    }
    if (token === ".") {
      lastIndex = -1;
      return;
    }
    const match = /^([A-G]#?)(-?\d)$/.exec(token);
    if (!match) {
      lastIndex = -1;
      return;
    }
    const midi = (Number(match[2]) + 1) * 12 + NOTE_INDEX[match[1]];
    result[index] = { midi, steps: 1 };
    lastIndex = index;
  });
  return result;
}

export function midiToFreq(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function trackById(id: string) {
  return TRACKS.find((t) => t.id === id) ?? TRACKS[0];
}
