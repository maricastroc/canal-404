import * as Phaser from "phaser";

const ARC = 0;
const BEGIN_PATH = 1;
const CLOSE_PATH = 2;
const FILL_RECT = 3;
const LINE_TO = 4;
const MOVE_TO = 5;
const LINE_STYLE = 6;
const FILL_STYLE = 7;
const FILL_PATH = 8;
const STROKE_PATH = 9;
const FILL_TRIANGLE = 10;
const STROKE_TRIANGLE = 11;
const SAVE = 14;
const RESTORE = 15;
const TRANSLATE = 16;
const SCALE = 17;
const ROTATE = 18;
const GRADIENT_FILL_STYLE = 21;
const GRADIENT_LINE_STYLE = 22;

const ARGS: Record<number, number> = {
  [ARC]: 7,
  [BEGIN_PATH]: 0,
  [CLOSE_PATH]: 0,
  [FILL_RECT]: 4,
  [LINE_TO]: 2,
  [MOVE_TO]: 2,
  [LINE_STYLE]: 3,
  [FILL_STYLE]: 2,
  [FILL_PATH]: 0,
  [STROKE_PATH]: 0,
  [FILL_TRIANGLE]: 6,
  [STROKE_TRIANGLE]: 6,
  [SAVE]: 0,
  [RESTORE]: 0,
  [TRANSLATE]: 2,
  [SCALE]: 2,
  [ROTATE]: 1,
  [GRADIENT_FILL_STYLE]: 8,
  [GRADIENT_LINE_STYLE]: 6,
};

const PI2 = Math.PI * 2;
const MAX_ZOOM = 3.5;
const TOLERANCE = 0.5;
const FULL_STEPS = 100;
const MIN_STEPS = 8;

type Path = number[];

const lean = new WeakMap<Phaser.GameObjects.Graphics, { buffer: number[]; length: number }>();

function arcSteps(radius: number, sweep: number) {
  const r = Math.abs(radius) * MAX_ZOOM;
  const full = r <= TOLERANCE ? MIN_STEPS : Math.ceil(Math.PI / Math.acos(1 - TOLERANCE / r));
  const steps = Math.min(FULL_STEPS, Math.max(MIN_STEPS, full));
  return Math.max(1, Math.ceil((steps * Math.abs(sweep)) / PI2));
}

function sweepOf(start: number, end: number, anticlockwise: boolean) {
  let sweep = end - start;
  if (anticlockwise) {
    if (sweep < -PI2) sweep = -PI2;
    else if (sweep > 0) sweep = -PI2 + (sweep % PI2);
  } else if (sweep > PI2) sweep = PI2;
  else if (sweep < 0) sweep = PI2 + (sweep % PI2);
  return sweep;
}

function strokeTriangles(out: number[], points: Path, width: number, open: boolean) {
  let prev: number[] | null = null;
  let first: number[] | null = null;
  const last = points.length / 3 - 1;
  for (let i = 0; i < last; i += 1) {
    const ax = points[i * 3];
    const ay = points[i * 3 + 1];
    const bx = points[i * 3 + 3];
    const by = points[i * 3 + 4];
    const aw = points[i * 3 + 2] / 2;
    const bw = points[i * 3 + 5] / 2;
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len === 0) continue;
    const al0 = (aw * (by - ay)) / len;
    const al1 = (aw * (ax - bx)) / len;
    const bl0 = (bw * (by - ay)) / len;
    const bl1 = (bw * (ax - bx)) / len;
    const brX = bx - bl0;
    const brY = by - bl1;
    const blX = ax - al0;
    const blY = ay - al1;
    const trX = bx + bl0;
    const trY = by + bl1;
    const tlX = ax + al0;
    const tlY = ay + al1;
    out.push(FILL_TRIANGLE, tlX, tlY, blX, blY, brX, brY, FILL_TRIANGLE, tlX, tlY, brX, brY, trX, trY);
    if (width <= 2) continue;
    if (i > 0 && prev) out.push(FILL_TRIANGLE, tlX, tlY, blX, blY, prev[0], prev[1], FILL_TRIANGLE, tlX, tlY, prev[0], prev[1], prev[2], prev[3]);
    else first = [tlX, tlY, blX, blY];
    if (!open && i === last - 1 && first) out.push(FILL_TRIANGLE, brX, brY, trX, trY, first[0], first[1], FILL_TRIANGLE, brX, brY, first[0], first[1], first[2], first[3]);
    else prev = [brX, brY, trX, trY];
  }
}

