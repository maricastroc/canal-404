import type { Track } from "@/lib/audio/tracks";
import type { Theme } from "./levels";
import { StingPlayer, stingTrack } from "../kit/sting";

const STATION = "FM 95.3";
const LOOP_LEVEL = 0.5;
const STAGE_LEVEL = 0.42;

const MARCH = {
  lead: [
    "D5 . . . A4 . . . D5 . F5 . E5 . D5 .",
    "C#5 . . . A4 . . . C#5 . E5 . A5 - - .",
    "D5 . . . A4 . . . D5 . F5 . G5 . A5 .",
    "A#5 - - . A5 . G5 . F5 . E5 . D5 - - .",
    "F5 . . . F5 . G5 . A5 - - . F5 . D5 .",
    "E5 . . . E5 . F5 . G5 - - . E5 . C#5 .",
    "D5 . F5 . A5 . D6 . C#6 . A5 . E5 . G5 .",
    "F5 - - . E5 - - . D5 - - . . . . .",
  ],
  bass: [
    "D3 . . . A2 . . . D3 . . . A2 . . .",
    "A2 . . . E2 . . . A2 . . . C#3 . . .",
    "D3 . . . A2 . . . D3 . . . A2 . . .",
    "A#2 . . . F2 . . . A2 . . . E2 . . .",
    "F2 . . . C3 . . . F2 . . . C3 . . .",
    "C3 . . . G2 . . . A2 . . . E2 . . .",
    "D3 . . . A2 . . . A2 . . . C#3 . . .",
    "A#2 . . . A2 . . . D3 - - . . . . .",
  ],
  pad: [
    "F4 - - - - - - - - - - - - - - -",
    "E4 - - - - - - - - - - - - - - -",
    "F4 - - - - - - - - - - - - - - -",
    "D4 - - - - - - - C#4 - - - - - - -",
    "A4 - - - - - - - - - - - - - - -",
    "G4 - - - - - - - E4 - - - - - - -",
    "F4 - - - - - - - E4 - - - - - - -",
    "D4 - - - - - - - - - - . . . . .",
  ],
};

function march(bpm: number, drums: { snare: string; hat: string }, tense: boolean): Track {
  return {
    id: "inspector",
    station: STATION,
    bpm,
    lead: { wave: "pulse", gain: 0.08, notes: MARCH.lead.join(" "), vibrato: tense ? 5 : undefined },
    bass: { wave: "triangle", gain: 0.2, notes: MARCH.bass.join(" ") },
    pad: tense ? { wave: "sine", gain: 0.05, notes: MARCH.pad.join(" ") } : undefined,
    drums: { gain: 0.35, kick: "x.......x.......", ...drums },
    unlock: { type: "default" },
  };
}

const FIGHT = {
  calm: march(132, { snare: "....x.......x...", hat: "................" }, false),
  angry: march(152, { snare: "....x.......x.x.", hat: "x.x.x.x.x.x.x.x." }, true),
};

function stage(bpm: number, lead: string[], bass: string[], drums: { kick: string; snare: string; hat: string }, gain = 1): Track {
  return {
    id: "inspector",
    station: STATION,
    bpm,
    lead: { wave: "pulse", gain: 0.065 * gain, notes: lead.join(" ") },
    bass: { wave: "triangle", gain: 0.17 * gain, notes: bass.join(" ") },
    drums: { gain: 0.26 * gain, ...drums },
    unlock: { type: "default" },
  };
}

