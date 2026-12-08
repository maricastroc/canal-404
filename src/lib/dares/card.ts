import { P } from "@/lib/palette";
import type { DareCard } from "./copy";
import { capHeight, fitSize, measure, textPath } from "./lettering";

export const CARD_SIZE = { width: 1200, height: 630 } as const;

const BOX = { x: 690, y: 262, width: 470, height: 206 };
const INNER = BOX.width - 48;

function lettering(text: string, x: number, baseline: number, size: number, fill: string, stroke = 0, shadow = 0) {
  const d = textPath(text, x, baseline, size);
  const outline = stroke ? `<path d="${d}" fill="${P.ink}" stroke="${P.ink}" stroke-width="${stroke}" stroke-linejoin="round"/>` : "";
  const drop = shadow ? `<path d="${d}" transform="translate(0 ${shadow})" fill="${P.ink}" stroke="${P.ink}" stroke-width="${stroke}" stroke-linejoin="round"/>` : "";
  return `${drop}${outline}<path d="${d}" fill="${fill}"/>`;
}

export function dareCardSvg(card: DareCard) {
  const cx = BOX.x + BOX.width / 2;
  const cy = BOX.y + BOX.height / 2;
  const kickerSize = fitSize(card.kicker, 30, INNER - 40, 20);
  const tabWidth = measure(card.kicker, kickerSize) + 40;
  const tab = { x: BOX.x + 22, y: BOX.y - 26, height: 50 };
  const markSize = fitSize(card.mark, card.place ? 100 : 112, INNER, 56);
  const placeSize = card.place ? fitSize(card.place, 30, INNER, 20) : 0;
  const questionSize = 36;
  const markBase = BOX.y + 40 + capHeight(markSize);
  const placeBase = markBase + 24 + capHeight(placeSize);
  const questionBase = (card.place ? placeBase + 18 : markBase + 26) + capHeight(questionSize);
  const parts = [
    `<rect x="${BOX.x + 10}" y="${BOX.y + 12}" width="${BOX.width}" height="${BOX.height}" rx="26" fill="${P.ink}"/>`,
    `<rect x="${BOX.x}" y="${BOX.y}" width="${BOX.width}" height="${BOX.height}" rx="26" fill="${P.cream}" stroke="${P.ink}" stroke-width="6"/>`,
    `<rect x="${tab.x}" y="${tab.y}" width="${tabWidth}" height="${tab.height}" rx="14" fill="${P.tomato}" stroke="${P.ink}" stroke-width="5"/>`,
    lettering(card.kicker, tab.x + tabWidth / 2, tab.y + tab.height / 2 + capHeight(kickerSize) / 2, kickerSize, P.cream),
    lettering(card.mark, cx, markBase, markSize, P.sun, 14, 6),
    card.place ? lettering(card.place, cx, placeBase, placeSize, P.ink) : "",
    lettering(card.question, cx, questionBase, questionSize, P.tomatoDeep),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_SIZE.width}" height="${CARD_SIZE.height}" viewBox="0 0 ${CARD_SIZE.width} ${CARD_SIZE.height}"><g transform="rotate(2 ${cx} ${cy})">${parts.join("")}</g></svg>`;
}
