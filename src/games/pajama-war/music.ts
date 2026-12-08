import type { Track } from "@/lib/audio/tracks";
import { StingPlayer, stingTrack } from "../kit/sting";

const STATION = "FM 98.7";
const LOOP_LEVEL = 0.42;

const THEME = {
  lead: [
    "F5 . C5 . A4 . C5 . F5 . . . E5 . F5 .",
    "G5 . . . C5 . . . E5 - - . D5 . C5 .",
    "A4 . C5 . F5 . A5 . G5 . F5 . D5 . F5 .",
    "E5 - - . C5 . . . C5 - - - . . . .",
    "D5 . . . A#4 . . . D5 . F5 . A#5 - - .",
    "A5 . . . F5 . . . C5 . F5 . A5 - - .",
    "G5 . A5 . A#5 . G5 . E5 . C5 . G5 . E5 .",
    "F5 - - . C5 . A4 . F4 - - . . . . .",
  ],
  bass: [
    "F2 . . . C3 . . . F2 . . . C3 . . .",
    "C3 . . . G2 . . . C3 . . . G2 . . .",
    "F2 . . . C3 . . . D3 . . . A2 . . .",
    "C3 . . . G2 . . . C3 . G2 . C3 . . .",
    "A#2 . . . F2 . . . A#2 . . . F2 . . .",
    "F2 . . . C3 . . . F2 . . . A2 . . .",
    "C3 . . . G2 . . . C3 . . . E2 . . .",
    "F2 . . . C3 . . . F2 - - . . . . .",
  ],
  pad: [
    "A4 - - - - - - - - - - - - - - -",
    "G4 - - - - - - - E4 - - - - - - -",
    "A4 - - - - - - - F4 - - - - - - -",
    "G4 - - - - - - - E4 - - - - - - -",
    "A#4 - - - - - - - D4 - - - - - - -",
    "A4 - - - - - - - C5 - - - - - - -",
    "G4 - - - - - - - E4 - - - - - - -",
    "F4 - - - - - - - . . . . . . . .",
  ],
};

function theme(bpm: number, drums: { snare: string; hat: string }, pad: boolean, vibrato?: number): Track {
  return {
    id: "pajama",
    station: STATION,
    bpm,
    lead: { wave: "pulse", gain: 0.07, notes: THEME.lead.join(" "), vibrato },
    bass: { wave: "triangle", gain: 0.19, notes: THEME.bass.join(" ") },
    pad: pad ? { wave: "sine", gain: 0.045, notes: THEME.pad.join(" ") } : undefined,
    drums: { gain: 0.32, kick: "x.......x.......", ...drums },
    unlock: { type: "default" },
  };
}

const LOOPS = {
  calm: theme(126, { snare: "....x.......x...", hat: "................" }, false),
  heat: theme(138, { snare: "....x.......x...", hat: "..x...x...x...x." }, true),
  final: theme(150, { snare: "....x.......x.x.", hat: "x.x.x.x.x.x.x.x." }, true, 4),
};

const FINALE = {
  win: stingTrack("pajama", STATION, {
    bpm: 152,
    lead: ["F5 . C5 . F5 . A5 . G5 . A5 . C6 - - .", "A5 . C6 . F6 - - - - - - - . . . ."],
    bass: ["F2 . C3 . F2 . C3 . A#2 . F2 . C3 . E3 .", "F3 - - - - - - - - - - - . . . ."],
    pad: ["A4 - - - - - - - A#4 - - - C5 - - -", "A4 - - - - - - - - - - - . . . ."],
  }),
  champion: stingTrack("pajama", STATION, {
    bpm: 152,
    lead: ["F5 . C5 . A4 . C5 . F5 . . . E5 . F5 .", "G5 . A5 . A#5 . G5 . E5 . C5 . G5 . E5 .", "F5 . C5 . F5 . A5 . G5 . A5 . C6 - - .", "F6 - - - - - - - - - - - . . . ."],
    bass: ["F2 . . . C3 . . . F2 . . . C3 . . .", "C3 . . . G2 . . . C3 . . . E2 . . .", "F2 . C3 . F2 . C3 . A#2 . F2 . C3 . E3 .", "F2 - - - - - - - - - - - . . . ."],
    pad: ["A4 - - - - - - - - - - - - - - -", "G4 - - - - - - - E4 - - - - - - -", "A4 - - - - - - - A#4 - - - C5 - - -", "A4 - - - - - - - - - - - . . . ."],
    drums: {
      kick: ["x.......x.......", "x...x...x...x...", "x...x...x...x...", "x..............."],
      snare: ["....x.......x...", "....x.......x...", "....x.......xxxx", "x..............."],
      hat: ["................", "..x...x...x...x.", "..x...x...x.....", "................"],
    },
  }),
  lose: stingTrack("pajama", STATION, {
    bpm: 120,
    lead: ["C5 - - . A4 - - . A#4 . A4 . G4 - - .", "F4 . E4 . F4 - - - - - - . . . . ."],
    bass: ["F2 . . . . . . . C3 . . . . . . .", "F2 . C3 . F2 - - - - - - . . . . ."],
    vibrato: 5,
  }),
};

export type PajamaMood = keyof typeof LOOPS;

export class PajamaMusic {
  private player = new StingPlayer("pajama");
  private mood: PajamaMood | null = null;
  private held = false;

  play(mood: PajamaMood) {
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

  finale(won: boolean, champion = false) {
    this.mood = null;
    this.held = false;
    this.player.play(!won ? FINALE.lose : champion ? FINALE.champion : FINALE.win);
  }

  destroy() {
    this.mood = null;
    this.player.destroy();
  }
}