const STAGE: Record<Theme, Track> = {
  corridor: stage(
    112,
    [
      "A4 . . C5 . . E5 . D5 . C5 . B4 . . .",
      "A4 . . C5 . . E5 . G5 - - . E5 . . .",
      "F5 . . E5 . . D5 . C5 . D5 . E5 . . .",
      "B4 . . C5 . . D5 . E5 - - - . . . .",
      "A4 . . C5 . . E5 . D5 . C5 . B4 . . .",
      "A4 . . C5 . . E5 . A5 - - . G5 . . .",
      "F5 . E5 . D5 . C5 . B4 . C5 . D5 . . .",
      "E5 - - . G#4 - - . A4 - - - . . . .",
    ],
    [
      "A2 . . . E2 . . . A2 . . . E2 . . .",
      "A2 . . . E2 . . . C3 . . . E2 . . .",
      "D2 . . . A2 . . . F2 . . . A2 . . .",
      "E2 . . . B2 . . . E2 . . . G#2 . . .",
      "A2 . . . E2 . . . A2 . . . E2 . . .",
      "A2 . . . E2 . . . C3 . . . G2 . . .",
      "D2 . . . F2 . . . G2 . . . G#2 . . .",
      "E2 . . . E2 . . . A2 . . . . . . .",
    ],
    { kick: "x.......x.......", snare: "............x...", hat: "x...x...x...x..." },
  ),
  yard: stage(
    144,
    [
      "C5 . E5 . G5 . E5 . C6 - - . G5 . E5 .",
      "F5 . A5 . C6 . A5 . G5 - - . . . . .",
      "E5 . G5 . C6 . G5 . D6 . C6 . B5 . G5 .",
      "A5 . G5 . F5 . D5 . G5 - - - . . . .",
      "C5 . E5 . G5 . E5 . C6 - - . G5 . E5 .",
      "F5 . A5 . C6 . A5 . D6 - - . C6 . A5 .",
      "G5 . E5 . F5 . D5 . E5 . C5 . D5 . B4 .",
      "C5 - - - G5 - - - C6 - - - . . . .",
    ],
    [
      "C3 . G2 . C3 . G2 . C3 . G2 . C3 . G2 .",
      "F2 . C3 . F2 . C3 . G2 . D3 . G2 . D3 .",
      "C3 . G2 . C3 . G2 . G2 . D3 . G2 . D3 .",
      "F2 . C3 . F2 . A2 . G2 . . . G2 . . .",
      "C3 . G2 . C3 . G2 . C3 . G2 . C3 . G2 .",
      "F2 . C3 . F2 . C3 . D3 . A2 . D3 . A2 .",
      "G2 . D3 . G2 . D3 . C3 . G2 . G2 . B2 .",
      "C3 . . . G2 . . . C3 . . . . . . .",
    ],
    { kick: "x...x...x...x...", snare: "....x.......x...", hat: "..x...x...x...x." },
  ),
  library: stage(
    96,
    [
      "E5 . . . G5 . . . B5 . . . G5 . . .",
      "F#5 . . . A5 . . . C6 . . . A5 . . .",
      "G5 . . . E5 . . . B4 . . . E5 . . .",
      "D#5 . . . F#5 . . . B5 - - - . . . .",
      "E5 . . . G5 . . . B5 . . . G5 . . .",
      "C6 . . . A5 . . . E5 . . . A5 . . .",
      "B5 . . . G5 . . . F#5 . . . D#5 . . .",
      "E5 - - - . . . . . . . . . . . .",
    ],
    [
      "E2 . . . . . . . B2 . . . . . . .",
      "D2 . . . . . . . A2 . . . . . . .",
      "C3 . . . . . . . G2 . . . . . . .",
      "B2 . . . . . . . B2 . . . . . . .",
      "E2 . . . . . . . B2 . . . . . . .",
      "A2 . . . . . . . E2 . . . . . . .",
      "B2 . . . . . . . B2 . . . . . . .",
      "E2 . . . . . . . . . . . . . . .",
    ],
    { kick: "x.......x.......", snare: "................", hat: "x...x...x...x..." },
  ),
  office: stage(
    116,
    [
      "D5 . . . A4 . . . D5 . F5 . E5 . D5 .",
      "C#5 . . . A4 . . . C#5 . E5 . A5 - - .",
      "D5 . . . A4 . . . D5 . F5 . G5 . A5 .",
      "A#5 - - . A5 . G5 . F5 . E5 . D5 - - .",
      "F5 . . . . . . . E5 . . . . . . .",
      "D5 . . . . . . . C#5 . . . A4 . . .",
      "D5 . F5 . A5 . . . G5 . E5 . C#5 . . .",
      "D5 - - . . . . . . . . . . . . .",
    ],
    MARCH.bass,
    { kick: "x.......x.......", snare: "....x.......x...", hat: "................" },
  ),
};

