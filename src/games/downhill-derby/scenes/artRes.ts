export const SAMPLE_RES = 1.5;

export const ART_RES: Record<string, number> = { "a-guindaste": 1, "a-campinho": 1, "a-antena-404": 1 };

export function resOf(key: string) {
  return ART_RES[key] ?? SAMPLE_RES;
}
