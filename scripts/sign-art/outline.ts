import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { ENGLISH_ART_TEXT } from "../../src/lib/art/englishArt";

type Font = { upm: number; cap: number; glyphs: Record<string, { a: number; d: string }>; kern: Record<string, number> };

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "src");
const assets = join(here, "..", "..", "public", "assets");
const font = JSON.parse(readFileSync(join(here, "luckiest-guy.json"), "utf8")) as Font;

const SOURCE_CAP = 0.7158;
const CAP = font.cap / font.upm;
const TRACKING = 0.035;
const GROW = 1.22;
const SQUEEZE = 0.88;
const ARROW = { a: 1180, d: "M60 560H600V250L1140 715L600 1180V870H60Z" };
const ROOM: Record<string, number> = { "operation-recess/board-hours": 2.6, "operation-recess/bookcase-mid": 1.5 };
const EN_ROOM = 1.03;
const SIGN_FONT = /Arial Black|--font-luckiest/;
const LAYOUT_ATTRS = new Set(["x", "y", "font-family", "font-size", "font-weight", "text-anchor", "letter-spacing", "textLength", "lengthAdjust", "data-fit", "stroke", "stroke-width", "stroke-linejoin", "paint-order"]);
const TAG = /<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;
const ATTR = /([\w:-]+)="([^"]*)"/g;

const attrs = (raw: string) => Object.fromEntries([...raw.matchAll(ATTR)].map((m) => [m[1], m[2]]));
const num = (v: number) => String(+v.toFixed(2));
const decode = (s: string) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

function glyph(ch: string, file: string) {
  const g = ch === "→" ? ARROW : font.glyphs[ch];
  if (!g) throw new Error(`${file}: no glyph for "${ch}"`);
  return g;
}

function measure(text: string, size: number, file: string) {
  const s = size / font.upm;
  const placed: { ch: string; x: number }[] = [];
  let pen = 0;
  [...text].forEach((ch, i) => {
    if (i > 0) pen += (font.kern[text[i - 1] + ch] ?? 0) * s + TRACKING * size;
    placed.push({ ch, x: pen });
    pen += glyph(ch, file).a * s;
  });
  return { placed, width: pen };
}

function outline(d: string, ox: number, by: number, s: number, sx: number) {
  const out: string[] = [];
  for (const [, cmd, args] of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const n = args.trim() ? args.trim().split(/[\s,]+/).map(Number) : [];
    const X = (v: number) => num(ox + v * s * sx);
    const Y = (v: number) => num(by - v * s);
    if (cmd === "Z") out.push("Z");
    else if (cmd === "H") out.push(`H${X(n[0])}`);
    else if (cmd === "V") out.push(`V${Y(n[0])}`);
    else out.push(cmd + n.map((v, i) => (i % 2 ? Y(v) : X(v))).join(" "));
  }
  return out.join("");
}

function textPath(a: Record<string, string>, inherited: Record<string, string>, source: string, text: string, room: number, file: string) {
  if (!text.trim()) return "";
  const size0 = parseFloat(a["font-size"] ?? inherited["font-size"] ?? "16");
  const anchor = a["text-anchor"] ?? inherited["text-anchor"] ?? "start";
  const fit = a.textLength ?? a["data-fit"];
  const box = (fit ? parseFloat(fit) : measure(source, size0, file).width) * room;
  const natural = measure(text, size0, file).width;
  let k = box / natural;
  let sx = 1;
  if (k >= 1) k = Math.min(GROW, k);
  else {
    sx = Math.max(SQUEEZE, k);
    k /= sx;
  }
  const size = size0 * k;
  const { placed, width } = measure(text, size, file);
  const w = width * sx;
  const x = parseFloat(a.x ?? "0");
  const left = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
  const by = parseFloat(a.y ?? "0") - ((fit ? SOURCE_CAP : CAP) * size0 - CAP * size) / 2;
  const s = size / font.upm;
  const d = placed.map((p) => outline(glyph(p.ch, file).d, left + p.x * sx, by, s, sx)).join("");
  const kept = Object.entries(a).filter(([key]) => !LAYOUT_ATTRS.has(key)).map(([key, v]) => ` ${key}="${v}"`).join("");
  return `<path d="${d}"${kept} stroke="none"/>`;
}

function render(svg: string, lines: string[] | null, room: number, file: string) {
  const stack: Record<string, string>[] = [];
  let out = "";
  let last = 0;
  let index = 0;
  let open: { start: number; attrs: Record<string, string>; inherited: Record<string, string> } | null = null;
  for (const m of svg.matchAll(TAG)) {
    const [whole, closing, name, raw, self] = m;
    const at = m.index!;
    if (name === "text" && !closing) {
      open = { start: at, attrs: attrs(raw), inherited: Object.assign({}, ...stack) };
      continue;
    }
    if (name === "text" && closing && open) {
      const content = decode(svg.slice(open.start, at).replace(/^<text[^>]*>/, ""));
      out += svg.slice(last, open.start) + textPath(open.attrs, open.inherited, content, lines ? lines[index] : content, room, file);
      last = at + whole.length;
      index++;
      open = null;
      continue;
    }
    if (open) throw new Error(`${file}: nested <${name}> inside <text>`);
    if (self) continue;
    if (closing) stack.pop();
    else stack.push(attrs(raw));
  }
  if (lines && index !== lines.length) throw new Error(`${file}: ${index} texts, ${lines.length} lines`);
  return out + svg.slice(last);
}

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? sources(path) : entry.endsWith(".svg") ? [path] : [];
  });
}

function publish(name: string, svg: string) {
  mkdirSync(dirname(join(assets, name)), { recursive: true });
  writeFileSync(join(assets, `${name}.svg`), render(svg, null, 1, name));
  const english = ENGLISH_ART_TEXT[name];
  if (!english) return 1;
  writeFileSync(join(assets, `${name}-en.svg`), render(svg, english, ROOM[name] ?? EN_ROOM, `${name}-en`));
  return 2;
}

export function outlineText(svg: string, file: string) {
  return render(svg, null, 1, file);
}

export function isSignArt(svg: string) {
  if (!svg.includes("<text")) return false;
  const fonts = [...svg.matchAll(/font-family(?:="|:)([^";]*)/g)].map((m) => m[1]);
  const signs = fonts.filter((f) => SIGN_FONT.test(f));
  if (signs.length && signs.length !== fonts.length) throw new Error(`mixed fonts: ${fonts.join(" | ")}`);
  return signs.length > 0;
}

export function writeArt(path: string, svg: string) {
  const name = relative(assets, path).replace(/\.svg$/, "");
  if (name.startsWith("..") || !isSignArt(svg)) return writeFileSync(path, svg);
  const source = join(src, `${name}.svg`);
  mkdirSync(dirname(source), { recursive: true });
  writeFileSync(source, svg);
  publish(name, svg);
}

export function buildAll() {
  let written = 0;
  for (const path of sources(src)) written += publish(relative(src, path).replace(/\.svg$/, ""), readFileSync(path, "utf8"));
  console.log(`${written} sign-art files in public/assets`);
}
