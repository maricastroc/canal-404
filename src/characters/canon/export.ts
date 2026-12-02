import { Fragment, createElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Figure, type FigureProps } from "./Figure";
import { FRAMES } from "./units";

const KEEP = new Set(["viewBox", "preserveAspectRatio", "gradientTransform", "gradientUnits", "patternUnits", "patternTransform", "xmlns"]);

const attrName = (k: string) => (k === "className" ? "class" : KEEP.has(k) || k.startsWith("data-") ? k : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));
const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function toMarkup(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return esc(String(node));
  if (Array.isArray(node)) return node.map(toMarkup).join("");
  if (!isValidElement(node)) return "";
  const el = node as ReactElement<Record<string, unknown> & { children?: ReactNode }>;
  if (el.type === Fragment) return toMarkup(el.props.children);
  if (typeof el.type === "function") return toMarkup((el.type as (p: unknown) => ReactNode)(el.props));
  if (typeof el.type !== "string") return "";
  const attrs = Object.entries(el.props)
    .filter(([k, v]) => k !== "children" && v !== undefined && v !== null && v !== false && typeof v !== "function" && typeof v !== "object")
    .map(([k, v]) => ` ${attrName(k)}="${esc(String(v))}"`)
    .join("");
  const inner = toMarkup(el.props.children);
  return inner ? `<${el.type}${attrs}>${inner}</${el.type}>` : `<${el.type}${attrs}/>`;
}

export function figureSvg(props: FigureProps, size?: { width: number; height: number }) {
  const f = FRAMES[props.pose.frame ?? "standard"];
  const dims = size ? ` width="${size.width}" height="${size.height}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f.x} ${f.y} ${f.w} ${f.h}"${dims}>${toMarkup(createElement(Figure, props))}</svg>`;
}
