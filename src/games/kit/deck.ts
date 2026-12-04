import * as Phaser from "phaser";
import { CSS, HEX } from "./colors";
import { fillRound } from "./shapes";

const DECK = { press: 4, shadow: 6, line: 2.2, lineMin: 3, seam: 1.6, sheen: 0.2, shade: 6, halo: 9, lighten: 14 };
const DOTS = { key: "kit-deck-dots", tile: 36, at: 9, r: 2.6, alpha: 0.08, unit: 2.6 };

export const DECK_LABEL = { size: 64, alpha: 0.74 };

export type DeckEdge = "top" | "left" | "right";

export function deckDots(scene: Phaser.Scene) {
  if (!scene.textures.exists(DOTS.key)) {
    const g = scene.make.graphics({}, false);
    g.fillStyle(HEX.paper, DOTS.alpha);
    g.fillCircle(DOTS.at, DOTS.at, DOTS.r);
    g.generateTexture(DOTS.key, DOTS.tile, DOTS.tile);
    g.destroy();
  }
  return DOTS.key;
}

export function deckDotsScale(unit: number) {
  return unit / DOTS.unit;
}

export function deckBand(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, edge: DeckEdge, unit: number, lip: number, color: number) {
  const seam = Math.max(DECK.lineMin, DECK.seam * unit);
  const shade = DECK.shade * unit;
  g.fillStyle(HEX.ink, 1);
  g.fillRect(x, y, w, h);
  if (edge === "top") {
    g.fillStyle(color, 1).fillRect(x, y, w, lip);
    g.fillStyle(0xffffff, DECK.sheen).fillRect(x, y + 2 * unit, w, 2 * unit);
    g.fillStyle(HEX.plum950, 0.55).fillRect(x, y + lip, w, shade);
    g.lineStyle(seam, HEX.ink, 1);
    g.lineBetween(x, y, x + w, y);
    g.lineBetween(x, y + lip, x + w, y + lip);
    return;
  }
  const view = edge === "left" ? x : x + w;
  const inner = edge === "left" ? x + lip : x + w - lip;
  g.fillStyle(color, 1).fillRect(Math.min(view, inner), y, lip, h);
  g.fillStyle(0xffffff, DECK.sheen).fillRect(edge === "left" ? view + 2 * unit : view - 4 * unit, y, 2 * unit, h);
  g.fillStyle(HEX.plum950, 0.55).fillRect(edge === "left" ? inner : inner - shade, y, shade, h);
  g.lineStyle(seam, HEX.ink, 1);
  g.lineBetween(view, y, view, y + h);
  g.lineBetween(inner, y, inner, y + h);
}

function stroke(unit: number) {
  return Math.max(DECK.lineMin, DECK.line * unit);
}

export function rockerKey(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, radius: number, unit: number, on: boolean) {
  const shadow = DECK.shadow * unit;
  const dy = on ? DECK.press * unit : 0;
  g.fillStyle(HEX.ink, 1);
  fillRound(g, x + shadow * 0.8, y + shadow, w, h, radius);
  g.fillStyle(on ? HEX.sun : HEX.paper, 1);
  fillRound(g, x, y + dy, w, h, radius);
  g.fillStyle(0xffffff, on ? 0.2 : 0.5);
  fillRound(g, x + 9 * unit, y + dy + 6 * unit, w - 18 * unit, 6 * unit, 3 * unit);
  g.lineStyle(stroke(unit), HEX.ink, 1);
  g.strokeRoundedRect(x, y + dy, w, h, radius);
  return dy;
}

export function roundPad(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, color: number, unit: number, on: boolean) {
  const shadow = DECK.shadow * unit;
  const dy = on ? DECK.press * unit : 0;
  if (on) {
    g.fillStyle(color, 0.28);
    g.fillCircle(x, y + dy, r + DECK.halo * unit);
  }
  g.fillStyle(HEX.ink, 1);
  g.fillCircle(x + shadow * 0.8, y + shadow, r);
  g.fillStyle(on ? Phaser.Display.Color.ValueToColor(color).lighten(DECK.lighten).color : color, 1);
  g.fillCircle(x, y + dy, r);
  g.fillStyle(0xffffff, on ? 0.18 : 0.38);
  g.fillEllipse(x - r * 0.2, y + dy - r * 0.52, r * 0.9, r * 0.32);
  g.lineStyle(stroke(unit), HEX.ink, 1);
  g.strokeCircle(x, y + dy, r);
  return dy;
}

export function deckLabel(scene: Phaser.Scene, text: string, font: string) {
  return scene.add.text(0, 0, text, { fontFamily: font, fontSize: `${DECK_LABEL.size}px`, color: CSS.paper }).setOrigin(0.5, 0).setAlpha(DECK_LABEL.alpha);
}
