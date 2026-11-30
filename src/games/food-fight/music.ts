import type { Track } from "@/lib/audio/tracks";
import { StingPlayer, stingTrack } from "../kit/sting";

const STATION = "FM 91.5";
const LOOP_LEVEL = 0.4;

const THEME = {
  lead: [
    "C5 . E5 . G5 . E5 . C5 . . . D5 . E5 .",
    "F5 . . . A4 . . . C5 - - . B4 . A4 .",
    "G4 . C5 . E5 . G5 . A5 . G5 . E5 . C5 .",
    "D5 - - . G4 . . . B4 - - - . . . .",
    "E5 . . . C5 . . . E5 . G5 . C6 - - .",
    "A5 . . . F5 . . . D5 . F5 . A5 - - .",
    "G5 . A5 . G5 . E5 . F5 . D5 . B4 . D5 .",
    "C5 - - . G4 . E4 . C4 - - . . . . .",
  ],
  bass: [
    "C3 . . . G2 . . . C3 . . . G2 . . .",
    "F2 . . . C3 . . . F2 . . . C3 . . .",
    "C3 . . . G2 . . . A2 . . . E2 . . .",
    "G2 . . . D3 . . . G2 . D3 . G2 . . .",
    "C3 . . . G2 . . . C3 . . . E3 . . .",
    "D3 . . . A2 . . . F2 . . . C3 . . .",
    "G2 . . . D3 . . . G2 . . . B2 . . .",
    "C3 . . . G2 . . . C3 - - . . . . .",
  ],
  pad: [
    "E4 - - - - - - - G4 - - - - - - -",
    "F4 - - - - - - - A4 - - - - - - -",
    "E4 - - - - - - - C4 - - - - - - -",
    "D4 - - - - - - - B3 - - - - - - -",
    "E4 - - - - - - - G4 - - - - - - -",
    "F4 - - - - - - - A4 - - - - - - -",
    "D4 - - - - - - - F4 - - - - - - -",
    "E4 - - - - - - - . . . . . . . .",
  ],
};

function theme(bpm: number, drums: { snare: string; hat: string }, pad: boolean, vibrato?: number): Track {
  return {
    id: "lunch",
    station: STATION,
    bpm,
    lead: { wave: "pulse", gain: 0.065, notes: THEME.lead.join(" "), vibrato },
    bass: { wave: "triangle", gain: 0.18, notes: THEME.bass.join(" ") },
    pad: pad ? { wave: "sine", gain: 0.04, notes: THEME.pad.join(" ") } : undefined,
    drums: { gain: 0.3, kick: "x.......x.......", ...drums },
    unlock: { type: "default" },
  };
}

const LOOPS = {
  calm: theme(120, { snare: "....x.......x...", hat: "................" }, false),
  heat: theme(132, { snare: "....x.......x...", hat: "..x...x...x...x." }, true),
  brawl: theme(140, { snare: "....x..x....x.x.", hat: "x.x.x.x.x.x.x.x." }, true, 5),
  final: theme(144, { snare: "....x.......x.x.", hat: "x.x.x.x.x.x.x.x." }, true, 4),
};

const FINALE = {
  win: stingTrack("lunch", STATION, {
    bpm: 144,
    lead: ["C5 . E5 . G5 . C6 . A5 . C6 . G5 - - .", "D6 . C6 - - - - - - - - . . . . ."],
    bass: ["C3 . G2 . C3 . G2 . F2 . A2 . G2 . B2 .", "C3 - - - - - - - - - - . . . . ."],
    pad: ["E4 - - - - - - - F4 - - - G4 - - -", "E4 - - - - - - - - - - . . . . ."],
  }),
  lose: stingTrack("lunch", STATION, {
    bpm: 132,
    lead: ["G5 - - . E5 - A5 . G5 - - . E5 - - .", "E5 . C5 . G4 - - - - - - . . . . ."],
    bass: ["C3 . . . C3 . . . F2 . . . G2 . . .", "C3 . G2 . C2 - - - - - - . . . . ."],
    vibrato: 4,
  }),
};

export type LunchMood = keyof typeof LOOPS;

export class LunchMusic {
  private player = new StingPlayer("lunch");
  private mood: LunchMood | null = null;
  private held = false;

  play(mood: LunchMood) {
    if (this.mood === mood) return;
    this.mood = mood;
    if (!this.held) this.player.loop(LOOPS[mood], LOOP_LEVEL);
  }

  hold() {
    if (this.held || !this.mood) return;
    this.held = true;
    this.player.stop();
  }

  release() {
    if (!this.held) return;
    this.held = false;
    if (this.mood) this.player.loop(LOOPS[this.mood], LOOP_LEVEL);
  }

  quiet() {
    this.mood = null;
    this.held = false;
    this.player.stop();
  }

  finale(won: boolean) {
    this.mood = null;
    this.held = false;
    this.player.play(won ? FINALE.win : FINALE.lose);
  }

  destroy() {
    this.mood = null;
    this.player.destroy();
  }
}
