import sharp, { type OverlayOptions } from "sharp";
import { existsSync } from "node:fs";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { basename, isAbsolute, resolve } from "node:path";
import type * as Shared from "./tapes.mts";

const { HERE, option, positionals } = (await import(new URL("./tapes.mts", import.meta.url).href)) as typeof Shared;

const [leftArg = "baseline-shots", rightArg = "candidate-shots"] = positionals(["tolerance", "threshold", "out", "tile", "ignore"]);
const tolerance = Number(option("tolerance", "6"));
const threshold = Number(option("threshold", "0.3"));
const tile = Number(option("tile", "560"));
const ignore = option("ignore", "") ? new RegExp(option("ignore", "")) : null;

function shotsDir(arg: string) {
  const direct = isAbsolute(arg) ? arg : resolve(process.cwd(), arg);
  for (const candidate of [resolve(HERE, "out", arg, "shots"), resolve(direct, "shots"), direct]) {
    if (existsSync(candidate) && !existsSync(resolve(candidate, "shots"))) return candidate;
  }
  throw new Error(`no shots folder for ${arg}`);
}

const leftDir = shotsDir(leftArg);
const rightDir = shotsDir(rightArg);
const label = (arg: string) => basename(arg.replace(/\/shots\/?$/, "").replace(/\/$/, ""));
const outDir = resolve(HERE, "out", option("out", `shots-${label(leftArg)}-vs-${label(rightArg)}`));

type Image = { data: Buffer; width: number; height: number };
type Row = { tape: string; image: string; status: "identical" | "minor" | "differs" | "missing" | "ignored"; percent: number; changed: number; size: string; note: string };

async function load(file: string): Promise<Image> {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

function diff(a: Image, b: Image) {
  const n = a.width * a.height;
  const mask = new Uint8Array(n);
  let changed = 0;
  const x = a.data;
  const y = b.data;
  for (let i = 0, p = 0; i < n; i += 1, p += 4) {
    if (Math.abs(x[p] - y[p]) > tolerance || Math.abs(x[p + 1] - y[p + 1]) > tolerance || Math.abs(x[p + 2] - y[p + 2]) > tolerance || Math.abs(x[p + 3] - y[p + 3]) > tolerance) {
      mask[i] = 1;
      changed += 1;
    }
  }
  return { mask, changed, percent: (changed / n) * 100 };
}

function dilate(mask: Uint8Array, width: number, height: number, radius: number) {
  if (radius <= 0) return mask;
  const out = new Uint8Array(mask.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!mask[y * width + x]) continue;
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(width - 1, x + radius) + 1;
      for (let yy = Math.max(0, y - radius); yy <= Math.min(height - 1, y + radius); yy += 1) out.fill(1, yy * width + x0, yy * width + x1);
    }
  }
  return out;
}

function highlight(base: Image, mask: Uint8Array) {
  const out = Buffer.alloc(base.width * base.height * 4);
  const d = base.data;
  for (let i = 0, p = 0; i < mask.length; i += 1, p += 4) {
    if (mask[i]) {
      out[p] = 255;
      out[p + 1] = 0;
      out[p + 2] = 200;
    } else {
      const g = Math.round((d[p] * 0.3 + d[p + 1] * 0.59 + d[p + 2] * 0.11) * 0.35 + 150);
      out[p] = g;
      out[p + 1] = g;
      out[p + 2] = g;
    }
    out[p + 3] = 255;
  }
  return out;
}

