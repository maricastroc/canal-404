import { readFileSync } from "node:fs";
import { join } from "node:path";

const INK = "#1d1830";
const KINDS = ["cap", "speedy", "big"] as const;
const LOOKS = [1, 2, 3, 4];
const GLUTTON = "cap-3";

const HAND = /<g stroke="#1d1830" stroke-width="3\.36" stroke-linejoin="round"><path d="M(?:30|134) 248[\s\S]*?<\/g>/g;
const RAISED = /<path d="M150 196 Q196 160 180 92"[^>]*\/><path d="M150 196 Q196 160 180 92"[^>]*\/><circle cx="180" cy="86"[^>]*\/>/;
const BODY = /<path d="M18 250[^>]*fill="(#[0-9a-f]+)"[^>]*\/><path d="M150 184[^>]*fill="(#[0-9a-f]+)"\/>/;
const HOOD = /<path d="M58 176 Q100 210 142 176[^>]*\/>/;

type Parts = { shirt: string; shade: string; skin: string; body: string; hood: string; head: string };

function need(match: RegExpMatchArray | null, what: string) {
  if (!match) throw new Error(`Rival art without ${what}`);
  return match;
}

function read(dir: string, look: string, pose: string): Parts {
  const art = readFileSync(join(dir, `rival-${look}-${pose}.svg`), "utf8").replace(/^<svg[^>]*>\s*/, "").replace(/\s*<\/svg>\s*$/, "");
  const [body, shirt, shade] = need(art.match(BODY), "a body");
  const skin = need(art.match(/<path d="M84 150[^>]*fill="(#[0-9a-f]+)"/), "a neck")[1];
  const hood = art.match(HOOD)?.[0] ?? "";
  const head = art.replace(BODY, "").replace(HOOD, "").replace(RAISED, "").replace(HAND, "");
  return { shirt, shade, skin, body, hood, head };
}

const page = (w: number, h: number, art: string, x = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} 0 ${w} ${h}" width="${w}" height="${h}">\n${art}\n</svg>\n`;

const sleeve = (d: string, color: string) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="20.4" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;

const fist = (x: number, y: number, skin: string, r = 14) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${skin}" stroke="${INK}" stroke-width="4.2"/>`;

const tableHand = (skin: string) =>
  `<g stroke="${INK}" stroke-width="3.36" stroke-linejoin="round"><path d="M134 248 Q132 224 152 224 Q172 224 170 248 Z" fill="${skin}"/><path d="M144 226 L144 238 M156 225 L156 238" fill="none" stroke-width="2.52"/></g>`;

const raisedRight = (p: Parts) => sleeve("M150 196 Q196 160 180 92", p.shirt) + fist(180, 86, p.skin);

const raisedLeft = (p: Parts) => sleeve("M50 196 Q4 160 20 92", p.shirt) + fist(20, 86, p.skin);

function lookLeft(head: string) {
  return head
    .replace(/<circle cx="82" cy="114"/, '<circle cx="73" cy="113"')
    .replace(/<circle cx="126" cy="114"/, '<circle cx="117" cy="113"')
    .replace(/<circle cx="84" cy="111"/, '<circle cx="75" cy="110"')
    .replace(/<circle cx="128" cy="111"/, '<circle cx="119" cy="110"');
}

function search(dir: string, look: string) {
  const p = read(dir, look, "windup");
  const visor = `${sleeve("M50 198 Q2 160 30 106", p.shirt)}<g transform="rotate(-14 58 88)" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><path d="M22 92 Q22 78 38 78 L80 79 Q92 82 90 89 Q88 95 78 95 L38 100 Q24 101 22 92 Z" fill="${p.skin}" stroke-width="4.2"/><path d="M60 86 L84 86" fill="none" stroke-width="2.52"/></g>`;
  return page(200, 250, p.body + p.hood + lookLeft(p.head) + visor + raisedRight(p));
}

function double(dir: string, look: string) {
  const p = read(dir, look, "windup");
  return page(200, 250, p.body + p.hood + p.head + raisedLeft(p) + raisedRight(p));
}

const PUDDING = {
  whole: `<path d="M10 54 L18 18 Q38 8 58 18 L66 54 Q38 62 10 54 Z" fill="#ffe39a" stroke-width="5"/><path d="M18 18 Q38 8 58 18 L60 28 Q54 36 50 28 Q46 40 40 30 Q32 40 28 28 Q22 36 16 28 Z" fill="#b5652e" stroke-width="4"/><path d="M22 44 Q26 50 34 50" fill="none" stroke="#fff3c4" stroke-width="4"/>`,
  bitten: `<path d="M10 54 L15 32 Q20 24 26 30 Q30 18 39 25 Q46 16 51 27 Q58 24 61 34 L66 54 Q38 62 10 54 Z" fill="#ffe39a" stroke-width="5"/><path d="M15 34 Q20 25 26 31 Q22 40 15 38 Z M61 34 Q58 25 51 28 Q54 38 62 38 Z" fill="#b5652e" stroke-width="4"/><path d="M22 47 Q26 52 34 52" fill="none" stroke="#fff3c4" stroke-width="4"/>`,
};

const meal = (art: string) => `<g transform="translate(62 138)" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">${art}</g>`;

const holding = (p: Parts) => sleeve("M38 226 Q34 196 58 186", p.shirt) + fist(66, 182, p.skin, 13) + sleeve("M162 226 Q166 196 142 186", p.shirt) + fist(134, 182, p.skin, 13);

function lookDown(head: string) {
  return head
    .replace(/<circle cx="82" cy="114"/, '<circle cx="81" cy="118"')
    .replace(/<circle cx="126" cy="114"/, '<circle cx="119" cy="118"')
    .replace(/<circle cx="84" cy="111"/, '<circle cx="83" cy="115"')
    .replace(/<circle cx="128" cy="111"/, '<circle cx="121" cy="115"')
    .replace(/<path d="M64 94 L90 102 M110 102 L136 94"/, '<path d="M64 94 Q76 86 90 91 M110 91 Q124 86 136 94" fill="none"');
}

const cheeks = (skin: string) =>
  `<path d="M54 136 Q50 158 74 156 Q88 152 84 136 Q68 126 54 136 Z M146 136 Q150 158 126 156 Q112 152 116 136 Q132 126 146 136 Z" fill="${skin}"/><path d="M53 132 Q50 157 74 157 M147 132 Q150 157 126 157" fill="none" stroke="${INK}" stroke-width="3.36" stroke-linecap="round"/>`;

const crumbs = (dots: [number, number, number][]) => `<g fill="#ffe39a" stroke="${INK}" stroke-width="2.1">${dots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`;

function eating(dir: string) {
  const up = read(dir, GLUTTON, "up");
  const happy = read(dir, GLUTTON, "laugh");
  const smile = happy.head.slice(0, happy.head.indexOf('<path d="M76 132 Q100 170'));
  const full = `${cheeks(happy.skin)}<path d="M88 144 Q100 153 112 144" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/><path d="M86 150 Q92 156 98 152 M106 154 Q112 154 115 149" fill="none" stroke="#b5652e" stroke-width="5" stroke-linecap="round"/>`;
  return {
    "rival-cap-3-eat-0": page(200, 250, up.body + up.hood + lookDown(up.head) + meal(PUDDING.whole) + holding(up)),
    "rival-cap-3-eat-1": page(200, 250, up.body + up.hood + lookDown(up.head) + meal(PUDDING.bitten) + holding(up) + crumbs([[58, 168, 4], [146, 164, 3], [52, 152, 2.6]])),
    "rival-cap-3-eat-2": page(200, 250, happy.body + happy.hood + smile + full + crumbs([[70, 172, 3.4], [128, 174, 3], [112, 180, 2.6]]) + sleeve("M162 226 Q160 214 134 214", happy.shirt) + fist(124, 216, happy.skin, 13) + tableHand(happy.skin).replace(/134|132|152|172|170|144|156/g, (n) => String(Number(n) - 104))),
  };
}

function led(dir: string, look: string) {
  const p = read(dir, look, "oops");
  const torso = `<path d="M66 176 L134 176 Q152 180 153 198 L148 258 L52 258 L47 198 Q48 180 66 176 Z" fill="${p.shirt}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/><path d="M134 182 Q149 186 149 200 L145 255 L128 255 Q136 220 134 182 Z" fill="${p.shade}"/>`;
  const reach = sleeve("M60 196 Q22 190 26 146", p.shirt) + fist(27, 138, p.skin);
  const loose = sleeve("M142 198 Q170 214 168 244", p.shirt) + fist(168, 252, p.skin);
  return page(240, 270, `${loose}${torso}${p.hood}<g transform="rotate(-9 100 172)">${p.head}</g>${reach}`, -20);
}

function legs(step: 0 | 1) {
  const [a, b] = step ? [[-15, 6], [15, 0]] : [[-4, 0], [4, 5]];
  const leg = ([dx, lift]: number[], x: number) => {
    const foot = x + dx;
    return `<path d="M${x} 6 L${foot} ${64 - lift}" fill="none" stroke="${INK}" stroke-width="32.4" stroke-linecap="round"/><path d="M${x} 6 L${foot} ${64 - lift}" fill="none" stroke="#46609c" stroke-width="24" stroke-linecap="round"/><path d="M${foot - 30} ${88 - lift} Q${foot - 32} ${72 - lift} ${foot - 12} ${70 - lift} L${foot + 12} ${68 - lift} Q${foot + 17} ${78 - lift} ${foot + 15} ${88 - lift} Z" fill="#fffaf0" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/><path d="M${foot - 28} ${84 - lift} L${foot + 13} ${84 - lift}" stroke="#ef4f43" stroke-width="3.6" stroke-linecap="round"/>`;
  };
  return page(200, 94, `${leg(b, 122)}${leg(a, 78)}<path d="M52 2 L148 2 L146 18 Q100 30 54 18 Z" fill="#46609c" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>`);
}

const LADY_ARM = /<path d="M162 226 Q172 246 174 262"[\s\S]*?<circle cx="164" cy="318" r="14"[^>]*\/>/;
const LADY_LEFT = /<path d="M58 226 Q[\d.]+ 282[\s\S]*?(?=<g stroke="#1d1830" stroke-width="5")/;
const LADY_HAND = /<circle cx="50" cy="334" r="14"[^>]*\/>/;

const ladySleeve = (d: string) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#63d6c1" stroke-width="16" stroke-linecap="round"/>`;
const ladyArm = (d: string) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#f6dcc4" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
const ladyFist = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="14" fill="#f6dcc4" stroke="${INK}" stroke-width="5"/>`;

function lady(dir: string, name: string) {
  return readFileSync(join(dir, `${name}.svg`), "utf8").replace(/^<svg[^>]*>\s*/, "").replace(/\s*<\/svg>\s*$/, "");
}

function pulling(dir: string, frame: number) {
  const art = lady(dir, `lady-angry-${frame}`);
  need(art.match(LADY_ARM), "a clipboard arm");
  const pinch = `${ladyArm("M170 238 Q208 250 236 268")}${ladySleeve("M162 226 Q176 232 190 242")}${ladyFist(242, 272)}<path d="M250 278 L262 286 M246 284 L256 292" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M250 278 L262 286 M246 284 L256 292" fill="none" stroke="#f6dcc4" stroke-width="4.5" stroke-linecap="round"/>`;
  return page(290, 520, art.replace(LADY_ARM, pinch));
}

function shocked(dir: string) {
  const art = lady(dir, "lady-angry-0");
  need(art.match(LADY_LEFT), "a left arm");
  const arms = `${ladyArm("M52 236 Q18 252 14 212")}${ladySleeve("M60 226 Q50 234 42 242")}${ladyFist(14, 204)}`;
  const right = `${ladyArm("M168 236 Q202 252 206 212")}${ladySleeve("M160 226 Q170 234 178 242")}${ladyFist(206, 204)}`;
  return page(
    220,
    520,
    art
      .replace(LADY_LEFT, arms)
      .replace(LADY_HAND, "")
      .replace(LADY_ARM, right)
      .replace('<circle cx="74" cy="106" r="4.5"', '<circle cx="74" cy="111" r="4"')
      .replace('<circle cx="110" cy="106" r="4.5"', '<circle cx="106" cy="111" r="4"')
      .replace('<path d="M58 82 L84 92 M96 92 L122 82" stroke-width="6"/>', '<path d="M58 82 Q70 72 82 78 M98 78 Q110 72 122 82" fill="none" stroke-width="6"/>')
      .replace(/<path d="M146 40 L160 30[^>]*\/>/, "")
      .replace('<ellipse cx="90" cy="138" rx="12" ry="9" fill="#1d1830"/><path d="M82 136 L98 136" stroke="#fffaf0" stroke-width="3"/>', '<ellipse cx="90" cy="136" rx="9" ry="11" fill="#1d1830"/>'),
  );
}

function chute() {
  return page(
    150,
    176,
    `<g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><path d="M12 62 L52 124 M48 70 L64 120 M102 70 L86 120 M138 62 L98 124" fill="none" stroke-width="3.4"/><path d="M8 64 Q10 10 75 8 Q140 10 142 64 Q126 52 108 68 Q92 54 75 70 Q58 54 42 68 Q24 52 8 64 Z" fill="#fffaf0" stroke-width="5"/><path d="M28 30 Q75 2 122 30 M14 48 Q75 14 136 48" fill="none" stroke="#5cb9f0" stroke-width="5"/><path d="M118 20 Q139 34 142 64 Q126 52 108 68 Q122 42 118 20 Z" fill="#ecd9b2" stroke-width="4"/><g transform="translate(37 112)">${PUDDING.whole}</g></g>`,
  );
}

export function foodFightCast(dir: string): Record<string, string> {
  const files: Record<string, string> = { ...eating(dir), "pudding-chute": chute(), "lady-shock": shocked(dir), "kid-legs-0": legs(0), "kid-legs-1": legs(1) };
  for (const frame of [0, 1, 2, 3]) files[`lady-pull-${frame}`] = pulling(dir, frame);
  for (const kind of KINDS) {
    for (const n of LOOKS) {
      const look = `${kind}-${n}`;
      files[`rival-${look}-search`] = search(dir, look);
      files[`rival-${look}-led`] = led(dir, look);
      if (kind === "big") files[`rival-${look}-double`] = double(dir, look);
    }
  }
  return files;
}
