import type { BellLayer, Track } from "@/lib/audio/tracks";
import { StingPlayer, stingTrack } from "../kit/sting";

const STATION = "FM 98.7";
const LOOP_LEVEL = 0.42;
const SILENCE = ". . . . . . . . . . . . . . . .";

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

const CAROL = {
  bells: [
    "F5 . A5 . C6 . A5 . G5 . A5 . F5 . . .",
    "D5 . F5 . A#5 . F5 . A5 . . . G5 . . .",
    "A5 . C6 . F6 . C6 . D6 . C6 . A5 . . .",
    "G5 . A5 . A#5 . A5 . G5 - - . C5 . . .",
    "F5 . A5 . C6 . A5 . A#5 . D6 . C6 . . .",
    "A5 . F5 . D5 . F5 . G5 . A5 . G5 . . .",
    "A#5 . A5 . G5 . F5 . E5 . G5 . C6 . E5 .",
    "F5 - - . C5 . A4 . F5 - - . . . . .",
    "D6 - - . C6 . A#5 . A5 - - . F5 . . .",
    "G5 . A#5 . D6 . C6 . A5 - - . . . . .",
    "D6 - - . C6 . A#5 . A5 . G5 . F5 . . .",
    "G5 . A5 . A#5 . B5 . C6 - - - C5 . . .",
    ". . . . . . . . A5 . C6 . F6 . . .",
    ". . . . E6 . C6 . . . . . G5 . A5 .",
    "A#5 . A5 . G5 . F5 . E5 . G5 . A#5 . C6 .",
    "F5 - - . A5 . C6 . F6 - - - . . . .",
  ],
  lead: [
    "F4 . . . A4 . . . C5 . . . A4 . . .",
    "A#4 . . . D5 . . . C5 . . . E4 . . .",
    "F4 . . . A4 . . . C5 . . . A4 . . .",
    "E4 . . . G4 . . . C5 . . . A#4 . . .",
    "F4 . . . A4 . . . A#4 . . . A4 . . .",
    "D4 . . . F4 . . . A#4 . . . D5 . . .",
    "C5 . . . A#4 . . . G4 . . . E4 . . .",
    "F4 - - . A4 . C5 . F4 - - . . . . .",
    "A#4 . D5 . F5 . D5 . C5 . A4 . F4 . . .",
    "D5 . A#4 . G4 . A#4 . C5 . A4 . F4 . . .",
    "A#4 . D5 . F5 . D5 . C5 . A#4 . A4 . . .",
    "A#4 . D5 . G4 . F4 . E4 . G4 . C5 . . .",
    "F5 . C5 . A4 . C5 . F5 . . . E5 . F5 .",
    "G5 . . . C5 . . . E5 - - . D5 . C5 .",
    "D5 . C5 . A#4 . A4 . G4 . A#4 . C5 . E5 .",
    "F5 - - . C5 . A4 . F4 - - . . . . .",
  ],
  bass: [
    "F2 . . . C3 . . . F2 . . . C3 . . .",
    "A#2 . . . F2 . . . C3 . . . G2 . . .",
    "F2 . . . C3 . . . F2 . . . A2 . . .",
    "C3 . . . G2 . . . C3 . . . E2 . . .",
    "F2 . . . C3 . . . A#2 . . . F2 . . .",
    "D3 . . . A2 . . . G2 . . . D3 . . .",
    "C3 . . . G2 . . . C3 . . . E2 . . .",
    "F2 . . . C3 . . . F2 - - . . . . .",
    "A#2 . . . F2 . . . F2 . . . C3 . . .",
    "G2 . . . D3 . . . F2 . . . C3 . . .",
    "A#2 . . . F2 . . . F2 . . . C3 . . .",
    "G2 . . . D3 . . . C3 . G2 . C3 . . .",
    "F2 . . . C3 . . . F2 . . . C3 . . .",
    "C3 . . . G2 . . . C3 . . . G2 . . .",
    "A#2 . . . F2 . . . C3 . . . E2 . . .",
    "F2 . . . C3 . . . F2 - - - . . . .",
  ],
  pad: [
    "A4 - - - - - - - - - - - - - - -",
    "A#4 - - - - - - - G4 - - - - - - -",
    "A4 - - - - - - - - - - - - - - -",
    "G4 - - - - - - - E4 - - - - - - -",
    "A4 - - - - - - - A#4 - - - A4 - - -",
    "F4 - - - - - - - D4 - - - - - - -",
    "G4 - - - - - - - E4 - - - - - - -",
    "F4 - - - - - - - . . . . . . . .",
    "A#4 - - - - - - - A4 - - - - - - -",
    "D4 - - - - - - - C4 - - - - - - -",
    "A#4 - - - - - - - A4 - - - - - - -",
    "D4 - - - - - - - E4 - - - - - - -",
    "A4 - - - - - - - - - - - - - - -",
    "G4 - - - - - - - E4 - - - - - - -",
    "A#4 - - - - - - - G4 - - - - - - -",
    "F4 - - - - - - - . . . . . . . .",
  ],
  chime: ["F5 - - - - - - - - - - - - - - -", ...Array(7).fill(SILENCE), "F5 - - - - - - - - - - - - - - -", ...Array(7).fill(SILENCE)] as string[],
};

