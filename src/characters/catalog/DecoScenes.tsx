import type React from "react";
import { OffAirVacationCoverArt } from "@/components/art/OffAirVacationArt";
import { PajamaWarCoverArt } from "@/components/art/PajamaWarCover";
import { P } from "@/lib/palette";
import { DECO } from "../deco/model";
import { ARRIVE, THROW_RELEASE, THROW_WINDUP } from "../deco/poses";
import { Figure } from "../canon/Figure";
import { turnAround } from "../canon/mirror";
import { solve } from "../canon/skeleton";
import type { Expression, Pose } from "../canon/types";
import type { Look } from "./Stage";

const THROW = turnAround(THROW_RELEASE);
const PILLOW_START = { x: 142, y: 144.5 };
const PAJAMA = { floor: 214.5, h: 122 };
const VACATION = { x: 110, feet: 232, h: 118 };

function Pair({ title, note, before, after }: { title: string; note: string; before: React.ReactNode; after: React.ReactNode }) {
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
            <svg viewBox="0 0 320 240" width={560} height={420} className="rounded-xl border-[3px] border-ink bg-white">
              {art}
            </svg>
            <figcaption className="text-sm font-semibold">{label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function Canon({ pose, x, y, h, outfit, expression, look }: { pose: Pose; x: number; y: number; h: number; outfit: string; expression: Expression; look: Look }) {
  return (
    <g style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
      <Figure model={DECO} pose={pose} x={x} y={y} height={h} outfit={outfit} expression={expression} maskFace={look.mask} overlay={look.overlay} />
    </g>
  );
}

function thrower(look: Look) {
  const sk = solve(DECO.body, THROW);
  const s = PAJAMA.h / DECO.height;
  const hand = sk.arms.far.grip;
  const x = PILLOW_START.x - hand[0] * s;
  return (
    <g>
      <ellipse cx={x} cy={PAJAMA.floor} rx={32} ry={4.2} fill={P.ink} opacity={0.24} />
      <Canon pose={THROW} x={x} y={PAJAMA.floor} h={PAJAMA.h} outfit="pajama" expression={look.expression === "neutral" ? "angry" : look.expression} look={look} />
    </g>
  );
}

function GripZoom({ pose, look, label, outfit }: { pose: Pose; look: Look; label: string; outfit: string }) {
  const sk = solve(DECO.body, pose);
  const side = pose.hold?.[0]?.side ?? "near";
  const [gx, gy] = sk.arms[side].grip;
  const r = 40;
  return (
    <figure className="flex flex-col items-center gap-1">
      <svg viewBox={`${gx - r} ${gy - r} ${r * 2} ${r * 2}`} width={300} height={300} className="rounded-xl border-[3px] border-ink bg-white">
        <Figure model={DECO} pose={pose} outfit={outfit} expression={look.expression} overlay={look.overlay} />
      </svg>
      <figcaption className="text-sm">{label}</figcaption>
    </figure>
  );
}

export function DecoScenes({ look }: { look: Look }) {
  return (
    <div>
      <Pair
        title="Guerra do Pijama · capa (Déco)"
        note="Mesma capa, só o Déco trocado. O arremesso sai da mão direita dele, que olhando para a esquerda fica do lado de longe, e a trajetória pontilhada continua começando na ponta dos dedos."
        before={<PajamaWarCoverArt locale="pt-BR" />}
        after={<PajamaWarCoverArt locale="pt-BR" deco={thrower(look)} />}
      />
      <Pair
        title="Férias Fora do Ar · capa"
        note="Mesma capa, só o Déco trocado. A mala de rodinhas fica apoiada no chão e a mão alcança a alça; o mapa fica preso na mão do outro lado. O curativo fica na bochecha esquerda dele."
        before={<OffAirVacationCoverArt />}
        after={
          <OffAirVacationCoverArt
            deco={
              <g>
                <ellipse cx={VACATION.x - 4} cy={VACATION.feet} rx={VACATION.h * 0.28} ry={VACATION.h * 0.06} fill={P.ink} opacity={0.22} />
                <Canon pose={ARRIVE} x={VACATION.x} y={VACATION.feet} h={VACATION.h} outfit="everyday" expression={look.expression === "neutral" ? "surprised" : look.expression} look={look} />
              </g>
            }
          />
        }
      />
      <div className="mb-8">
        <h3 className="font-display text-lg uppercase">Travesseiro · pegada</h3>
        <p className="mb-2 max-w-3xl text-sm text-ink/70">O canto do travesseiro passa pelo punho fechado: o tecido aparece dos dois lados da mão, como no card de início do Pijama.</p>
        <div className="flex flex-wrap gap-4">
          <GripZoom pose={THROW_WINDUP} look={look} label="Preparando o arremesso" outfit="pajama" />
          <GripZoom pose={turnAround(THROW_WINDUP)} look={look} label="Preparando · virado (mesma mão)" outfit="pajama" />
        </div>
      </div>
    </div>
  );
}
