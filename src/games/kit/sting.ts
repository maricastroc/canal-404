import { getAudio } from "@/lib/audio/engine";
import type { Track, TrackId } from "@/lib/audio/tracks";

const SILENT = "................";

export type StingDrums = { kick: string[]; snare: string[]; hat: string[] };

export type StingNotes = { bpm: number; lead: string[]; bass: string[]; pad?: string[]; vibrato?: number; drums?: StingDrums };

export function stingTrack(id: TrackId, station: string, notes: StingNotes): Track {
  const drums = notes.drums;
  return {
    id,
    station,
    bpm: notes.bpm,
    lead: { wave: "pulse", gain: 0.09, notes: notes.lead.join(" "), vibrato: notes.vibrato },
    bass: { wave: "triangle", gain: 0.2, notes: notes.bass.join(" ") },
    pad: notes.pad ? { wave: "sine", gain: 0.05, notes: notes.pad.join(" ") } : undefined,
    drums: drums ? { gain: 0.4, kick: drums.kick.join(""), snare: drums.snare.join(""), hat: drums.hat.join("") } : { gain: 0.4, kick: "x.......x.......", snare: SILENT, hat: SILENT },
    unlock: { type: "default" },
  };
}

type Playing = { track: Track; once: boolean; level: number; startedAt: number };

export class StingPlayer {
  private off: (() => void) | null;
  private looped: { track: Track; level: number } | null = null;
  private playing: Playing | null = null;
  private held: (Playing & { at: number }) | null = null;

  constructor(
    private id: TrackId,
    private level = 0.7,
  ) {
    this.off = getAudio().subscribe(() => {
      const audio = getAudio();
      if (!audio.sfxOn) {
        if (this.ours()) audio.stopMusic();
        return;
      }
      if (this.looped && !this.held && !audio.musicPlaying) this.start(this.looped.track, false, this.looped.level);
    });
  }

  play(track: Track) {
    this.looped = null;
    this.start(track, true, this.level);
  }

  loop(track: Track, level = this.level) {
    this.looped = { track, level };
    this.start(track, false, level);
  }

  stop() {
    this.looped = null;
    this.playing = null;
    this.held = null;
    if (this.ours()) getAudio().stopMusic();
  }

  hold() {
    const playing = this.playing;
    if (!playing || this.held || !this.ours()) return;
    this.held = { ...playing, at: performance.now() - playing.startedAt };
    getAudio().stopMusic(0.08);
  }

  release() {
    const held = this.held;
    this.held = null;
    if (!held) return;
    const audio = getAudio();
    if (!audio.sfxOn) return;
    audio.startMusic(held.track, { once: held.once, at: held.at });
    audio.duckMusic(held.level);
    this.playing = { track: held.track, once: held.once, level: held.level, startedAt: performance.now() - held.at };
  }

  private start(track: Track, once: boolean, level: number) {
    const audio = getAudio();
    if (!audio.sfxOn) return;
    audio.startMusic(track, { once });
    audio.duckMusic(level);
    this.playing = { track, once, level, startedAt: performance.now() };
  }

  destroy() {
    this.stop();
    this.off?.();
    this.off = null;
  }

  private ours() {
    return getAudio().currentTrackId === this.id;
  }
}
