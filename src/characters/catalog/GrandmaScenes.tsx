import { PastBedtimeCast, PastBedtimeCoverArt, PastBedtimeHowToPanel } from "@/components/art/PastBedtimeArt";
import type { Look } from "./Stage";

export function GrandmaScenes({ look }: { look: Look }) {
  return (
    <div className="mb-8" style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
      <h3 className="font-display text-lg uppercase">Madrugada · capa, card e elenco</h3>
      <p className="mb-2 max-w-3xl text-sm text-ink/70">A Vó de camisola com a lanterna na mão direita: de perfil na capa, com o facho saindo da lente, e de frente, segurando a lanterna com as duas mãos, no card “Pense antes de andar” e no card de abertura.</p>
      <div className="flex flex-wrap gap-4" data-scene="Vó">
        <svg viewBox="0 0 320 240" width={560} height={420} className="rounded-xl border-[3px] border-ink bg-white">
          <PastBedtimeCoverArt />
        </svg>
        <div className="aspect-[200/130] w-[420px] overflow-hidden rounded-xl border-[3px] border-ink">
          <PastBedtimeHowToPanel step={0} locale="pt-BR" />
        </div>
        <div className="w-[360px] rounded-xl border-[3px] border-ink bg-cream p-4">
          <PastBedtimeCast mood="intro" />
        </div>
      </div>
    </div>
  );
}
