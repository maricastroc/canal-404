import { P } from "@/lib/palette";

export type Pt = { x: number; y: number };

export const castInk = { stroke: P.ink, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
