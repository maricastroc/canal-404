import font from "./glyphs.json";

type Glyph = { a: number; d: string };

const GLYPHS = font.glyphs as Record<string, Glyph>;
const KERN = font.kern as Record<string, number>;
const TRACKING = 0.035;

const num = (v: number) => String(Math.round(v * 10) / 10);

function glyphs(text: string) {
  return [...text.toLocaleUpperCase("pt-BR")].filter((ch) => GLYPHS[ch]);
}

export function measure(text: string, size: number) {
  const s = size / font.upm;
  const chars = glyphs(text);
  return chars.reduce((pen, ch, i) => pen + GLYPHS[ch].a * s + (i > 0 ? (KERN[chars[i - 1] + ch] ?? 0) * s + TRACKING * size : 0), 0);
}

function outline(d: string, ox: number, by: number, s: number) {
  const out: string[] = [];
  for (const [, cmd, args] of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const n = args.trim() ? args.trim().split(/[\s,]+/).map(Number) : [];
    if (cmd === "Z") out.push("Z");
    else if (cmd === "H") out.push(`H${num(ox + n[0] * s)}`);
    else if (cmd === "V") out.push(`V${num(by - n[0] * s)}`);
    else out.push(cmd + n.map((v, i) => num(i % 2 ? by - v * s : ox + v * s)).join(" "));
  }
  return out.join("");
}

export function textPath(text: string, centerX: number, baseline: number, size: number) {
  const s = size / font.upm;
  const chars = glyphs(text);
  let pen = centerX - measure(text, size) / 2;
  return chars
    .map((ch, i) => {
      if (i > 0) pen += (KERN[chars[i - 1] + ch] ?? 0) * s + TRACKING * size;
      const d = outline(GLYPHS[ch].d, pen, baseline, s);
      pen += GLYPHS[ch].a * s;
      return d;
    })
    .join("");
}

export function fitSize(text: string, size: number, maxWidth: number, minSize: number) {
  const width = measure(text, size);
  return width <= maxWidth ? size : Math.max(minSize, Math.floor((size * maxWidth) / width));
}

export function capHeight(size: number) {
  return (font.cap / font.upm) * size;
}