function carol(bpm: number, drums: { snare: string; hat: string; jingle: string }, pad: boolean, kind: BellLayer["kind"], vibrato?: number): Track {
  return {
    id: "pajama",
    station: STATION,
    bpm,
    lead: { wave: "pulse", gain: 0.034, notes: CAROL.lead.join(" "), vibrato },
    bass: { wave: "triangle", gain: 0.18, notes: CAROL.bass.join(" ") },
    pad: pad ? { wave: "sine", gain: 0.04, notes: CAROL.pad.join(" ") } : undefined,
    bells: [
      { kind, gain: 0.085, notes: CAROL.bells.join(" ") },
      { kind: "chime", gain: 0.07, notes: CAROL.chime.join(" ") },
    ],
    drums: { gain: 0.3, kick: "x.......x.......", ...drums },
    unlock: { type: "default" },
  };
}

const LOOPS = {
  calm: theme(126, { snare: "....x.......x...", hat: "................" }, false),
  heat: theme(138, { snare: "....x.......x...", hat: "..x...x...x...x." }, true),
  final: theme(150, { snare: "....x.......x.x.", hat: "x.x.x.x.x.x.x.x." }, true, 4),
};

const CAROL_LOOPS: typeof LOOPS = {
  calm: carol(126, { snare: "....x.......x...", hat: "................", jingle: "x...o...x...o..." }, false, "celesta"),
  heat: carol(138, { snare: "....x.......x...", hat: "..x...x...x...x.", jingle: "x.o.x.o.x.o.x.o." }, true, "glock"),
  final: carol(150, { snare: "....x.......x.x.", hat: "x.x.x.x.x.x.x.x.", jingle: "x.oox.o.x.oox.oo" }, true, "glock", 4),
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

const CAROL_WIN: Track = {
  ...FINALE.win,
  bells: [
    { kind: "glock", gain: 0.07, notes: ["F6 . C6 . F6 . A6 . G6 . A6 . C7 - - .", "A6 . C7 . F7 - - - - - - - . . . ."].join(" ") },
    { kind: "chime", gain: 0.08, notes: ["F5 - - - - - - - - - - - - - - -", "F6 - - - - - - - - - - - . . . ."].join(" ") },
  ],
  drums: { ...FINALE.win.drums, jingle: "x.o.x.o.x.o.x.o.x.oox.o.x......." },
};

const LULLABY: Track = {
  id: "pajama",
  station: STATION,
  bpm: 92,
  lead: { wave: "sine", gain: 0.02, notes: "F4 - - - C5 - - - A4 - - - F4 - - - D4 - - - A#4 - - - C5 - - - - - - - F4 - - - - - - - . . . . . . . ." },
  bass: { wave: "sine", gain: 0.1, notes: "F2 - - - - - - - F2 - - - - - - - A#2 - - - - - - - C3 - - - - - - - F2 - - - - - - - . . . . . . . ." },
  bells: [{ kind: "celesta", gain: 0.1, notes: "A5 . C6 . F5 . . . G5 . A5 . F5 . . . D5 . F5 . A#5 . A5 . G5 . . . C6 . . . F5 . A5 . F6 - - - . . . . . . . ." }],
  drums: { gain: 0, kick: "................", snare: "................", hat: "................" },
  unlock: { type: "default" },
};

export type PajamaMood = keyof typeof LOOPS;

export class PajamaMusic {
  private player = new StingPlayer("pajama");
  private mood: PajamaMood | null = null;
  private held = false;
  private loops: typeof LOOPS;

  constructor(private festive = false) {
    this.loops = festive ? CAROL_LOOPS : LOOPS;
  }

  play(mood: PajamaMood) {
    if (this.mood === mood) return;
    this.mood = mood;
    if (!this.held) this.player.loop(this.loops[mood], LOOP_LEVEL);
  }

  hold() {
    if (this.held) return;
    this.held = true;
    if (this.mood) this.player.stop();
    else this.player.hold();
  }

  release() {
    if (!this.held) return;
    this.held = false;
    if (this.mood) this.player.loop(this.loops[this.mood], LOOP_LEVEL);
    else this.player.release();
  }

  quiet() {
    this.mood = null;
    this.held = false;
    this.player.stop();
  }

  finale(won: boolean, champion = false) {
    this.mood = null;
    this.held = false;
    this.player.play(!won ? FINALE.lose : champion ? FINALE.champion : this.festive ? CAROL_WIN : FINALE.win);
  }

  lullaby() {
    this.mood = null;
    this.held = false;
    this.player.play(LULLABY);
  }

  destroy() {
    this.mood = null;
    this.player.destroy();
  }
}
