import { Fragment, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { INK } from "./units";

type Props = Record<string, unknown> & { children?: ReactNode; d?: unknown; stroke?: unknown; strokeWidth?: unknown };
type Ctx = { stroke?: unknown; width: number; drawn: number };

const ROOT: Ctx = { width: 1, drawn: 1 };
const r2 = (v: number) => Math.round(v * 100) / 100;
const own = (el: ReactNode) => (isValidElement(el) ? (el.props as Props) : undefined);

function pairedInner(a: ReactNode, b: ReactNode) {
  const pa = own(a);
  const pb = own(b);
  if (!pa || !pb || pa.d === undefined || pa.d !== pb.d) return undefined;
  if (pa.stroke !== INK || pa.strokeWidth === undefined) return undefined;
  if (pb.stroke === undefined || pb.stroke === INK || pb.stroke === "none" || pb.strokeWidth === undefined) return undefined;
  return Number(pb.strokeWidth);
}

function walkList(list: ReactNode[], factor: number, ctx: Ctx): ReactNode[] {
  return list.map((child, i) => {
    const out = walk(child, factor, ctx, pairedInner(child, list[i + 1]));
    return isValidElement(out) && out.key === null ? cloneElement(out, { key: i }) : out;
  });
}

function walk(node: ReactNode, factor: number, ctx: Ctx, inner?: number): ReactNode {
  if (Array.isArray(node)) return walkList(node, factor, ctx);
  if (!isValidElement(node)) return node;
  const el = node as ReactElement<Props>;
  if (el.type === Fragment) return walk(el.props.children, factor, ctx);
  if (typeof el.type === "function") return walk((el.type as (p: unknown) => ReactNode)(el.props), factor, ctx);
  if (typeof el.type !== "string") return el;
  const p = el.props;
  const stroke = p.stroke ?? ctx.stroke;
  const width = p.strokeWidth === undefined ? ctx.width : Number(p.strokeWidth);
  const drawn = stroke !== INK ? width : inner === undefined ? width * factor : width * factor - (factor - 1) * inner;
  const next: Ctx = { stroke, width, drawn };
  const children = p.children === undefined ? undefined : walk(p.children, factor, next);
  const set = p.strokeWidth !== undefined || drawn !== ctx.drawn ? { strokeWidth: r2(drawn) } : {};
  return cloneElement(el, set, children);
}

export function weighInk(node: ReactNode, factor: number): ReactNode {
  return factor === 1 ? node : walk(node, factor, ROOT);
}
