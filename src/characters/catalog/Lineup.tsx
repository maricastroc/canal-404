"use client";

import { createElement, useEffect, useRef } from "react";
import { DecoFigure } from "@/components/art/DecoFigure";
import { BRUNO } from "../bruno/model";
import { IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER } from "../canon/poses";
import type { CharacterModel } from "../canon/types";
import { DECO } from "../deco/model";
import { LINA } from "../lina/model";
import { MILA } from "../mila/model";
import { GRANDMA } from "../grandma/model";
import { KID_HEIGHT } from "../canon/units";
import { figureSvg, toMarkup } from "../canon/export";

type Item = { label: string; where: string; src: string; canon?: boolean };

const svgUri = (svg: string) => `data:image/svg+xml;base64,${btoa(svg)}`;
const legacy = (inner: string, box = "0 0 300 214") => svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inner}</svg>`);

function canonItems(model: CharacterModel): Item[] {
  const frame = model.height > KID_HEIGHT ? ("tall" as const) : undefined;
  const canon = (label: string, pose: typeof IDLE_FRONT): Item => ({ label, where: "biblioteca", src: svgUri(figureSvg({ model, pose: { ...pose, frame } }, { width: 440, height: 464 })), canon: true });
  return [canon("Canônico · frente", IDLE_FRONT), canon("Canônico · três quartos", IDLE_THREE_QUARTER), canon("Canônico · perfil", IDLE_PROFILE), canon("Canônico · costas", IDLE_BACK)];
}

const sprite = (label: string, where: string, path: string): Item => ({ label, where, src: `/assets/${path}.svg` });

function decoItems(): Item[] {
  return [
    ...canonItems(DECO),
    { label: "Figura da capa", where: "Férias (React)", src: legacy(toMarkup(createElement(DecoFigure, { pose: "walk", face: "curious", x: 80, feet: 213, h: 203 })), "0 0 160 220") },
    sprite("Frente", "Férias (jogo)", "off-air-vacation/deco-idle-f"),
    sprite("Perfil", "Férias (jogo)", "off-air-vacation/deco-idle-s"),
    sprite("Costas", "Férias (jogo)", "off-air-vacation/deco-idle-k"),
  ];
}

function linaItems(): Item[] {
  return [
    ...canonItems(LINA),
  ];
}

function milaItems(): Item[] {
  return [
    ...canonItems(MILA),
  ];
}

function grandmaItems(): Item[] {
  return [
    ...canonItems(GRANDMA),
    sprite("Frente · ronda", "Madrugada", "past-bedtime/gran-front-walk"),
    sprite("Perfil · ronda", "Madrugada", "past-bedtime/gran-side-walk"),
    sprite("Costas", "Madrugada", "past-bedtime/gran-back"),
  ];
}

function brunoItems(): Item[] {
  return [
    ...canonItems(BRUNO),
  ];
}

const H = 230;
const TOP: Record<string, number> = { bruno: 208, deco: 214, mila: 202, lina: 202, grandma: 260 };
const MARKS: Record<string, readonly [number, number, number]> = { grandma: [165, 86, 44] };

function linesFor(who: string): [number, string][] {
  const top = TOP[who] ?? 208;
  const [chin, hip, knee] = MARKS[who] ?? [124, 62, 32];
  return [
    [0, "#e0337a"],
    [1 - chin / top, "#e0337a"],
    [1 - hip / top, "#2f86c9"],
    [1 - knee / top, "#2f86c9"],
  ];
}

function Normalized({ item, who }: { item: Item; who: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const k = 900 / img.naturalHeight;
      const w = Math.round(img.naturalWidth * k);
      const off = document.createElement("canvas");
      off.width = w;
      off.height = 900;
      const g = off.getContext("2d");
      const out = ref.current;
      if (!g || !out) return;
      g.drawImage(img, 0, 0, w, 900);
      const d = g.getImageData(0, 0, w, 900).data;
      let x0 = w;
      let x1 = 0;
      let y0 = 900;
      let y1 = 0;
      for (let y = 0; y < 900; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 200) [x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)];
      const s = H / (y1 - y0);
      const W = Math.max(130, Math.round((x1 - x0) * s) + 16);
      out.width = W * 2;
      out.height = (H + 8) * 2;
      out.style.width = `${W}px`;
      out.style.height = `${H + 8}px`;
      const o = out.getContext("2d");
      if (!o) return;
      o.scale(2, 2);
      o.fillStyle = item.canon ? "#eef9f6" : "#ffffff";
      o.fillRect(0, 0, W, H + 8);
      o.drawImage(off, x0, y0, x1 - x0, y1 - y0, (W - (x1 - x0) * s) / 2, 4, (x1 - x0) * s, H);
      for (const [f, color] of linesFor(who)) {
        o.strokeStyle = color;
        o.globalAlpha = 0.55;
        o.setLineDash([4, 3]);
        o.beginPath();
        o.moveTo(0, 4 + H * f);
        o.lineTo(W, 4 + H * f);
        o.stroke();
      }
    };
    img.src = item.src;
  }, [item, who]);
  return (
    <figure className="flex flex-col items-center gap-1">
      <canvas ref={ref} className="rounded-md border border-plum-300/50" />
      <figcaption className="max-w-[150px] text-center text-xs leading-tight">
        <strong>{item.where}</strong>
        <br />
        {item.label}
      </figcaption>
    </figure>
  );
}

export function Lineup({ who }: { who: string }) {
  const items = who === "deco" ? decoItems() : who === "mila" ? milaItems() : who === "lina" ? linaItems() : who === "grandma" ? grandmaItems() : brunoItems();
  return (
    <div className="flex flex-wrap items-end gap-3" data-lineup>
      {items.map((item) => (
        <Normalized key={`${item.where}-${item.label}`} item={item} who={who} />
      ))}
    </div>
  );
}
