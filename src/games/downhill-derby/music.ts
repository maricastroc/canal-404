import type { Track } from "@/lib/audio/tracks";
import type { CourseId } from "./sim/course";
import { StingPlayer, stingTrack, type StingNotes } from "../kit/sting";

const STATION = "FM 98.2";
const LOOP_LEVEL = 0.6;

const sting = (bpm: number, lead: string[], bass: string[], pad?: string[], vibrato?: number) =>
  stingTrack("downhill", STATION, { bpm, lead, bass, pad, vibrato } satisfies StingNotes);

const loop = (bpm: number, lead: string[], bass: string[], drums: { kick: string; snare: string; hat: string }): Track => ({
  id: "downhill",
  station: STATION,
  bpm,
  lead: { wave: "pulse", gain: 0.065, notes: lead.join(" ") },
  bass: { wave: "triangle", gain: 0.17, notes: bass.join(" ") },
  drums: { gain: 0.28, ...drums },
  unlock: { type: "default" },
});

const FORRO = {
  lead: [
  "D5 . . F#5 . . A5 . C6 - - B5 . A5 . .",
  "G5 . . A5 . . B5 . A5 - - G5 . F#5 . .",
  "E5 . . F#5 . . G5 . A5 . C6 . B5 - A5 .",
  "A5 - - - F#5 . D5 . E5 . F#5 . . . . .",
  "D5 . . F#5 . . A5 . D6 - - C6 . A5 . .",
  "C6 . . B5 . . A5 . G5 - - A5 . B5 . .",
  "A5 . G5 . F#5 . E5 . G5 . F#5 . E5 . C5 .",
  "D5 - - - - - . . A4 . B4 . C5 . C#5 .",
  "B5 . . D6 . . B5 . G5 - - A5 . B5 . .",
  "C6 . . B5 . . A5 . G5 - - F#5 . G5 . .",
  "F#5 . . A5 . . D6 . C6 - - A5 . F#5 . .",
  "G#5 . A5 . B5 . C6 . A5 - - - . . . .",
  "G5 . . E5 . . B4 . E5 - - F#5 . G5 . .",
  "A5 . . C#6 . . E6 . C#6 - - B5 . A5 . .",
  "C6 . B5 . A5 . G5 . E5 . G5 . C#6 . E6 .",
  "D6 - - - - - . . A4 . B4 . C5 . C#5 .",
  ],
  bass: [
  "D2 . . A2 . . D3 . D2 . . A2 . . D3 .",
  "G2 . . D3 . . G3 . G2 . . D3 . . G3 .",
  "E2 . . B2 . . E3 . A2 . . E3 . . A3 .",
  "A2 . . E3 . . A3 . A2 . . E3 . . C#3 .",
  "D2 . . A2 . . D3 . D2 . . A2 . . D3 .",
  "C3 . . G2 . . C3 . G2 . . D3 . . G3 .",
  "A2 . . E3 . . A3 . C3 . . G3 . . C3 .",
  "D2 . . A2 . . D3 . D2 . . . A2 . . .",
  "G2 . . D3 . . G3 . G2 . . D3 . . G3 .",
  "G2 . . D3 . . G3 . G2 . . D3 . . B2 .",
  "D2 . . A2 . . D3 . D2 . . A2 . . D3 .",
  "D2 . . A2 . . C3 . D2 . . A2 . . C3 .",
  "E2 . . B2 . . E3 . E2 . . B2 . . E3 .",
  "A2 . . E3 . . A3 . A2 . . E3 . . A3 .",
  "C3 . . G2 . . C3 . A2 . . E3 . . A3 .",
  "D2 . . A2 . . D3 . D2 . . . A2 . . .",
  ],
  pad: [
  "F#4 - - - - - - - - - - - - - - -",
  "B4 - - - - - - - - - - - - - - -",
  "G4 - - - - - - - C#5 - - - - - - -",
  "C#5 - - - - - - - - - - - - - - -",
  "F#4 - - - - - - - - - - - - - - -",
  "E4 - - - - - - - B4 - - - - - - -",
  "C#5 - - - - - - - E4 - - - - - - -",
  "F#4 - - - - - - - - - - - - - - -",
  "B4 - - - - - - - - - - - - - - -",
  "B4 - - - - - - - - - - - - - - -",
  "F#4 - - - - - - - - - - - - - - -",
  "C5 - - - - - - - - - - - - - - -",
  "G4 - - - - - - - - - - - - - - -",
  "C#5 - - - - - - - - - - - - - - -",
  "E4 - - - - - - - C#5 - - - - - - -",
  "F#4 - - - - - - - - - - - - - - -",
  ],
};

