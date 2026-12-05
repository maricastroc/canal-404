import { OperationRecessCast, OperationRecessCoverArt } from "@/components/art/OperationRecessArt";
import { PastBedtimeCast, PastBedtimeCoverArt, PastBedtimeHowToPanel } from "@/components/art/PastBedtimeArt";
import { PajamaWarCoverArt } from "@/components/art/PajamaWarCover";
import { BRUNO } from "../bruno/model";
import { ATTACK, HOLD_SWORD, SIT_IN_BED } from "../bruno/poses";
import { RECESS_SCENES } from "../sprites/operationRecess";
import { Figure } from "../canon/Figure";
import { solve } from "../canon/skeleton";
import type { Pose } from "../canon/types";
import type { Look } from "./Stage";

const BED_SEAT = { x: 52, y: 176, h: 128 };

function RecessAdopted({ look }: { look: Look }) {
  return (
    <div className="mb-8" style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
      <h3 className="font-display text-lg uppercase">Operação: Recreio · capa e elenco</h3>
      <p className="mb-2 max-w-3xl text-sm text-ink/70">Adotado no jogo: Bruno em três quartos com a espada na mão direita na capa, e as mesmas poses do jogo nos cards de abertura, vitória e derrota.</p>
      <div className="flex flex-wrap gap-4" data-scene="Recreio">
        <svg viewBox="0 0 320 240" width={560} height={420} className="rounded-xl border-[3px] border-ink bg-white">
          <OperationRecessCoverArt locale="pt-BR" />
        </svg>
        {(["intro", "win", "lose"] as const).map((mood) => (
          <div key={mood} className="w-[300px] rounded-xl border-[3px] border-ink bg-cream p-4">
            <OperationRecessCast mood={mood} locale="pt-BR" />
          </div>
        ))}
      </div>
    </div>
  );
}

function BedtimeAdopted({ look }: { look: Look }) {
  return (
    <div className="mb-8" style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
      <h3 className="font-display text-lg uppercase">Madrugada · capa, como jogar e elenco</h3>
      <p className="mb-2 max-w-3xl text-sm text-ink/70">Adotado no jogo: Bruno de pijama com o caderno na mão esquerda, de perfil na capa e nos cards de plano e silêncio, de frente na meta e no elenco, com as mesmas poses e caras do jogo.</p>
      <div className="flex flex-wrap gap-4" data-scene="Madrugada">
        <svg viewBox="0 0 320 240" width={560} height={420} className="rounded-xl border-[3px] border-ink bg-white">
          <PastBedtimeCoverArt />
        </svg>
        {([0, 1, 2] as const).map((step) => (
          <div key={step} className="w-[300px] overflow-hidden rounded-xl border-[3px] border-ink">
            <PastBedtimeHowToPanel step={step} locale="pt-BR" />
          </div>
        ))}
        {(["intro", "win", "lose"] as const).map((mood) => (
          <div key={mood} className="w-[300px] rounded-xl border-[3px] border-ink bg-cream p-4">
            <PastBedtimeCast mood={mood} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Canon({ pose, x, y, h, outfit, expression, look }: { pose: Pose; x: number; y: number; h: number; outfit?: string; expression: Look["expression"]; look: Look }) {
  return (
    <g style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
      <Figure model={BRUNO} pose={pose} x={x} y={y} height={h} outfit={outfit} expression={expression} maskFace={look.mask} overlay={look.overlay} />
    </g>
  );
}

function GripZoom({ pose, look, label }: { pose: Pose; look: Look; label: string }) {
  const sk = solve(BRUNO.body, pose);
  const side = pose.hold?.[0]?.side ?? "near";
  const [gx, gy] = sk.arms[side].grip;
  const r = 34;
  return (
    <figure className="flex flex-col items-center gap-1">
      <svg viewBox={`${gx - r} ${gy - r} ${r * 2} ${r * 2}`} width={300} height={300} className="rounded-xl border-[3px] border-ink bg-white">
        <Figure model={BRUNO} pose={pose} expression={look.expression} overlay={look.overlay} />
      </svg>
      <figcaption className="text-sm">{label}</figcaption>
    </figure>
  );
}

export function Scenes({ look, xray }: { look: Look; xray: boolean }) {
  const sitter = (ghost: boolean) => <Canon pose={SIT_IN_BED} x={BED_SEAT.x} y={BED_SEAT.y} h={BED_SEAT.h} outfit="pajama" expression={look.expression === "neutral" ? "surprised" : look.expression} look={ghost ? { ...look, overlay: false } : look} />;
  return (
    <div>
      <RecessAdopted look={look} />
      <BedtimeAdopted look={look} />
      {xray && (
        <div className="mb-8">
          <h3 className="font-display text-lg uppercase">Raio-x da cama</h3>
          <svg viewBox="0 0 320 240" width={560} height={420} className="rounded-xl border-[3px] border-ink bg-white">
            <PajamaWarCoverArt locale="pt-BR" bruno={sitter(false)} />
            <g opacity={0.45}>{sitter(true)}</g>
          </svg>
        </div>
      )}
      <div className="mb-8">
        <h3 className="font-display text-lg uppercase">Espada de papelão · pegada</h3>
        <p className="mb-2 max-w-3xl text-sm text-ink/70">A mão é desenhada em duas camadas: palma atrás do cabo, dedos por cima. O cabo aparece dos dois lados do punho e atravessa a palma (o validador cobra entre 50° e 130° em relação ao antebraço).</p>
        <div className="flex flex-wrap gap-4">
          <GripZoom pose={HOLD_SWORD} look={look} label="Segurando · três quartos" />
          <GripZoom pose={RECESS_SCENES.cover.pose} look={look} label="Investida · três quartos (capa do Recreio)" />
          <GripZoom pose={ATTACK} look={look} label="Atacando · perfil" />
        </div>
      </div>
    </div>
  );
}