function fillTriangles(out: number[], points: Path) {
  const flat: number[] = [];
  for (let i = 0; i < points.length; i += 3) flat.push(points[i], points[i + 1]);
  const index = Phaser.Geom.Polygon.Earcut(flat);
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 2;
    const b = index[i + 1] * 2;
    const c = index[i + 2] * 2;
    out.push(FILL_TRIANGLE, flat[a], flat[a + 1], flat[b], flat[b + 1], flat[c], flat[c + 1]);
  }
}

export function leanCommands(commands: readonly number[]): number[] | null {
  const out: number[] = [];
  const paths: Path[] = [];
  let lastPath: Path | null = null;
  let open = true;
  let lineWidth = 1;
  let lineColor = 0;
  let lineAlpha = 1;
  let lineGradient = false;
  let fill: number[] | null = null;
  let emittedFill: number[] | null = null;
  const applyFill = (style: number[] | null) => {
    if (!style || (emittedFill && emittedFill.length === style.length && emittedFill.every((v, i) => v === style[i]))) return;
    out.push(...style);
    emittedFill = style;
  };
  for (let i = 0; i < commands.length; ) {
    const cmd = commands[i];
    const n = ARGS[cmd];
    if (n === undefined || i + n >= commands.length) return null;
    const a = (k: number) => commands[i + 1 + k];
    switch (cmd) {
      case BEGIN_PATH:
        paths.length = 0;
        lastPath = null;
        open = true;
        break;
      case CLOSE_PATH:
        open = false;
        if (lastPath && lastPath.length) lastPath.push(lastPath[0], lastPath[1], lastPath[2]);
        break;
      case MOVE_TO:
        lastPath = [a(0), a(1), lineWidth];
        paths.push(lastPath);
        break;
      case LINE_TO:
        if (lastPath) lastPath.push(a(0), a(1), lineWidth);
        else {
          lastPath = [a(0), a(1), lineWidth];
          paths.push(lastPath);
        }
        break;
      case ARC: {
        const x = a(0);
        const y = a(1);
        const radius = a(2);
        const start = a(3);
        const sweep = sweepOf(start, a(4), !!a(5));
        const overshoot = a(6);
        const step = 1 / arcSteps(radius, sweep);
        let t = 0;
        if (!lastPath) {
          lastPath = [x + Math.cos(start) * radius, y + Math.sin(start) * radius, lineWidth];
          paths.push(lastPath);
          t += step;
        }
        while (t < 1 + overshoot - 1e-9) {
          const angle = sweep * t + start;
          lastPath.push(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, lineWidth);
          t += step;
        }
        const end = sweep + start;
        lastPath.push(x + Math.cos(end) * radius, y + Math.sin(end) * radius, lineWidth);
        break;
      }
      case FILL_PATH:
        if (!fill && emittedFill) return null;
        applyFill(fill);
        for (const p of paths) fillTriangles(out, p);
        break;
      case STROKE_PATH: {
        if (lineGradient) return null;
        const style = [FILL_STYLE, lineColor, lineAlpha];
        applyFill(style);
        for (const p of paths) strokeTriangles(out, p, lineWidth, open);
        break;
      }
      case LINE_STYLE:
        lineWidth = a(0);
        lineColor = a(1);
        lineAlpha = a(2);
        lineGradient = false;
        out.push(LINE_STYLE, a(0), a(1), a(2));
        break;
      case GRADIENT_LINE_STYLE:
        lineWidth = a(0);
        lineGradient = true;
        out.push(...commands.slice(i, i + 1 + n));
        break;
      case FILL_STYLE:
      case GRADIENT_FILL_STYLE:
        fill = commands.slice(i, i + 1 + n);
        break;
      case FILL_RECT:
      case FILL_TRIANGLE:
        if (!fill && emittedFill) return null;
        applyFill(fill);
        out.push(...commands.slice(i, i + 1 + n));
        break;
      default:
        out.push(...commands.slice(i, i + 1 + n));
    }
    i += 1 + n;
  }
  applyFill(fill);
  return out;
}