const forro = (): Track => ({
  ...loop(146, FORRO.lead, FORRO.bass, { kick: "x..xx...x..xx...", snare: "..x...x...x...x.", hat: "x.xxx.xxx.xxx.xx" }),
  lead: { wave: "square", gain: 0.05, notes: FORRO.lead.join(" "), vibrato: 4 },
  pad: { wave: "triangle", gain: 0.045, notes: FORRO.pad.join(" ") },
});

const CAROL = {
  lead: [
    "G5 . B5 . D6 - - B5 . . D6 . G6 - - .",
    "F#6 . E6 . D6 . B5 . E6 - - . . . . .",
    "E5 . G5 . C6 - - G5 . . C6 . E6 - - .",
    "D6 . C6 . B5 . A5 . F#5 - - . . . . .",
    "G5 . B5 . D6 - - B5 . . D6 . G6 - - .",
    "F#6 . D#6 . B5 . A5 . D#6 - - . . . . .",
    "E6 . B5 . G5 . E6 . C#6 . E6 . G6 . E6 .",
    "F#6 - - . D6 . A5 . C6 . A5 . F#5 . D5 .",
    "E5 - - - G5 - E5 - C6 - - - G5 . A5 .",
    "B5 - - - D6 - B5 - G5 - - - D5 . E5 .",
    "C6 - - - E6 - C6 - A5 - - - E5 . G5 .",
    "A5 - - - F#5 - A5 - D6 - - - - - . .",
    "G5 - - - B5 - G5 - E6 - - - B5 . C6 .",
    "E6 - - - D6 - C6 - G5 - - - C6 . D6 .",
    "C#6 - - - E6 - G6 - A6 - - - G6 . E6 .",
    "F#6 - - - D6 - - - C6 - - . A5 . F#5 .",
    "G5 . B5 . D6 - - B5 . . D6 . G6 - - .",
    "F#6 . E6 . D6 . B5 . E6 - - . . . . .",
    "E5 . G5 . C6 - - G5 . . C6 . E6 - - .",
    "D6 . C6 . B5 . A5 . F#5 - - . . . . .",
    "G5 . B5 . D6 - - B5 . . D6 . G6 - - .",
    "G#6 . E6 . B5 . D6 . E6 - - . . . . .",
    "C6 . E6 . A6 . E6 . F#6 . D6 . A5 . C6 .",
    "B5 - - . D6 . G6 - - - - - . . . .",
    "E5 . . . . . G5 . . . C6 . . . . .",
    "D#5 . . . . . G5 . . . C6 . . . . .",
    "D5 . . . . . G5 . . . B5 . . . . .",
    "D5 . . . . . G#5 . . . B5 . . . . .",
    "A5 . C#6 . E6 . G6 . A6 - - . G6 . E6 .",
    "F#6 . D6 . A5 . F#6 . C6 - - . A5 . F#5 .",
    "G5 . B5 . D6 . G6 . G#5 . B5 . D6 . E6 .",
    "A5 . C#6 . E6 . G6 . F#6 . D6 . A5 . D5 .",
  ],
  glock: [
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . G6 B6 E7 .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . A6 D7 F#7 .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . F#6 B6 D#7 .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    "C6 . E6 . G6 . C7 . E7 . C7 . G6 . E6 .",
    "B5 . D6 . G6 . B6 . D7 . B6 . G6 . D6 .",
    "A5 . C6 . E6 . A6 . C7 . A6 . E6 . C6 .",
    "A5 . D6 . F#6 . A6 . D7 . A6 . F#6 . D6 .",
    "B5 . E6 . G6 . B6 . E7 . B6 . G6 . E6 .",
    "C6 . E6 . G6 . C7 . E7 . C7 . G6 . E6 .",
    "C#6 . E6 . G6 . A6 . C#7 . A6 . G6 . E6 .",
    "D6 . F#6 . A6 . C7 . D7 . C7 . A6 . F#6 .",
    "G6 . B6 . D7 . . B6 . . D7 . G7 . . .",
    ". . . . . . . . . . . . G6 B6 E7 .",
    "E6 . G6 . C7 . . G6 . . C7 . E7 . . .",
    ". . . . . . . . . . . . A6 D7 F#7 .",
    "G6 . B6 . D7 . . B6 . . D7 . G7 . . .",
    ". . . . . . . . . . . . G#6 B6 E7 .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . D7 B6 G6 D6",
    "G6 . E6 . G6 . C7 . . . G6 . A6 . G6 .",
    "G6 . D#6 . G6 . C7 . . . G6 . A#6 . G6 .",
    "D7 . B6 . G6 . D6 . . . G6 . B6 . D7 .",
    "E7 . . . D7 . B6 . G#6 . . . B6 . D7 .",
    "A6 . . . C#7 . . . E7 . . . A6 . . .",
    "F#6 . . . A6 . . . C7 . . . A6 . . .",
    "G6 . . . B6 . . . G#6 . . . B6 . . .",
    "A6 . . . E7 . . . F#6 . . . D7 . . .",
  ],
  celesta: [
    ". . . . . . . . . . . . D6 G6 B6 D7",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . E6 G6 C7 E7",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . D6 G6 B6 D7",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . F#6 A6 D7 F#7",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . D6 G6 B6 D7",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . E6 G6 C7 E7",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . D6 G6 B6 D7",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . E7 G#7",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
  ],
  chime: [
    "G4 . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    "C5 . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    "G4 . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    "C5 . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . . . .",
  ],
  bass: [
    "G2 . G3 . D3 . G3 . G2 . G3 . D3 . G3 .",
    "E2 . E3 . B2 . E3 . E2 . E3 . B2 . E3 .",
    "C3 . C4 . G3 . C4 . C3 . C4 . G3 . C4 .",
    "D3 . D4 . A3 . D4 . D3 . D4 . A3 . D4 .",
    "G2 . G3 . D3 . G3 . G2 . G3 . D3 . G3 .",
    "B2 . B3 . F#3 . B3 . B2 . B3 . F#3 . B3 .",
    "E2 . E3 . B2 . E3 . A2 . A3 . E3 . A3 .",
    "D3 . D4 . A3 . D4 . D3 . D4 . A3 . D4 .",
    "C3 . C4 . G3 . C4 . C3 . C4 . G3 . C4 .",
    "G2 . G3 . D3 . G3 . G2 . G3 . D3 . G3 .",
    "A2 . A3 . E3 . A3 . A2 . A3 . E3 . A3 .",
    "D3 . D4 . A3 . D4 . D3 . D4 . A3 . D4 .",
    "E2 . E3 . B2 . E3 . E2 . E3 . B2 . E3 .",
    "C3 . C4 . G3 . C4 . C3 . C4 . G3 . C4 .",
    "A2 . A3 . E3 . A3 . A2 . A3 . E3 . A3 .",
    "D3 . D4 . A3 . D4 . D3 . D4 . A3 . D4 .",
    "G2 . G3 . D3 . G3 . G2 . G3 . D3 . G3 .",
    "E2 . E3 . B2 . E3 . E2 . E3 . B2 . E3 .",
    "C3 . C4 . G3 . C4 . C3 . C4 . G3 . C4 .",
    "D3 . D4 . A3 . D4 . D3 . D4 . A3 . D4 .",
    "G2 . G3 . D3 . G3 . G2 . G3 . D3 . G3 .",
    "E2 . E3 . B2 . E3 . E2 . E3 . B2 . E3 .",
    "A2 . A3 . E3 . A3 . D3 . D4 . A3 . D4 .",
    "G2 . G3 . D3 . G3 . G2 . G3 . D3 . G3 .",
    "C3 . . . . . C3 . . . C4 . . . . .",
    "C3 . . . . . C3 . . . C4 . . . . .",
    "B2 . . . . . B2 . . . G3 . . . . .",
    "E2 . . . . . E2 . . . E3 . . . . .",
    "A2 . A3 . E3 . A3 . A2 . A3 . E3 . A3 .",
    "D3 . D4 . A3 . D4 . D3 . D4 . A3 . D4 .",
    "G2 . G3 . D3 . G3 . E2 . E3 . B2 . E3 .",
    "A2 . A3 . E3 . A3 . D3 . D4 . A3 . D4 .",
  ],
  pad: [
    "D5 - - - - - - - - - - - - - - -",
    "B4 - - - - - - - - - - - - - - -",
    "G4 - - - - - - - - - - - - - - -",
    "A4 - - - - - - - - - - - - - - -",
    "D5 - - - - - - - - - - - - - - -",
    "D#5 - - - - - - - F#4 - - - - - - -",
    "B4 - - - - - - - E5 - - - - - - -",
    "A4 - - - - - - - - - - - - - - -",
    "G4 - - - - - - - - - - - - - - -",
    "D5 - - - - - - - - - - - - - - -",
    "E5 - - - - - - - - - - - - - - -",
    "F#4 - - - - - - - - - - - - - - -",
    "B4 - - - - - - - - - - - - - - -",
    "E5 - - - - - - - - - - - - - - -",
    "E5 - - - - - - - - - - - - - - -",
    "A4 - - - - - - - - - - - - - - -",
    "D5 - - - - - - - - - - - - - - -",
    "B4 - - - - - - - - - - - - - - -",
    "G4 - - - - - - - - - - - - - - -",
    "A4 - - - - - - - - - - - - - - -",
    "D5 - - - - - - - - - - - - - - -",
    "B4 - - - - - - - - - - - - - - -",
    "E5 - - - - - - - A4 - - - - - - -",
    "D5 - - - - - - - - - - - - - - -",
    "G4 - - - - - - - - - - - - - - -",
    "G4 - - - - - - - - - - - - - - -",
    "D5 - - - - - - - - - - - - - - -",
    "B4 - - - - - - - - - - - - - - -",
    "E5 - - - - - - - - - - - - - - -",
    "A4 - - - - - - - - - - - - - - -",
    "D5 - - - - - - - B4 - - - - - - -",
    "E5 - - - - - - - A4 - - - - - - -",
  ],
};

