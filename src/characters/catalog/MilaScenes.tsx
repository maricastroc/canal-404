import type React from "react";
import { FoodFightHowToPanel, type MilaReloadSlot } from "@/components/art/FoodFightArt";
import { PajamaWarCoverArt } from "@/components/art/PajamaWarCover";
import { P } from "@/lib/palette";
import { Figure } from "../canon/Figure";
import { turnAround } from "../canon/mirror";
import { HOLD_PILLOW, leg, STAND } from "../canon/poses";
import type { Expression, Pose } from "../canon/types";
import type { V } from "../canon/vec";
import { MILA } from "../mila/model";
import type { Look } from "./Stage";

const COVER = { x: 258, floor: 201, h: 110 };
const COVER_POSE: Pose = { ...turnAround(HOLD_PILLOW), head: { view: "threeQuarter", tilt: -4 } };
const RELOAD_SCALE = 1.63;

function Pair({ title, note, before, after, box = "0 0 320 240" }: { title: string; note: string; before: React.ReactNode; after: React.ReactNode; box?: string }) {
  return (
    <div className="mb-8">
      <h3 className="font-display text-lg uppercase">{title}</h3>
      <p className="mb-2 max-w-3xl text-sm text-ink/70">{note}</p>
      <div className="flex flex-wrap gap-4" data-scene={title}>
        {[
          ["Atual", before],
          ["Canônico", after],
        ].map(([label, art]) => (
          <figure key={label as string} className="flex flex-col items-center gap-1" data-variant={label as string}>
            <svg viewBox={box} width={560} height={420} className="rounded-xl border-[3px] border-ink bg-white">
              {art}
            </svg>
            <figcaption className="text-sm font-semibold">{label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function CardPair({ title, note, look }: { title: string; note: string; look: Look }) {
  const reload: MilaReloadSlot = (part, at) => {
    const x = at.grip.x + 92;
    const y = at.neck.y + 113 * RELOAD_SCALE;
    const mu = (p: { x: number; y: number }): V => [(p.x - x) / RELOAD_SCALE, (p.y - y) / RELOAD_SCALE];
    const pose: Pose = {
      id: "reload",
      label: "Repondo o lanche",
      view: "front",
      facing: -1,
      pelvis: STAND,
      near: { arm: { reach: mu(at.grip), bend: 1, hand: "hold" }, leg: leg(3, 0) },
      far: { arm: { reach: mu({ x: x + 58, y: at.tableY + 4 }), bend: -1, hand: "hold" }, leg: leg(3, 0) },
      contact: { kind: "ground" },
    };
    return (
      <g style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
        <Figure model={MILA} pose={pose} x={x} y={y} height={200 * RELOAD_SCALE} expression={look.expression === "neutral" ? "happy" : look.expression} only={part === "body" ? ["legs", "hairBack", "torso", "head", "collar"] : ["arms"]} overlay={look.overlay && part === "arms"} />
      </g>
    );
  };
  return (
    <div className="mb-8">
      <h3 className="font-display text-lg uppercase">{title}</h3>
      <p className="mb-2 max-w-3xl text-sm text-ink/70">{note}</p>
      <div className="flex flex-wrap gap-4" data-scene={title}>
        {[
          ["Atual", undefined],
          ["Canônico", reload],
        ].map(([label, slot]) => (
          <figure key={label as string} className="flex flex-col items-center gap-1" data-variant={label as string}>
            <div className="h-[364px] w-[560px] overflow-hidden rounded-xl border-[3px] border-ink">
              <FoodFightHowToPanel step={2} locale="pt-BR" mila={slot as MilaReloadSlot | undefined} />
            </div>
            <figcaption className="text-sm font-semibold">{label as string}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function MilaScenes({ look }: { look: Look }) {
  const expression: Expression = look.expression === "neutral" ? "happy" : look.expression;
  return (
    <div>
      <Pair
        title="Guerra do Pijama · capa (Mila)"
        note="Mesma capa, só a Mila trocada. O travesseiro fica na frente da barriga e cada mão segura uma ponta por cima do tecido; a cabeça vira em três quartos para o Déco."
        before={<PajamaWarCoverArt locale="pt-BR" />}
        after={
          <PajamaWarCoverArt
            locale="pt-BR"
            mila={
              <g style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
                <ellipse cx={COVER.x} cy={COVER.floor} rx={22} ry={3.6} fill={P.ink} opacity={0.24} />
                <Figure model={MILA} pose={COVER_POSE} x={COVER.x} y={COVER.floor} height={COVER.h} outfit="pajama" expression={expression} maskFace={look.mask} overlay={look.overlay} />
              </g>
            }
          />
        }
      />
      <CardPair
        title="Guerra de Lanche · card “Recarregue”"
        note="Mesmo card, só a Mila trocada. Ela fica atrás da mesa: corpo e cabeça são desenhados antes da mesa (cortados na beirada), os braços depois, com uma mão por cima do sanduíche e a outra apoiada na beirada. Com o braço no tamanho oficial, ela precisa ficar mais perto do sanduíche do que no card atual, onde o braço é esticado."
        look={look}
      />
    </div>
  );
}
