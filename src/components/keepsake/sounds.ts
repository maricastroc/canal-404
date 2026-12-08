import type { SoundRecipe } from "@/lib/audio/types";

const bell = (from: number, delay: number, duration: number, gain: number) => [
  { kind: "tone" as const, wave: "sine" as const, from, delay, duration, gain },
  { kind: "tone" as const, wave: "sine" as const, from: from * 2.76, delay, duration: 0.25, gain: gain * 0.28 },
];

const shake = (delay: number, gain: number, from: number) => ({ kind: "noise" as const, delay, duration: 0.08, gain, filter: { type: "bandpass" as const, from, q: 1.4 } });

export const KEEPSAKE_SFX = {
  unlock: {
    layers: [
      ...[0, 0.055, 0.11, 0.165, 0.22].map((d, i) => shake(d, i % 2 ? 0.05 : 0.08, i % 2 ? 6800 : 5600)),
      ...bell(784, 0.12, 0.7, 0.11),
      ...bell(988, 0.21, 0.7, 0.11),
      ...bell(1175, 0.3, 0.8, 0.11),
      ...bell(1568, 0.39, 1.1, 0.12),
      { kind: "tone", wave: "triangle", from: 392, delay: 0.39, duration: 0.7, gain: 0.07 },
      { kind: "tone", wave: "triangle", from: 587, delay: 0.39, duration: 0.7, gain: 0.05 },
      { kind: "noise", delay: 0.39, duration: 0.35, gain: 0.035, filter: { type: "highpass", from: 6000 } },
    ],
  },
  updated: {
    layers: [shake(0, 0.06, 6200), shake(0.06, 0.06, 6200), ...bell(1175, 0.08, 0.6, 0.1), ...bell(1568, 0.18, 0.9, 0.1)],
  },
  reveal: {
    layers: [
      { kind: "noise", duration: 0.3, gain: 0.07, filter: { type: "bandpass", from: 600, to: 2800, q: 1.1 } },
      { kind: "tone", wave: "triangle", from: 520, to: 820, delay: 0.2, duration: 0.11, gain: 0.06 },
      ...bell(1568, 0.32, 0.7, 0.08),
    ],
  },
  saved: {
    layers: [
      { kind: "tone", wave: "square", from: 660, duration: 0.07, gain: 0.04, filter: { type: "lowpass", frequency: 2400 } },
      { kind: "tone", wave: "square", from: 990, delay: 0.07, duration: 0.13, gain: 0.04, filter: { type: "lowpass", frequency: 2400 } },
    ],
  },
} satisfies Record<string, SoundRecipe>;