const carolBars = (verse: string, chorus: string, reprise: string, hush: string, build: string, fills: Record<number, string>) =>
  [...Array(8).fill(verse), ...Array(8).fill(chorus), ...Array(8).fill(reprise), ...Array(4).fill(hush), ...Array(4).fill(build)].map((bar: string, i) => fills[i] ?? bar).join("");

const CAROL_DRUMS = {
  kick: carolBars("x...x...x...x.x.", "x...x...x...x...", "x...x...x...x.x.", "x.....x...x.....", "x...x...x...x...", { 31: "x...x...x.x.x.x." }),
  snare: carolBars("....x.......x...", "....x.......x...", "....x.......x...", "........x.......", "....x.......x...", { 7: "....x.......x.xx", 15: "....x.......x.xx", 23: "....x.......x.xx", 31: "....x...x.x.xxxx" }),
  hat: carolBars("..x...x...x...x.", "..x...x...x...x.", "..x...x...x...x.", "................", "..x...x...x...x.", {}),
  jingle: carolBars("x.o.x.o.x.o.x.o.", "x.oox.o.x.oox.o.", "x.o.x.o.x.o.x.o.", "x.......x.......", "x.o.x.oox.o.x.oo", { 31: "x.x.x.x.xoxoxoxo" }),
};

