import { P } from "@/lib/palette";

type ColorName = keyof typeof P;

export const CSS: Record<ColorName, string> = P;

export const HEX = Object.fromEntries(Object.entries(P).map(([name, value]) => [name, parseInt(value.slice(1), 16)])) as Record<ColorName, number>;