const escapeXml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function textSvg(width: number, height: number, lines: { x: number; text: string; color?: string }[], size = 18) {
  const body = lines.map((l) => `<text x="${l.x}" y="${Math.round(height * 0.68)}" font-family="Helvetica, Arial, sans-serif" font-size="${size}" fill="${l.color ?? "#f4f1ea"}">${escapeXml(l.text)}</text>`).join("");
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`);
}

async function tileOf(raw: Buffer, width: number, height: number, tw: number, th: number) {
  return sharp(raw, { raw: { width, height, channels: 4 } }).resize(tw, th, { fit: "fill" }).png().toBuffer();
}

type Pair = { image: string; left: Image; right: Image; mask: Uint8Array | null; row: Row };

async function sheet(tape: string, pairs: Pair[]) {
  if (!pairs.length) return null;
  const gap = 12;
  const header = 44;
  const caption = 30;
  const sized = pairs.map((pair) => {
    const scale = Math.min(tile / pair.left.width, tile / pair.left.height, 1);
    return { pair, scale, tw: Math.round(pair.left.width * scale), th: Math.round(pair.left.height * scale) };
  });
  const width = Math.max(900, ...sized.map((s) => gap + (s.tw + gap) * 3));
  const height = header + sized.reduce((sum, s) => sum + caption + s.th + gap, 0) + gap;
  const layers: OverlayOptions[] = [{ input: textSvg(width, header, [{ x: gap, text: `${tape}   left: ${label(leftArg)}   right: ${label(rightArg)}   diff: magenta = changed (tolerance ${tolerance})` }], 18), left: 0, top: 0 }];
  let top = header;
  for (const { pair, scale, tw, th } of sized) {
    const { row } = pair;
    const color = row.status === "identical" ? "#7ddc8f" : row.status === "minor" ? "#ffd166" : row.status === "ignored" ? "#9a93a8" : "#ff5c8a";
    layers.push({ input: textSvg(width, caption, [{ x: gap, text: `${row.image}  ${row.status}  ${row.percent.toFixed(3)}% changed  ${row.note}`, color }], 16), left: 0, top });
    top += caption;
    const same = pair.right.width === pair.left.width && pair.right.height === pair.left.height;
    const radius = Math.max(0, Math.ceil(1 / scale) - 1);
    const mask = pair.mask ? dilate(pair.mask, pair.left.width, pair.left.height, radius) : new Uint8Array(pair.left.width * pair.left.height).fill(1);
    const tiles = [
      await tileOf(pair.left.data, pair.left.width, pair.left.height, tw, th),
      await tileOf(pair.right.data, pair.right.width, pair.right.height, tw, th),
      await tileOf(highlight(same ? pair.right : pair.left, mask), pair.left.width, pair.left.height, tw, th),
    ];
    tiles.forEach((input, i) => layers.push({ input, left: gap + i * (tw + gap), top }));
    top += th + gap;
  }
  const file = resolve(outDir, `${tape}.png`);
  await sharp({ create: { width, height, channels: 4, background: { r: 28, g: 22, b: 40, alpha: 1 } } }).composite(layers).png().toFile(file);
  return file;
}

async function listDirs(root: string) {
  return (await readdir(root, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name);
}

async function listPngs(root: string) {
  return existsSync(root) ? (await readdir(root)).filter((f) => f.endsWith(".png")).sort() : [];
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const tapes = [...new Set([...(await listDirs(leftDir)), ...(await listDirs(rightDir))])].sort();
  const rows: Row[] = [];
  const sheets: string[] = [];
  for (const tape of tapes) {
    const a = await listPngs(resolve(leftDir, tape));
    const b = await listPngs(resolve(rightDir, tape));
    const pairs: Pair[] = [];
    for (const image of [...new Set([...a, ...b])].sort()) {
      if (!a.includes(image) || !b.includes(image)) {
        rows.push({ tape, image, status: "missing", percent: 100, changed: 0, size: "", note: `only in ${a.includes(image) ? "left" : "right"}` });
        continue;
      }
      const left = await load(resolve(leftDir, tape, image));
      const right = await load(resolve(rightDir, tape, image));
      const size = `${left.width}x${left.height}`;
      if (left.width !== right.width || left.height !== right.height) {
        const row: Row = { tape, image, status: "differs", percent: 100, changed: left.width * left.height, size, note: `size ${size} vs ${right.width}x${right.height}` };
        rows.push(row);
        pairs.push({ image, left, right, mask: null, row });
        continue;
      }
      const d = diff(left, right);
      const status = ignore && ignore.test(image) ? "ignored" : d.changed === 0 ? "identical" : d.percent < threshold ? "minor" : "differs";
      const row: Row = { tape, image, status, percent: d.percent, changed: d.changed, size, note: "" };
      rows.push(row);
      pairs.push({ image, left, right, mask: d.mask, row });
    }
    const file = await sheet(tape, pairs);
    if (file) sheets.push(file);
  }
  const width = Math.max(...rows.map((r) => `${r.tape}/${r.image}`.length), 10);
  const lines = rows.map((r) => `${`${r.tape}/${r.image}`.padEnd(width)}  ${r.status.padEnd(9)}  ${r.percent.toFixed(3).padStart(8)}%  ${r.size}${r.note ? `  ${r.note}` : ""}`);
  const count = (status: Row["status"]) => rows.filter((r) => r.status === status).length;
  const summary = [
    `left  ${leftDir}`,
    `right ${rightDir}`,
    `tolerance ${tolerance} per channel, minor below ${threshold}% changed pixels`,
    ...lines,
    `identical ${count("identical")}, <${threshold}% ${count("minor")}, differs ${count("differs")}, missing ${count("missing")}${ignore ? `, ignored ${count("ignored")} (${ignore})` : ""} (${rows.length} images, ${tapes.length} tapes)`,
    `sheets in ${outDir}`,
  ].join("\n");
  console.log(summary);
  await writeFile(resolve(outDir, "summary.txt"), `${summary}\n`);
  await writeFile(resolve(outDir, "summary.json"), JSON.stringify({ left: leftDir, right: rightDir, tolerance, threshold, rows, sheets }, null, 2));
  process.exit(count("differs") || count("missing") ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
