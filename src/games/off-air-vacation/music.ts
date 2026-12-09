import { getAudio } from "@/lib/audio/engine";
import { parseNotes, type ParsedNote, type Track } from "@/lib/audio/tracks";

const STATION = "FM 404.0";
const SILENT = "................";

const PAD = [
  "E4 - - - - - - - - - - - - - - .",
  "C5 - - - - - - - G4 - - - - - - .",
  "F4 - - - - - - - A4 - - - - - - .",
  "F4 - - - - - - - B4 - - - - - - .",
  "E4 - - - - - - - G4 - - - - - - .",
  "C5 - - - - - - - - - - - - - - .",
  "A4 - - - - - - - F4 - - - - - - .",
  "E4 - - - - - - - - - - - - - - .",
];

export const RADIO_JINGLE: Track = {
  id: "vacation-radio",
  station: STATION,
  bpm: 112,
  swing: 0.14,
  lead: {
    wave: "pulse",
    gain: 0.06,
    vibrato: 5,
    notes: [
      "E5 . G5 . C6 . B5 A5 G5 - - - . . . .",
      "A5 . G5 . E5 . C5 . D5 - E5 - - - . .",
      "F5 . A5 . D6 . C6 B5 A5 - - - . . . .",
      "G5 . . . F5 . E5 . D5 - - - B4 - . .",
      "E5 . G5 . C6 . B5 A5 G5 - - - E5 . G5 .",
      "A5 - - . G5 . E5 . C6 - - - A5 - . .",
      "F5 . . . E5 . . . D5 . E5 . G5 - A5 -",
      "C6 - - - - - - - - - . . G4 . . .",
    ].join(" "),
  },
  bass: {
    wave: "triangle",
    gain: 0.12,
    notes: [
      "C3 - - . . . G2 - C3 - - . G2 - E2 -",
      "A2 - - . . . E2 - A2 - - . E2 - G2 -",
      "D3 - - . . . A2 - D3 - - . A2 - F2 -",
      "G2 - - . . . D3 - G2 - - . B2 - D3 -",
      "C3 - - . . . G2 - C3 - - . G2 - E2 -",
      "A2 - - . . . E2 - A2 - - . C3 - A2 -",
      "D3 - - . . . A2 - G2 - - . D3 - B2 -",
      "C3 - - . . . G2 - C3 - - . . . G2 .",
    ].join(" "),
  },
  pad: { wave: "sine", gain: 0.03, notes: PAD.join(" ") },
  drums: { gain: 0.18, kick: "x.....x.x.......", snare: "....x.......x...", hat: "x.xxx.xxx.xxx.xx" },
  unlock: { type: "default" },
};

const GROOVE = { kick: "x...x...x...x.x.", snare: "....x.......x...", hat: "x.xxx.xxx.xxx.xx" };
const FILL = { kick: "x...x...x...x...", snare: "....x.......xxxx", hat: GROOVE.hat };
const partyDrums = (lane: keyof typeof GROOVE) => [...Array(7).fill(GROOVE), FILL].map((bar) => bar[lane]).join("");

export const PARTY_TUNE: Track = {
  id: "vacation-party",
  station: STATION,
  bpm: 132,
  swing: 0.08,
  lead: {
    wave: "square",
    gain: 0.06,
    vibrato: 5,
    notes: [
      "E5 . G5 . C6 . B5 A5 G5 - - . C5 . E5 .",
      "A5 . G5 . E5 . C5 . D5 - E5 - G5 . E5 .",
      "F5 . A5 . D6 . C6 B5 A5 - - . D5 . F5 .",
      "G5 . A5 . G5 . F5 . E5 . D5 . B4 . D5 .",
      "E5 . G5 . C6 . B5 A5 G5 - - . E5 . G5 .",
      "A5 - - . G5 . E5 . C6 - - . A5 . C6 .",
      "F5 . . . E5 . . . D5 . E5 . G5 - A5 -",
      "C6 - - . E6 . D6 . C6 . G5 . E5 . G5 .",
    ].join(" "),
  },
  bass: {
    wave: "triangle",
    gain: 0.18,
    notes: [
      "C3 . C4 . C3 . C4 . C3 . C4 . G2 . B2 .",
      "A2 . A3 . A2 . A3 . A2 . A3 . E2 . G2 .",
      "D3 . D4 . D3 . D4 . D3 . D4 . A2 . C3 .",
      "G2 . G3 . G2 . G3 . B2 . B3 . D3 . B2 .",
      "C3 . C4 . C3 . C4 . C3 . C4 . G2 . B2 .",
      "A2 . A3 . A2 . A3 . A2 . A3 . C3 . A2 .",
      "D3 . D4 . D3 . D4 . G2 . G3 . G2 . B2 .",
      "C3 . C4 . C3 . C4 . C3 . C4 . G2 . B2 .",
    ].join(" "),
  },
  pad: { wave: "sine", gain: 0.045, notes: PAD.join(" ") },
  drums: { gain: 0.4, kick: partyDrums("kick"), snare: partyDrums("snare"), hat: partyDrums("hat") },
  unlock: { type: "default" },
};