type Program = { verts: Float32Array; looks: Uint16Array; corners: Uint8Array; styles: number[]; tints: Uint32Array };

type Render = (renderer: Phaser.Renderer.WebGL.WebGLRenderer, src: Phaser.GameObjects.Graphics, camera: Phaser.Cameras.Scene2D.Camera, parentMatrix?: Phaser.GameObjects.Components.TransformMatrix) => void;

type Renderable = { renderWebGL?: Render };

const CORNERS = [0, 1, 2, 0, 2, 3, 0, 3, 1];

const programs = new WeakMap<Phaser.GameObjects.Graphics, Program>();

function compile(commands: readonly number[]): Program | null {
  const verts: number[] = [];
  const looks: number[] = [];
  const corners: number[] = [];
  const styles: number[] = [];
  let look = -1;
  const tri = (k: number, x0: number, y0: number, x1: number, y1: number, x2: number, y2: number) => {
    verts.push(x0, y0, x1, y1, x2, y2);
    looks.push(look);
    corners.push(k);
  };
  for (let i = 0; i < commands.length; ) {
    const cmd = commands[i];
    const a = (k: number) => commands[i + 1 + k];
    if (cmd === FILL_STYLE) {
      look = styles.length / 8;
      styles.push(a(0), a(0), a(0), a(0), a(1), a(1), a(1), a(1));
    } else if (cmd === GRADIENT_FILL_STYLE) {
      look = styles.length / 8;
      styles.push(a(4), a(5), a(6), a(7), a(0), a(1), a(2), a(3));
    } else if (cmd === FILL_TRIANGLE) {
      if (look < 0) return null;
      tri(0, a(0), a(1), a(2), a(3), a(4), a(5));
    } else if (cmd === FILL_RECT) {
      if (look < 0) return null;
      const x = a(0);
      const y = a(1);
      const xw = x + a(2);
      const yh = y + a(3);
      tri(1, x, y, x, yh, xw, yh);
      tri(2, x, y, xw, yh, xw, y);
    } else if (cmd !== LINE_STYLE && cmd !== GRADIENT_LINE_STYLE) return null;
    i += 1 + ARGS[cmd];
  }
  if (!looks.length || styles.length / 8 > 65535) return null;
  return { verts: new Float32Array(verts), looks: new Uint16Array(looks), corners: new Uint8Array(corners), styles, tints: new Uint32Array(styles.length / 2) };
}

const toTint = (rgb: number, alpha: number) => ((((alpha * 255) | 0) & 0xff) << 24 | rgb) >>> 0;

function baseRender(src: Phaser.GameObjects.Graphics) {
  return (Object.getPrototypeOf(src) as Renderable).renderWebGL as Render;
}

