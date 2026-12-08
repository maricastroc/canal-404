export type Zone = { from: number; to: number; shift: number };

export const KID_STRETCH: Zone = { from: 148, to: 176, shift: 19 };
export const ADULT_STRETCH: Zone = { from: 184, to: 232, shift: 26 };
export const ADULT_HEAD = "translate(110 92) scale(1.15) translate(-85 -86)";
export const SEATED_ADULT_HEAD = "translate(110 124) scale(1.15) translate(-85 -86)";
export const KID_GROWTH = KID_STRETCH.shift;
export const ADULT_GROWTH = ADULT_STRETCH.shift;
export const KEEP = ' data-keep=""';

type Context = { mode: "map" } | { mode: "local" } | { mode: "shift"; dy: number };

const r2 = (n: number) => Math.round(n * 100) / 100;

export function mapY(z: Zone) {
  return (y: number) => (y <= z.from ? y : y <= z.to ? z.from + ((y - z.from) * (z.to + z.shift - z.from)) / (z.to - z.from) : y + z.shift);
}

const ARITY: Record<string, number> = { M: 2, L: 2, T: 2, Q: 4, S: 4, C: 6, H: 1, V: 1, A: 7, Z: 0 };

function mapPath(d: string, g: (y: number) => number) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  const out: string[] = [];
  let i = 0;
  let cmd = "";
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++];
    const up = cmd.toUpperCase();
    const rel = cmd !== up;
    if (up === "Z") {
      out.push("Z");
      cx = sx;
      cy = sy;
      continue;
    }
    const n = ARITY[up];
    const a = tokens.slice(i, i + n).map(Number);
    i += n;
    if (up === "H") {
      cx = rel ? cx + a[0] : a[0];
      out.push(`H${r2(cx)}`);
      continue;
    }
    if (up === "V") {
      cy = rel ? cy + a[0] : a[0];
      out.push(`V${r2(g(cy))}`);
      continue;
    }
    if (up === "A") {
      const x = rel ? cx + a[5] : a[5];
      const y = rel ? cy + a[6] : a[6];
      out.push(`A${a[0]} ${a[1]} ${a[2]} ${a[3]} ${a[4]} ${r2(x)} ${r2(g(y))}`);
      cx = x;
      cy = y;
      continue;
    }
    const pts: string[] = [];
    for (let k = 0; k < n; k += 2) {
      const x = rel ? cx + a[k] : a[k];
      const y = rel ? cy + a[k + 1] : a[k + 1];
      pts.push(`${r2(x)} ${r2(g(y))}`);
      if (k === n - 2) {
        cx = x;
        cy = y;
      }
    }
    out.push(`${up}${pts.join(" ")}`);
    if (up === "M") {
      sx = cx;
      sy = cy;
      if (cmd === "M") cmd = "L";
      else if (cmd === "m") cmd = "l";
    }
  }
  return out.join(" ");
}

const attr = (tag: string, name: string) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? m[1] : null;
};

const setAttr = (tag: string, name: string, value: string | number) => tag.replace(new RegExp(`(\\s${name}=")[^"]*(")`), `$1${value}$2`);

function mapElement(tag: string, g: (y: number) => number) {
  let t = tag;
  const d = attr(t, "d");
  if (d !== null) t = setAttr(t, "d", mapPath(d, g));
  const name = t.match(/^<([a-zA-Z]+)/)?.[1];
  for (const key of ["cy", "y1", "y2"]) {
    const v = attr(t, key);
    if (v !== null) t = setAttr(t, key, r2(g(Number(v))));
  }
  if (name === "rect") {
    const y = Number(attr(t, "y") ?? 0);
    const h = Number(attr(t, "height") ?? 0);
    if (attr(t, "y") !== null) t = setAttr(t, "y", r2(g(y)));
    if (attr(t, "height") !== null) t = setAttr(t, "height", r2(g(y + h) - g(y)));
  }
  if (name === "ellipse") {
    const cyv = Number(attr(t, "cy") ?? 0);
    const ry = attr(t, "ry");
    if (ry !== null) t = setAttr(t, "ry", r2((g(cyv + Number(ry)) - g(cyv - Number(ry))) / 2));
  }
  const pts = attr(t, "points");
  if (pts !== null) {
    const nums = pts.trim().split(/[\s,]+/).map(Number);
    const mapped: string[] = [];
    for (let k = 0; k + 1 < nums.length; k += 2) mapped.push(`${nums[k]},${r2(g(nums[k + 1]))}`);
    t = setAttr(t, "points", mapped.join(" "));
  }
  return t;
}

export function stretchFragment(svg: string, z: Zone) {
  const f = mapY(z);
  const stack: Context[] = [];
  let ctx: Context = { mode: "map" };
  return svg.replace(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g, (tag, close: string, name: string, _rest: string, selfClose: string) => {
    if (close) {
      if (name === "g" || name === "clipPath" || name === "defs") ctx = stack.pop() ?? { mode: "map" };
      return tag;
    }
    const opens = !selfClose && (name === "g" || name === "clipPath" || name === "defs");
    if (name === "svg") {
      const vb = attr(tag, "viewBox");
      if (!vb) return tag;
      const [x, y, w, h] = vb.split(/\s+/).map(Number);
      const nh = r2(f(y + h) - y);
      let t = setAttr(tag, "viewBox", `${x} ${y} ${w} ${nh}`);
      if (attr(t, "height") !== null) t = setAttr(t, "height", nh);
      return t;
    }
    if (tag.includes(KEEP)) {
      const kept = tag.replace(KEEP, "");
      if (opens) {
        stack.push(ctx);
        ctx = { mode: "local" };
      }
      return kept;
    }
    let out = tag;
    let inner: Context = ctx;
    const transform = attr(tag, "transform");
    if (ctx.mode !== "local" && transform) {
      const tr = transform.match(/^translate\(\s*(-?[\d.]+)[\s,]+(-?[\d.]+)\s*\)(.*)$/);
      const rot = transform.match(/^rotate\(\s*(-?[\d.]+)[\s,]+(-?[\d.]+)[\s,]+(-?[\d.]+)\s*\)$/);
      if (tr && Number(tr[1]) === 0 && Number(tr[2]) === 0 && !tr[3].trim()) inner = ctx;
      else if (tr) {
        const ty = Number(tr[2]);
        const ny = ctx.mode === "map" ? f(ty) : ty + ctx.dy;
        out = setAttr(out, "transform", `translate(${tr[1]} ${r2(ny)})${tr[3]}`);
        inner = { mode: "local" };
      } else if (rot) {
        const cy = Number(rot[3]);
        const dy = ctx.mode === "map" ? f(cy) - cy : ctx.dy;
        out = setAttr(out, "transform", `rotate(${rot[1]} ${rot[2]} ${r2(cy + dy)})`);
        const shift = (y: number) => y + dy;
        if (name !== "g") out = mapElement(out, shift);
        inner = { mode: "shift", dy };
      } else inner = { mode: "local" };
    } else if (ctx.mode === "map") out = mapElement(tag, f);
    else if (ctx.mode === "shift") {
      const dy = ctx.dy;
      out = mapElement(tag, (y) => y + dy);
    }
    if (opens) {
      stack.push(ctx);
      ctx = inner;
    }
    return out;
  });
}

export const stretchKid = (svg: string) => stretchFragment(svg, KID_STRETCH);
export const stretchAdult = (svg: string) => stretchFragment(svg, ADULT_STRETCH);
