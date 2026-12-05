import type { LineRule } from "./rules";

export type Edit = { index: number; width: number };
export type Job = { src: string; rule: Required<Pick<LineRule, "ink">> & LineRule; inner: number };

const START_TAG = /<([a-zA-Z][\w:-]*)\b([^>]*?)(\/?)>/g;

export async function plan({ src, rule, inner }: Job): Promise<{ edits: Edit[]; outer: number }> {
  const host = document.createElement("div");
  host.innerHTML = src;
  document.body.appendChild(host);
  const svg = host.querySelector("svg") as SVGSVGElement;
  const vb = svg.viewBox.baseVal;
  const vw = vb && vb.width ? vb.width : parseFloat(svg.getAttribute("width") ?? "0");
  const vh = vb && vb.height ? vb.height : parseFloat(svg.getAttribute("height") ?? "0");
  const S = Math.min(3, 2400 / Math.max(vw, vh));
  const all = [...svg.getElementsByTagName("*")];
  const lum = (c: string | null) => {
    const m = c && c.match(/[\d.]+/g);
    if (!m) return null;
    const [r, g, b] = m.map(Number);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const keys: Record<string, string[]> = { path: ["d"], circle: ["cx", "cy", "r"], ellipse: ["cx", "cy", "rx", "ry"], rect: ["x", "y", "width", "height", "rx"], line: ["x1", "y1", "x2", "y2"], polyline: ["points"], polygon: ["points"] };
  const geo = (el: Element) => (keys[el.tagName] ? el.tagName + ":" + keys[el.tagName].map((a) => el.getAttribute(a)).join("|") + "|" + (el.getAttribute("transform") ?? "") : null);
  let alpha: Uint8ClampedArray | null = null;
  const W = Math.round(vw * S);
  const H = Math.round(vh * S);
  if (inner) {
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("width", String(W));
    clone.setAttribute("height", String(H));
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => undefined);
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
    ctx.drawImage(img, 0, 0, W, H);
    alpha = ctx.getImageData(0, 0, W, H).data;
    URL.revokeObjectURL(url);
  }
  svg.setAttribute("width", String(vw * S));
  svg.setAttribute("height", String(vh * S));
  const origin = svg.getBoundingClientRect();
  const base = svg.getScreenCTM() as DOMMatrix;
  const scaleOf = (el: SVGGraphicsElement) => {
    const m = base.inverse().multiply(el.getScreenCTM() as DOMMatrix);
    return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
  };
  const edgeShare = (el: SVGGeometryElement, swPx: number) => {
    if (!alpha) return 1;
    let len = 0;
    try {
      len = el.getTotalLength();
    } catch {
      return 1;
    }
    if (!(len > 0)) return 1;
    const m = el.getScreenCTM() as DOMMatrix;
    const r = swPx / 2 + 3;
    let hit = 0;
    for (let i = 0; i < 32; i += 1) {
      const p = el.getPointAtLength((len * (i + 0.5)) / 32);
      const q = new DOMPoint(p.x, p.y).matrixTransform(m);
      const x = q.x - origin.left;
      const y = q.y - origin.top;
      let edge = x < 0 || y < 0 || x >= W || y >= H;
      for (let k = 0; k < 12 && !edge; k += 1) {
        const a = (k / 12) * Math.PI * 2;
        const xx = Math.round(x + Math.cos(a) * r);
        const yy = Math.round(y + Math.sin(a) * r);
        if (xx < 0 || yy < 0 || xx >= W || yy >= H || alpha[(yy * W + xx) * 4 + 3] < 30) edge = true;
      }
      if (edge) hit += 1;
    }
    return hit / 32;
  };
  const shapes = [...svg.querySelectorAll("path,circle,ellipse,rect,line,polyline,polygon")] as SVGGeometryElement[];
  const strokes: { el: SVGGeometryElement; sw: number; core: number; sc: number; vis: number; len: number; outer: boolean }[] = [];
  shapes.forEach((el, i) => {
    if (el.closest("defs,clipPath,mask,symbol,pattern")) return;
    const cs = getComputedStyle(el);
    if (!cs.stroke || cs.stroke === "none") return;
    const l = lum(cs.stroke);
    if (l === null || l >= rule.ink) return;
    const sw = parseFloat(cs.strokeWidth);
    if (!(sw > 0)) return;
    const sc = scaleOf(el);
    const g = geo(el);
    let core = 0;
    if (g) {
      for (let j = i + 1; j < shapes.length; j += 1) {
        if (geo(shapes[j]) !== g) continue;
        const ncs = getComputedStyle(shapes[j]);
        const nl = ncs.stroke && ncs.stroke !== "none" ? lum(ncs.stroke) : null;
        const nw = nl !== null ? parseFloat(ncs.strokeWidth) : 0;
        if (nl !== null && nl >= rule.ink && nw > 0 && nw < sw) core = nw;
        break;
      }
    }
    let len = 0;
    try {
      len = el.getTotalLength() * sc;
    } catch {
      len = 0;
    }
    const vis = (core ? (sw - core) / 2 : sw) * sc;
    strokes.push({ el, sw, core, sc, vis, len, outer: inner ? edgeShare(el, sw * sc * S) >= 0.4 : true });
  });
  const total = strokes.reduce((s, p) => s + p.len, 0);
  const tiers = new Map<number, number>();
  for (const p of strokes) tiers.set(+p.vis.toFixed(2), (tiers.get(+p.vis.toFixed(2)) ?? 0) + p.len);
  const major = [...tiers].filter(([, l]) => total > 0 && l / total >= 0.08).map(([w]) => w);
  const outerNow = major.length ? Math.max(...major) : Math.max(0, ...tiers.keys());
  const f = rule.outline && outerNow > rule.outline ? rule.outline / outerNow : 1;
  const outerMax = Math.max(0, ...strokes.filter((p) => p.outer).map((p) => p.vis * f));
  const widths = new Map<Element, number>();
  for (const p of strokes) {
    let target = p.vis * f;
    if (!p.outer && inner && outerMax) target = Math.min(target, outerMax * inner);
    if (rule.floor) target = Math.max(target, Math.min(p.vis, rule.floor));
    const width = p.core ? p.core + (2 * target) / p.sc : target / p.sc;
    if (Math.abs(width - p.sw) >= 0.01) widths.set(p.el, +width.toFixed(2));
  }
  const heirs = new Map<Element, Element[]>();
  for (const el of shapes) {
    if (el.hasAttribute("stroke-width") || getComputedStyle(el).stroke === "none") continue;
    let owner: Element | null = el.parentElement;
    while (owner && owner !== svg && !owner.hasAttribute("stroke-width")) owner = owner.parentElement;
    if (owner && owner !== svg) heirs.set(owner, [...(heirs.get(owner) ?? []), el]);
  }
  const edits: Edit[] = [];
  for (const [owner, list] of heirs) {
    const values = new Set(list.map((el) => widths.get(el)));
    if (values.size !== 1 || values.has(undefined)) continue;
    edits.push({ index: all.indexOf(owner), width: [...values][0] as number });
    for (const el of list) widths.delete(el);
  }
  for (const [el, width] of widths) edits.push({ index: all.indexOf(el), width });
  host.remove();
  return { edits, outer: outerNow };
}

export function rewrite(src: string, edits: Edit[]) {
  if (!edits.length) return src;
  const byIndex = new Map(edits.map((e) => [e.index, e.width]));
  const masked = src.replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<![^>]*>/g, (m) => " ".repeat(m.length));
  let out = "";
  let last = 0;
  let index = -2;
  for (const m of masked.matchAll(START_TAG)) {
    index += 1;
    const width = byIndex.get(index);
    if (width === undefined) continue;
    const tag = src.slice(m.index, m.index + m[0].length);
    const value = String(width);
    const next = /\sstroke-width="[^"]*"/.test(tag) ? tag.replace(/(\sstroke-width=")[^"]*(")/, `$1${value}$2`) : tag.replace(/(\s*\/?>)$/, ` stroke-width="${value}"$1`);
    out += src.slice(last, m.index) + next;
    last = m.index + m[0].length;
  }
  return out + src.slice(last);
}