export const PARTY_END: Track = {
  id: "vacation-party",
  station: STATION,
  bpm: 132,
  lead: { wave: "square", gain: 0.06, vibrato: 6, notes: ["F5 . E5 . D5 . E5 . G5 - - . A5 - - .", "C6 - - - - - - - - - - - - - . ."].join(" ") },
  bass: { wave: "triangle", gain: 0.18, notes: ["D3 . D4 . D3 . D4 . G2 . G3 . G2 . B2 .", "C3 - - - - - - - - - - - - - . ."].join(" ") },
  pad: { wave: "sine", gain: 0.045, notes: ["A4 - - - - - - - B4 - - - - - - .", "E5 - - - - - - - - - - - - - . ."].join(" ") },
  drums: { gain: 0.4, kick: "x...x...x...x...x...............", snare: "....x.......x.xxx...............", hat: `x.x.x.x.x.x.x.x.${SILENT}` },
  unlock: { type: "default" },
};

export const MUSIC_LEVEL = { radio: 0.1, party: 0.1, end: 0.12 };

const OURS = new Set<string>([RADIO_JINGLE.id, PARTY_TUNE.id]);
const TALK_DUCK = 0.35;
const NEAR = 240;
const FAR = 1150;

type Point = { x: number; y: number };
type Loop = { track: Track; level: number; at: Point | null; lead: ParsedNote[]; stepMs: number; length: number };

const looped = (track: Track, level: number, at: Point | null): Loop => {
  const lead = parseNotes(track.lead.notes);
  const steps = Math.max(lead.length, parseNotes(track.bass.notes).length, track.pad ? parseNotes(track.pad.notes).length : 0);
  const stepMs = 60000 / track.bpm / 4;
  return { track, level, at, lead, stepMs, length: steps * stepMs };
};

const onset = (loop: Loop, clock: number) => {
  const step = Math.floor(clock / loop.stepMs);
  for (let k = step; k >= 0; k -= 1) {
    const note = loop.lead[k];
    if (note) return k + note.steps > step ? k : step;
  }
  return step;
};

const reach = (at: Point, hero: Point | null) => {
  if (!hero) return 0;
  const t = Math.min(1, Math.max(0, (Math.hypot(hero.x - at.x, hero.y - at.y) - NEAR) / (FAR - NEAR)));
  return (1 - t) * (1 - t);
};

export class WorldMusic {
  private loop: Loop | null = null;
  private clock = 0;
  private frozen = false;
  private halted = false;
  private quietUntil = 0;
  private retryAt = 0;
  private sent = -1;
  private cue: number | null = null;

  play(track: Track, level: number, at: Point | null = null) {
    this.loop = looped(track, level, at);
    this.clock = 0;
    this.cue = null;
    this.sent = -1;
  }

  finale(track: Track, level: number) {
    this.loop = null;
    const audio = getAudio();
    if (!audio.sfxOn || this.halted) return;
    audio.startMusic(track, { once: true });
    audio.duckMusic(level);
  }

  freeze() {
    this.frozen = true;
    this.cut(0.03);
  }

  thaw() {
    this.frozen = false;
    this.retryAt = 0;
    if (this.loop) this.cue = onset(this.loop, this.clock);
  }

  drop(now: number, ms: number) {
    this.quietUntil = now + ms;
    this.retryAt = 0;
    this.cut(0.06);
  }

  halt(on: boolean) {
    this.halted = on;
    this.retryAt = 0;
    if (on) this.cut(0.12);
  }

  update(now: number, delta: number, hero: Point | null, talking: boolean) {
    const loop = this.loop;
    if (!loop) return;
    if (!this.frozen) this.clock = (this.clock + delta) % loop.length;
    const audio = getAudio();
    const playing = audio.currentTrackId === loop.track.id;
    const near = loop.at ? reach(loop.at, hero) : 1;
    const on = audio.sfxOn && !this.frozen && !this.halted && now >= this.quietUntil && near > (playing ? 0.01 : 0.02);
    if (!on) {
      if (playing) this.cut();
      return;
    }
    const level = loop.level * near * (talking ? TALK_DUCK : 1);
    if (!playing) {
      if (now < this.retryAt) return;
      this.retryAt = now + 1000;
      const cue = this.cue;
      this.cue = null;
      audio.startMusic(loop.track, { at: cue === null ? this.clock : cue * loop.stepMs - 30 });
      if (cue !== null) this.clock = cue * loop.stepMs;
      this.sent = -1;
    }
    if (Math.abs(level - this.sent) > Math.max(0.002, this.sent * 0.04)) {
      audio.duckMusic(level);
      this.sent = level;
    }
  }

  stop() {
    this.loop = null;
    this.cut();
  }

  destroy() {
    this.stop();
  }

  private cut(fade = 0.25) {
    const audio = getAudio();
    const id = audio.currentTrackId;
    if (id && OURS.has(id)) audio.stopMusic(fade);
    this.sent = -1;
  }
}