const carol = (): Track => ({
  ...loop(158, CAROL.lead, CAROL.bass, CAROL_DRUMS),
  lead: { wave: "pulse", gain: 0.058, notes: CAROL.lead.join(" "), vibrato: 5 },
  pad: { wave: "triangle", gain: 0.035, notes: CAROL.pad.join(" ") },
  bells: [
    { kind: "glock", gain: 0.05, notes: CAROL.glock.join(" ") },
    { kind: "celesta", gain: 0.05, notes: CAROL.celesta.join(" ") },
    { kind: "chime", gain: 0.08, notes: CAROL.chime.join(" ") },
  ],
  drums: { gain: 0.28, ...CAROL_DRUMS },
});

const RACE: Record<CourseId, Track> = {
  arraia: forro(),
  christmas: carol(),
  arlindo: loop(
    138,
    [
      "G5 . B5 . D6 . B5 . G5 . A5 . B5 - - .",
      "E5 . G5 . B5 . G5 . E5 . F#5 . G5 - - .",
      "C5 . E5 . G5 . E5 . C6 - B5 . A5 - - .",
      "D5 . F#5 . A5 . F#5 . D6 - - . . . . .",
      "B5 . A5 . G5 . A5 . B5 . D6 . B5 - - .",
      "G5 . F#5 . E5 . F#5 . G5 . B5 . G5 - - .",
      "A5 . C6 . E6 . C6 . D6 . C6 . A5 . F#5 .",
      "G5 - - - - - . . D5 . E5 . F#5 . . .",
    ],
    [
      "G2 . . . D3 . . . G2 . . . D3 . . .",
      "E2 . . . B2 . . . E2 . . . B2 . . .",
      "C3 . . . G2 . . . C3 . . . G2 . . .",
      "D3 . . . A2 . . . D3 . . . F#2 . . .",
      "G2 . . . D3 . . . G2 . . . D3 . . .",
      "E2 . . . B2 . . . E2 . . . B2 . . .",
      "A2 . . . E3 . . . D3 . . . A2 . . .",
      "G2 . . . D3 . . . G2 . . . D2 . . .",
    ],
    { kick: "x.......x.......", snare: "....x.......x...", hat: "..x...x...x...x." },
  ),
  feira: loop(
    150,
    [
      "A5 . . F#5 . . D5 . E5 . F#5 . A5 - - .",
      "B5 . . A5 . . F#5 . G5 . A5 . C6 - - .",
      "B5 . . G5 . . D5 . E5 . G5 . B5 - - .",
      "A5 . G5 . F#5 . E5 . C#5 - - . . . . .",
      "A5 . . F#5 . . D5 . E5 . F#5 . A5 . D6 .",
      "C6 . . A5 . . F#5 . A5 . C6 . A5 - - .",
      "B5 . G5 . B5 . D6 . C#6 . A5 . E5 . G5 .",
      "F#5 - - - E5 . D5 - - - . . . . . .",
    ],
    [
      "D2 . . D3 . . A2 . D2 . . D3 . . A2 .",
      "D2 . . D3 . . A2 . D2 . . D3 . . C3 .",
      "G2 . . G3 . . D3 . G2 . . G3 . . D3 .",
      "A2 . . A3 . . E3 . A2 . . A3 . . E3 .",
      "D2 . . D3 . . A2 . D2 . . D3 . . A2 .",
      "D2 . . D3 . . C3 . D2 . . D3 . . C3 .",
      "G2 . . G3 . . D3 . A2 . . A3 . . E3 .",
      "D2 . . D3 . . A2 . D2 . . . A2 . . .",
    ],
    { kick: "x..x....x..x....", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
  ),
  antena: loop(
    160,
    [
      "E5 . . . B4 . E5 . G5 . . . F#5 . E5 .",
      "E5 . . . C5 . E5 . G5 . . . A5 . G5 .",
      "F#5 . . . D5 . F#5 . A5 . . . G5 . F#5 .",
      "D#5 - - . F#5 - - . B5 - - - - - . .",
      "B5 . . . G5 . B5 . E6 . . . D6 . B5 .",
      "C6 . . . G5 . C6 . E6 . . . D6 . C6 .",
      "A5 . C6 . A5 . E5 . F#5 . A5 . D#5 . F#5 .",
      "E5 - - - - - . . B4 . C5 . D#5 . . .",
    ],
    [
      "E2 . E3 . E2 . E3 . E2 . E3 . E2 . E3 .",
      "C2 . C3 . C2 . C3 . C2 . C3 . C2 . C3 .",
      "D2 . D3 . D2 . D3 . D2 . D3 . D2 . D3 .",
      "B2 . B2 . B2 . B2 . A2 . A2 . F#2 . F#2 .",
      "E2 . E3 . E2 . E3 . E2 . E3 . E2 . E3 .",
      "C2 . C3 . C2 . C3 . C2 . C3 . C2 . C3 .",
      "A2 . A3 . A2 . A3 . B2 . B3 . B2 . B3 .",
      "E2 . E3 . E2 . E3 . E2 . . . B2 . . .",
    ],
    { kick: "x.......x.......", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
  ),
};

const FINALE = {
  win: sting(
    152,
    ["D5 . G5 . B5 . D6 - - . B5 . D6 - - .", "G6 - - - - - - - - - . . . . . ."],
    ["G2 . G3 . G2 . G3 . D2 . D3 . D2 . D3 .", "G2 - - - - - - - - - . . . . . ."],
    ["B4 - - - - - - - D5 - - - - - - -", "G5 - - - - - - - - - . . . . . ."],
  ),
  podium: sting(
    152,
    ["B4 . D5 . G5 - - . F#5 . G5 . A5 - - .", "G5 - - - - - - - . . . . . . . ."],
    ["G2 . G3 . C3 . C3 . D2 . D3 . D2 . D3 .", "G2 - - - - - - - . . . . . . . ."],
  ),
  champion: stingTrack("downhill", STATION, {
    bpm: 146,
    lead: ["D5 . . F#5 . . A5 . C6 - - B5 . A5 . .", "G5 . . A5 . . B5 . D6 - - B5 . G5 . .", "A5 . . C#6 . . E6 . G6 . F#6 . E6 . C#6 .", "D6 - - - - - - - - - - - . . . ."],
    bass: ["D2 . . A2 . . D3 . D2 . . A2 . . C3 .", "G2 . . D3 . . G3 . G2 . . D3 . . B2 .", "A2 . . E3 . . A3 . A2 . . E3 . . C#3 .", "D2 - - - - - - - - - - - . . . ."],
    pad: ["F#4 - - - - - - - - - - - - - - -", "B4 - - - - - - - - - - - - - - -", "C#5 - - - - - - - G4 - - - - - - -", "F#4 - - - - - - - - - - - . . . ."],
    vibrato: 4,
    drums: {
      kick: ["x..xx...x..xx...", "x..xx...x..xx...", "x..xx...x..xx...", "x..............."],
      snare: ["..x...x...x...x.", "..x...x...x...x.", "..x...x...x.xxxx", "x..............."],
      hat: ["x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx...", "................"],
    },
  }),
  carol: ((): Track => {
    const base = stingTrack("downhill", STATION, {
      bpm: 152,
      lead: ["D5 . G5 . B5 . D6 . E6 . D6 . B5 . G5 .", "C6 . . . E6 . . . D6 . C6 . B5 . A5 .", "B5 . D6 . G6 - - . F#6 . E6 . D6 . A5 .", "G6 - - - - - - - - - - - . . . ."],
      bass: ["G2 . D3 . G2 . D3 . E2 . B2 . E2 . B2 .", "C3 . G2 . C3 . G2 . D3 . A2 . D3 . A2 .", "G2 . D3 . E2 . B2 . C3 . G2 . D3 . F#2 .", "G2 - - - - - - - - - - - . . . ."],
      pad: ["B4 - - - - - - - G4 - - - - - - -", "E5 - - - - - - - F#4 - - - - - - -", "D5 - - - - - - - C5 - - - - - - -", "B4 - - - - - - - - - - - . . . ."],
      vibrato: 5,
      drums: {
        kick: ["x.......x.......", "x.......x.......", "x.......x...x.x.", "x..............."],
        snare: ["....x.......x...", "....x.......x...", "....x.......x.xx", "x..............."],
        hat: ["..x...x...x...x.", "..x...x...x...x.", "..x...x...x...x.", "................"],
      },
    });
    return {
      ...base,
      bells: [
        { kind: "glock", gain: 0.05, notes: ["D6 . G6 . B6 . D7 . E7 . D7 . B6 . G6 .", "C7 . . . E7 . . . D7 . C7 . B6 . A6 .", "B6 . D7 . G7 - - . F#7 . E7 . D7 . A6 .", "G6 . B6 . D7 . G7 - - - - - . . . ."].join(" ") },
        { kind: "chime", gain: 0.08, notes: ["G5 - - - - - - - - - - - - - - -", ". . . . . . . . . . . . . . . .", ". . . . . . . . . . . . . . . .", "G6 - - - - - - - - - - - - - - -"].join(" ") },
      ],
      drums: { ...base.drums, jingle: ["x.o.x.o.x.o.x.o.", "x.o.x.o.x.o.x.o.", "x.oox.o.x.oox.o.", "x..............."].join("") },
    };
  })(),
  lose: sting(
    112,
    ["B4 - - . A#4 - - . A4 - - . G#4 - - -", "G4 - - - - - - - - - . . . . . ."],
    ["G2 - - . F#2 - - . F2 - - . E2 - - -", "G2 - - - - - - - - - . . . . . ."],
    undefined,
    6,
  ),
};

export class RaceMusic {
  private player = new StingPlayer("downhill");
  private course: CourseId | null = null;
  private held = false;

  race(course: CourseId) {
    this.course = course;
    if (!this.held) this.player.loop(RACE[course], LOOP_LEVEL);
  }

  hold() {
    if (this.held || !this.course) return;
    this.held = true;
    this.player.stop();
  }

  release() {
    if (!this.held) return;
    this.held = false;
    if (this.course) this.player.loop(RACE[this.course], LOOP_LEVEL);
  }

  finale(place: number, champion: CourseId | null = null) {
    this.course = null;
    this.held = false;
    this.player.play(champion === "christmas" ? FINALE.carol : champion ? FINALE.champion : place === 1 ? FINALE.win : place <= 3 ? FINALE.podium : FINALE.lose);
  }

  stop() {
    this.course = null;
    this.held = false;
    this.player.stop();
  }

  destroy() {
    this.course = null;
    this.player.destroy();
  }
}