const FINALE = {
  clear: stingTrack("inspector", STATION, {
    bpm: 150,
    lead: ["F5 . A5 . C6 - A5 . D6 . C6 . A5 . C6 .", "F6 - - - - - - - - - . . . . . ."],
    bass: ["F2 . C3 . F2 . C3 . A#2 . F2 . C3 . E3 .", "F3 - - - - - - - - - . . . . . ."],
    pad: ["A4 - - - - - - - A#4 - - - C5 - - -", "A4 - - - - - - - - - . . . . . ."],
  }),
  recess: stingTrack("inspector", STATION, {
    bpm: 144,
    lead: ["D5 . . . A4 . . . D5 . F#5 . E5 . D5 .", "D5 . F#5 . A5 . F#5 . D6 - - . A5 . F#5 .", "A5 . F#5 . G5 . E5 . F#5 . D5 . E5 . C#5 .", "D5 - - - A5 - - - D6 - - - - - - ."],
    bass: ["D3 . . . A2 . . . D3 . . . A2 . . .", "D3 . A2 . D3 . A2 . D3 . A2 . D3 . A2 .", "A2 . E3 . A2 . E3 . D3 . A2 . A2 . C#3 .", "D3 - - - A2 - - - D3 - - - - - - ."],
    pad: ["F#4 - - - - - - - - - - - - - - -", "F#4 - - - - - - - A4 - - - - - - -", "G4 - - - - - - - F#4 - - - E4 - - -", "F#4 - - - - - - - - - - - - - - ."],
    drums: {
      kick: ["x.......x.......", "x...x...x...x...", "x...x...x...x...", "x..............."],
      snare: ["....x.......x...", "....x.......x...", "....x.......xxxx", "x..............."],
      hat: ["................", "..x...x...x...x.", "..x...x...x.....", "................"],
    },
  }),
  caught: stingTrack("inspector", STATION, {
    bpm: 116,
    lead: ["D5 . . . A4 . . . D5 . . . A4 - - .", "C#5 . D5 . A4 . F4 . D4 - - - - - . ."],
    bass: ["D3 . . . . . . . A2 . . . . . . .", "A2 . . . . . . . D2 - - - - - . ."],
    vibrato: 5,
  }),
};

export type RecessFinale = keyof typeof FINALE;

export class RecessMusic {
  private player = new StingPlayer("inspector");
  private current: { track: Track; level: number } | null = null;
  private held = false;

  private set(track: Track, level: number) {
    if (this.current?.track === track) return;
    this.current = { track, level };
    if (!this.held) this.player.loop(track, level);
  }

  stage(theme: Theme) {
    this.set(STAGE[theme], STAGE_LEVEL);
  }

  fight(angry: boolean) {
    this.set(FIGHT[angry ? "angry" : "calm"], LOOP_LEVEL);
  }

  hold() {
    if (this.held || !this.current) return;
    this.held = true;
    this.player.stop();
  }

  release() {
    if (!this.held) return;
    this.held = false;
    if (this.current) this.player.loop(this.current.track, this.current.level);
  }

  quiet() {
    this.current = null;
    this.held = false;
    this.player.stop();
  }

  finale(kind: RecessFinale) {
    this.current = null;
    this.held = false;
    this.player.play(FINALE[kind]);
  }

  destroy() {
    this.current = null;
    this.player.destroy();
  }
}
