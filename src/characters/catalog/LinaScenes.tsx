import { BadIdeasLabHowToPanel, type LinaSlot } from "@/components/art/BadIdeasLabArt";
import { BadIdeasLabCover } from "@/components/art/Covers";
import { getGame } from "@/games/registry";
import { P } from "@/lib/palette";
import { Figure } from "../canon/Figure";
import { CELEBRATE, IDLE_FRONT } from "../canon/poses";
import type { Expression } from "../canon/types";
import { LINA } from "../lina/model";
import { HOLD_WRENCH } from "../lina/poses";
import type { Look } from "./Stage";

const BUST = { x: 64, y: 44, size: 150 };

function bust(look: Look) {
  const h = BUST.size * 1.11;
  const k = 76 / 124;
  const box = `${-100 * k} ${-113 - 181 * k} ${200 * k} ${222 * k}`;
  return (
    <g transform={`rotate(-4 ${BUST.x + BUST.size / 2} ${BUST.y + h / 2})`} style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
      <svg x={BUST.x} y={BUST.y} width={BUST.size} height={h} viewBox={box}>
        <Figure model={LINA} pose={IDLE_FRONT} outfit="everyday" expression={look.expression === "neutral" ? "surprised" : look.expression} maskFace={look.mask} />
      </svg>
    </g>
  );
}

export function LinaScenes({ look }: { look: Look }) {
  const game = getGame("bad-ideas-lab", "pt-BR");
  const steps = game?.howTo ?? [];
  const expression: Expression = look.expression;
  const slot: LinaSlot = (pose, at) => (
    <g style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
      <ellipse cx={at.cx} cy={at.floor - 0.4} rx={11} ry={2} fill={P.ink} opacity={0.22} />
      <Figure model={LINA} pose={pose === "yay" ? CELEBRATE : HOLD_WRENCH} outfit="lab" x={at.cx} y={at.floor} height={at.h * 0.92} expression={pose === "yay" ? "celebrating" : expression === "neutral" ? "happy" : expression} />
    </g>
  );
  return (
    <div>
      <div className="mb-8">
        <h3 className="font-display text-lg uppercase">Laboratório de Péssimas Ideias · capa</h3>
        <p className="mb-2 max-w-3xl text-sm text-ink/70">Mesma capa, só o busto da Lina trocado. Cabeça, coques, óculos de proteção e lápis vêm do modelo oficial; os ombros e as alças da jardineira saem do corpo canônico, cortados na moldura do busto.</p>
        <div className="flex flex-wrap gap-4" data-scene="lab-cover">
          {[
            ["Atual", <BadIdeasLabCover key="a" decorative locale="pt-BR" />],
            ["Canônico", <BadIdeasLabCover key="b" decorative locale="pt-BR" lina={bust(look)} />],
          ].map(([label, art]) => (
            <figure key={label as string} className="flex w-[560px] flex-col items-center gap-1" data-variant={label as string}>
              <div className="w-full overflow-hidden rounded-xl border-[3px] border-ink">{art}</div>
              <figcaption className="text-sm font-semibold">{label as string}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="mb-8">
        <h3 className="font-display text-lg uppercase">Laboratório · cards “Como jogar”</h3>
        <p className="mb-2 max-w-3xl text-sm text-ink/70">Mesmos cards, só a Lina trocada, com o jaleco do Laboratório. Ela segura a chave inglesa no ombro e comemora no último card.</p>
        {[
          ["Atual", undefined],
          ["Canônico", slot],
        ].map(([label, s]) => (
          <div key={label as string} className="mb-4" data-cards={label as string}>
            <p className="mb-2 text-sm font-semibold">{label as string}</p>
            <ol className="grid max-w-5xl gap-6 md:grid-cols-3">
              {steps.map((step, i) => (
                <li key={step.title} className={`paper border-[3px] border-ink p-3 shadow-[var(--shadow-ink)] wobbly-sm ${i === 1 ? "md:translate-y-3 md:rotate-1" : "md:-rotate-1"}`}>
                  <div className="aspect-[200/130] overflow-hidden rounded-lg border-[3px] border-ink">
                    <BadIdeasLabHowToPanel step={i as 0 | 1 | 2} locale="pt-BR" lina={s as LinaSlot | undefined} />
                  </div>
                  <p className="mt-3 font-display text-2xl uppercase text-ink">
                    <span className="mr-2 inline-grid size-9 place-items-center rounded-full border-[3px] border-ink bg-sun text-lg">{i + 1}</span>
                    {step.title}
                  </p>
                  <p className="mt-1 leading-snug text-ink-soft">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
}
