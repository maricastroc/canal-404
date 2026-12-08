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
  "B5 . B5 . D6 . B5 . G5 - - . A5 . B5 .",
  "G5 . G5 . B5 . G5 . E5 - - . G5 . A5 .",
  "E5 . G5 . C6 . E6 . D6 - - . C6 . B5 .",
  "A5 - - . F#5 . A5 . D6 - - - - . . .",
  "B5 . B5 . D6 . B5 . G5 - - . A5 . B5 .",
  "G#5 . G#5 . B5 . G#5 . E5 - - . F#5 . G#5 .",
  "A5 . C6 . E6 . C6 . F#5 . A5 . C6 . A5 .",
  "G5 - - - D6 . B5 . G5 - - . . . D5 .",
  "E6 . . E6 . . D6 . C6 . . G5 . . E5 .",
  "D6 . . D6 . . C6 . B5 . . G5 . . D5 .",
  "C#6 . . C#6 . . E6 . G6 . . E6 . . C#6 .",
  "D6 - - - . . A5 . F#5 . A5 . D6 . . .",
  "B5 . G5 . E5 . G5 . B5 . E6 . D6 . B5 .",
  "D#6 - - . B5 . F#5 . A5 . F#5 . D#5 . B4 .",
  "C6 . E6 . G6 . E6 . D6 . C6 . A5 . F#5 .",
  "G5 - - - - - . . D5 . F#5 . A5 . C6 .",
  ],
  bass: [
  "G2 . D3 . G2 . D3 . G2 . D3 . B2 . D3 .",
  "E2 . B2 . E2 . B2 . E2 . B2 . G2 . B2 .",
  "C3 . G2 . C3 . G2 . C3 . G2 . E3 . G2 .",
  "D3 . A2 . D3 . A2 . D3 . A2 . F#2 . A2 .",
  "G2 . D3 . G2 . D3 . G2 . D3 . B2 . D3 .",
  "E2 . B2 . E2 . B2 . E2 . G#2 . B2 . D3 .",
  "A2 . E3 . A2 . E3 . D3 . A2 . D3 . F#2 .",
  "G2 . D3 . G2 . D3 . G2 . . . D2 . . .",
  "C3 . G2 . C3 . G2 . C3 . G2 . C3 . E3 .",
  "G2 . D3 . G2 . D3 . G2 . D3 . G2 . B2 .",
  "A2 . E3 . A2 . E3 . A2 . C#3 . E3 . G3 .",
  "D3 . A2 . D3 . A2 . D3 . A2 . D3 . F#2 .",
  "E2 . B2 . E2 . B2 . E2 . B2 . E2 . G2 .",
  "B2 . F#2 . B2 . F#2 . B2 . D#3 . F#3 . A2 .",
  "C3 . G2 . C3 . E3 . D3 . A2 . D3 . F#2 .",
  "G2 . D3 . G2 . B2 . D3 . A2 . F#2 . D2 .",
  ],
  pad: [
  "B4 - - - - - - - - - - - - - - -",
  "G4 - - - - - - - - - - - - - - -",
  "E4 - - - - - - - - - - - - - - -",
  "F#4 - - - - - - - - - - - - - - -",
  "B4 - - - - - - - - - - - - - - -",
  "G#4 - - - - - - - D5 - - - - - - -",
  "C5 - - - - - - - - - - - - - - -",
  "B4 - - - - - - - - - - - - - - -",
  "E4 - - - - - - - - - - - - - - -",
  "B4 - - - - - - - - - - - - - - -",
  "C#5 - - - - - - - G4 - - - - - - -",
  "F#4 - - - - - - - - - - - - - - -",
  "G4 - - - - - - - - - - - - - - -",
  "D#5 - - - - - - - A4 - - - - - - -",
  "E4 - - - - - - - F#4 - - - - - - -",
  "B4 - - - - - - - C5 - - - - - - -",
  ],
};

const carol = (): Track => ({
  ...loop(156, CAROL.lead, CAROL.bass, { kick: "x...x...x..xx...", snare: "....x.......x...", hat: "xxxxxxxxxxxxxxxx" }),
  lead: { wave: "triangle", gain: 0.055, notes: CAROL.lead.join(" "), vibrato: 4 },
  pad: { wave: "triangle", gain: 0.045, notes: CAROL.pad.join(" ") },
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

  finale(place: number) {
    this.course = null;
    this.held = false;
    this.player.play(place === 1 ? FINALE.win : place <= 3 ? FINALE.podium : FINALE.lose);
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
