import type { SoundRecipe } from "@/lib/audio/types";

export const LUNCH_SFX = {
  throw: {
    layers: [
      { kind: "noise", duration: 0.18, gain: 0.12, attack: 0.01, filter: { type: "bandpass", from: 700, to: 2600, q: 1.2 } },
      { kind: "tone", wave: "sine", from: 320, to: 620, duration: 0.1, gain: 0.08 },
    ],
  },
  splat: {
    layers: [
      { kind: "noise", duration: 0.28, gain: 0.26, attack: 0.005, filter: { type: "lowpass", from: 2200, to: 260 } },
      { kind: "tone", wave: "sine", from: 220, to: 70, duration: 0.2, gain: 0.2 },
    ],
  },
  hit: {
    layers: [
      { kind: "noise", duration: 0.2, gain: 0.22, filter: { type: "lowpass", from: 1800, to: 300 } },
      { kind: "tone", wave: "triangle", from: 520, to: 260, duration: 0.16, gain: 0.16 },
      { kind: "tone", wave: "pulse", from: 988, duration: 0.07, delay: 0.08, gain: 0.08 },
      { kind: "tone", wave: "pulse", from: 1319, duration: 0.12, delay: 0.14, gain: 0.08 },
    ],
  },
  bonk: {
    layers: [
      { kind: "tone", wave: "triangle", from: 300, to: 140, duration: 0.18, gain: 0.2 },
      { kind: "noise", duration: 0.08, gain: 0.1, filter: { type: "bandpass", from: 1200, q: 2 } },
    ],
  },
  windup: {
    layers: [{ kind: "tone", wave: "sine", from: 500, to: 1200, duration: 0.45, gain: 0.07, glide: "linear", vibrato: { rate: 14, depth: 14 } }],
  },
  incoming: {
    layers: [{ kind: "tone", wave: "sine", from: 1400, to: 500, duration: 0.6, gain: 0.08, glide: "linear" }],
  },
  duck: {
    layers: [{ kind: "noise", duration: 0.14, gain: 0.08, filter: { type: "lowpass", from: 1600, to: 400 } }],
  },
  catch: {
    layers: [
      { kind: "tone", wave: "triangle", from: 520, to: 1040, duration: 0.09, gain: 0.12, glide: "linear" },
      { kind: "noise", duration: 0.06, gain: 0.1, filter: { type: "bandpass", from: 1600, q: 1.5 } },
      { kind: "tone", wave: "pulse", from: 1319, duration: 0.08, delay: 0.08, gain: 0.07 },
    ],
  },
  slip: {
    layers: [
      { kind: "tone", wave: "sine", from: 380, to: 1500, duration: 0.2, gain: 0.08, glide: "linear" },
      { kind: "tone", wave: "triangle", from: 240, to: 90, duration: 0.18, delay: 0.2, gain: 0.18 },
      { kind: "noise", duration: 0.1, delay: 0.2, gain: 0.1, filter: { type: "lowpass", from: 1400, to: 300 } },
    ],
  },
  reload: {
    layers: [
      { kind: "tone", wave: "sine", from: 420, to: 760, duration: 0.07, gain: 0.12 },
      { kind: "noise", duration: 0.04, gain: 0.05, filter: { type: "highpass", from: 2400 } },
    ],
  },
  empty: {
    layers: [
      { kind: "tone", wave: "square", from: 220, to: 180, duration: 0.08, gain: 0.05, filter: { type: "lowpass", frequency: 900 } },
      { kind: "tone", wave: "square", from: 180, to: 150, duration: 0.1, delay: 0.09, gain: 0.05, filter: { type: "lowpass", frequency: 900 } },
    ],
  },
  phew: {
    layers: [{ kind: "noise", duration: 0.35, gain: 0.1, attack: 0.05, filter: { type: "bandpass", from: 1800, to: 500, q: 0.9 } }],
  },
  ouch: {
    layers: [
      { kind: "tone", wave: "sawtooth", from: 260, to: 120, duration: 0.4, gain: 0.08, filter: { type: "lowpass", frequency: 1200 }, vibrato: { rate: 9, depth: 10 } },
      { kind: "noise", duration: 0.3, gain: 0.18, filter: { type: "lowpass", from: 1600, to: 200 } },
    ],
  },
  honk: {
    layers: [
      { kind: "tone", wave: "square", from: 660, to: 560, duration: 0.14, gain: 0.07, filter: { type: "lowpass", frequency: 1800 } },
      { kind: "tone", wave: "square", from: 560, to: 420, duration: 0.2, delay: 0.15, gain: 0.07, filter: { type: "lowpass", frequency: 1800 } },
    ],
  },
  combo: {
    layers: [
      { kind: "tone", wave: "pulse", from: 784, duration: 0.06, gain: 0.08 },
      { kind: "tone", wave: "pulse", from: 988, duration: 0.06, delay: 0.06, gain: 0.08 },
      { kind: "tone", wave: "pulse", from: 1319, duration: 0.12, delay: 0.12, gain: 0.08 },
    ],
  },
  beep: {
    layers: [{ kind: "tone", wave: "pulse", from: 880, duration: 0.09, gain: 0.08 }],
  },
  go: {
    layers: [
      { kind: "tone", wave: "pulse", from: 523, duration: 0.08, gain: 0.1 },
      { kind: "tone", wave: "pulse", from: 784, duration: 0.08, delay: 0.08, gain: 0.1 },
      { kind: "tone", wave: "pulse", from: 1047, duration: 0.2, delay: 0.16, gain: 0.1 },
    ],
  },
  tick: {
    layers: [{ kind: "tone", wave: "square", from: 1500, duration: 0.03, gain: 0.04, filter: { type: "highpass", frequency: 900 } }],
  },
  bell: {
    layers: [
      { kind: "tone", wave: "square", from: 1180, duration: 1.1, gain: 0.06, vibrato: { rate: 34, depth: 60 }, filter: { type: "bandpass", frequency: 2000, q: 2 } },
      { kind: "tone", wave: "sine", from: 2360, duration: 1.1, gain: 0.05, vibrato: { rate: 34, depth: 90 } },
      { kind: "noise", duration: 1.1, gain: 0.04, filter: { type: "bandpass", from: 3000, q: 4 } },
    ],
  },
  lose: {
    layers: [
      { kind: "tone", wave: "sine", from: 900, to: 200, duration: 0.8, gain: 0.14, glide: "linear", vibrato: { rate: 6, depth: 12 } },
      { kind: "noise", duration: 0.4, delay: 0.7, gain: 0.18, filter: { type: "lowpass", from: 1400, to: 200 } },
    ],
  },
  clang: {
    layers: [
      { kind: "tone", wave: "square", from: 1480, to: 1400, duration: 0.16, gain: 0.05, filter: { type: "bandpass", frequency: 2600, q: 3 } },
      { kind: "tone", wave: "triangle", from: 2210, duration: 0.3, gain: 0.06, vibrato: { rate: 40, depth: 30 } },
      { kind: "noise", duration: 0.08, gain: 0.08, filter: { type: "highpass", from: 3500 } },
    ],
  },
  plop: {
    layers: [
      { kind: "tone", wave: "sine", from: 640, to: 160, duration: 0.18, gain: 0.18, glide: "exp" },
      { kind: "noise", duration: 0.2, gain: 0.14, delay: 0.04, filter: { type: "lowpass", from: 1400, to: 250 } },
      { kind: "tone", wave: "triangle", from: 880, to: 990, duration: 0.08, delay: 0.22, gain: 0.07 },
      { kind: "tone", wave: "triangle", from: 1175, to: 1320, duration: 0.14, delay: 0.3, gain: 0.07 },
    ],
  },
  laugh: {
    layers: [
      { kind: "tone", wave: "square", from: 520, to: 440, duration: 0.07, gain: 0.04, filter: { type: "lowpass", frequency: 1400 } },
      { kind: "tone", wave: "square", from: 540, to: 450, duration: 0.07, delay: 0.1, gain: 0.04, filter: { type: "lowpass", frequency: 1400 } },
      { kind: "tone", wave: "square", from: 560, to: 460, duration: 0.09, delay: 0.2, gain: 0.04, filter: { type: "lowpass", frequency: 1400 } },
    ],
  },
  crowd: {
    layers: [
      { kind: "noise", duration: 1.1, gain: 0.12, attack: 0.15, filter: { type: "bandpass", from: 500, to: 900, q: 0.8 } },
      { kind: "tone", wave: "sawtooth", from: 220, to: 300, duration: 0.5, gain: 0.03, vibrato: { rate: 11, depth: 25 }, filter: { type: "lowpass", frequency: 900 } },
      { kind: "tone", wave: "pulse", from: 659, duration: 0.08, delay: 0.1, gain: 0.07 },
      { kind: "tone", wave: "pulse", from: 784, duration: 0.08, delay: 0.2, gain: 0.07 },
      { kind: "tone", wave: "pulse", from: 659, duration: 0.08, delay: 0.3, gain: 0.07 },
      { kind: "tone", wave: "pulse", from: 988, duration: 0.14, delay: 0.4, gain: 0.07 },
    ],
  },
  seek: {
    layers: [
      { kind: "tone", wave: "triangle", from: 392, to: 370, duration: 0.14, gain: 0.1, glide: "linear" },
      { kind: "tone", wave: "triangle", from: 440, to: 660, duration: 0.26, delay: 0.18, gain: 0.1, glide: "linear" },
    ],
  },
  lob: {
    layers: [
      { kind: "tone", wave: "sine", from: 420, to: 1650, duration: 0.6, gain: 0.09, glide: "linear", vibrato: { rate: 9, depth: 14 } },
      { kind: "noise", duration: 0.16, gain: 0.08, filter: { type: "bandpass", from: 700, to: 2200, q: 1.2 } },
    ],
  },
  chute: {
    layers: [
      { kind: "noise", duration: 0.2, gain: 0.2, attack: 0.01, filter: { type: "lowpass", from: 2600, to: 500 } },
      { kind: "tone", wave: "sine", from: 1500, to: 560, duration: 0.85, delay: 0.1, gain: 0.07, glide: "linear", vibrato: { rate: 5, depth: 45 } },
    ],
  },
  gasp: {
    layers: [
      { kind: "noise", duration: 0.5, gain: 0.14, attack: 0.04, filter: { type: "bandpass", from: 620, to: 1250, q: 1.4 } },
      { kind: "tone", wave: "sawtooth", from: 230, to: 330, duration: 0.42, gain: 0.04, glide: "linear", filter: { type: "lowpass", frequency: 900 } },
      { kind: "tone", wave: "square", from: 660, to: 470, duration: 0.2, delay: 0.34, gain: 0.06, filter: { type: "lowpass", frequency: 1700 } },
    ],
  },
  nibble: {
    layers: [
      { kind: "noise", duration: 0.07, gain: 0.16, filter: { type: "bandpass", from: 1500, to: 700, q: 1.6 } },
      { kind: "noise", duration: 0.07, delay: 0.13, gain: 0.13, filter: { type: "bandpass", from: 1300, to: 600, q: 1.6 } },
      { kind: "tone", wave: "sine", from: 300, to: 210, duration: 0.12, delay: 0.24, gain: 0.1 },
    ],
  },
  whistle: {
    layers: [
      { kind: "tone", wave: "sine", from: 2700, duration: 0.18, gain: 0.07, vibrato: { rate: 32, depth: 140 } },
      { kind: "tone", wave: "sine", from: 2750, duration: 0.55, delay: 0.24, gain: 0.08, vibrato: { rate: 32, depth: 160 } },
      { kind: "noise", duration: 0.75, gain: 0.03, filter: { type: "bandpass", from: 2800, q: 6 } },
    ],
  },
} satisfies Record<string, SoundRecipe>;

export type LunchSfx = keyof typeof LUNCH_SFX;