const fastRender: Render = (renderer, src, camera, parentMatrix) => {
  const program = programs.get(src);
  if (!program || !isLean(src)) {
    delete (src as unknown as Renderable).renderWebGL;
    baseRender(src).call(src, renderer, src, camera, parentMatrix);
    return;
  }
  camera.addToRenderList(src);
  const pipeline = renderer.pipelines.set(src.pipeline, src) as Phaser.Renderer.WebGL.Pipelines.MultiPipeline;
  renderer.pipelines.preBatch(src);
  const m = Phaser.GameObjects.GetCalcMatrix(src, camera, parentMatrix).calc.matrix;
  const ma = m[0];
  const mb = m[1];
  const mc = m[2];
  const md = m[3];
  const me = m[4];
  const mf = m[5];
  const alpha = camera.alpha * src.alpha;
  const { verts, looks, corners, styles, tints } = program;
  for (let k = 0, t = 0; k < styles.length; k += 8, t += 4) {
    for (let c = 0; c < 4; c += 1) tints[t + c] = toTint(styles[k + c], styles[k + 4 + c] * alpha);
  }
  for (let i = 0, v = 0; i < looks.length; i += 1, v += 6) {
    const base = looks[i] * 4;
    const map = corners[i] * 3;
    const x0 = verts[v];
    const y0 = verts[v + 1];
    const x1 = verts[v + 2];
    const y1 = verts[v + 3];
    const x2 = verts[v + 4];
    const y2 = verts[v + 5];
    pipeline.batchTri(null as unknown as Phaser.GameObjects.GameObject, x0 * ma + y0 * mc + me, x0 * mb + y0 * md + mf, x1 * ma + y1 * mc + me, x1 * mb + y1 * md + mf, x2 * ma + y2 * mc + me, x2 * mb + y2 * md + mf, 0, 0, 1, 1, tints[base + CORNERS[map]], tints[base + CORNERS[map + 1]], tints[base + CORNERS[map + 2]], 2);
  }
  const last = (styles.length / 8 - 1) * 4;
  const fill = (pipeline as unknown as { fillTint: { TL: number; TR: number; BL: number; BR: number } }).fillTint;
  fill.TL = tints[last];
  fill.TR = tints[last + 1];
  fill.BL = tints[last + 2];
  fill.BR = tints[last + 3];
  renderer.pipelines.postBatch(src);
};

function isLean(g: Phaser.GameObjects.Graphics) {
  const mark = lean.get(g);
  return !!mark && mark.buffer === g.commandBuffer && mark.length === g.commandBuffer.length;
}

const watched = new WeakSet<Phaser.GameObjects.Graphics>();

function watchClear(g: Phaser.GameObjects.Graphics) {
  if (watched.has(g)) return;
  watched.add(g);
  const clear = g.clear;
  g.clear = function (this: Phaser.GameObjects.Graphics) {
    lean.delete(g);
    programs.delete(g);
    return clear.call(this);
  };
}

export function leanGraphics(g: Phaser.GameObjects.Graphics, fast = true) {
  if (isLean(g)) return;
  const next = leanCommands(g.commandBuffer as number[]);
  if (!next) return;
  watchClear(g);
  g.commandBuffer = next;
  lean.set(g, { buffer: next, length: next.length });
  const program = fast ? compile(next) : null;
  if (program) {
    programs.set(g, program);
    (g as unknown as Renderable).renderWebGL = fastRender;
  } else programs.delete(g);
}

function eachGraphics(list: readonly Phaser.GameObjects.GameObject[], visit: (g: Phaser.GameObjects.Graphics) => void) {
  for (const o of list) {
    if (o instanceof Phaser.GameObjects.Graphics) visit(o);
    else if (o instanceof Phaser.GameObjects.Container || o instanceof Phaser.GameObjects.Layer) eachGraphics(o.list, visit);
  }
}

export function leanTree(list: readonly Phaser.GameObjects.GameObject[]) {
  eachGraphics(list, (g) => leanGraphics(g));
}

export class LeanSweep {
  private readonly seen = new WeakMap<Phaser.GameObjects.Graphics, string>();

  sweep(list: readonly Phaser.GameObjects.GameObject[]) {
    eachGraphics(list, (g) => {
      if (isLean(g)) return;
      const b = g.commandBuffer as number[];
      const n = b.length;
      const mark = n ? `${n}:${b[0]}:${b[n >> 2]}:${b[n >> 1]}:${b[(3 * n) >> 2]}:${b[n - 1]}` : "0";
      if (this.seen.get(g) === mark) leanGraphics(g);
      else this.seen.set(g, mark);
    });
  }
}
