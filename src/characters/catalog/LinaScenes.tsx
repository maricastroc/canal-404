import { BadIdeasLabHowToPanel } from "@/components/art/BadIdeasLabArt";
import { BadIdeasLabCast } from "@/components/art/BadIdeasLabCast";
import { BadIdeasLabCover } from "@/components/art/Covers";
import type { Look } from "./Stage";

export function LinaScenes({ look }: { look: Look }) {
  return (
    <div className="mb-8" style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
      <h3 className="font-display text-lg uppercase">Laboratório · capa, cards e elenco</h3>
      <p className="mb-2 max-w-3xl text-sm text-ink/70">Adotado no jogo: busto da Lina na capa, Lina de jaleco nos cards “Como jogar” e Lina e Bruno atrás da bancada no card de elenco.</p>
      <div className="flex flex-wrap gap-4" data-scene="Laboratório">
        <div className="w-[560px] overflow-hidden rounded-xl border-[3px] border-ink">
          <BadIdeasLabCover decorative />
        </div>
        {([0, 2] as const).map((step) => (
          <div key={step} className="w-[560px] overflow-hidden rounded-xl border-[3px] border-ink">
            <BadIdeasLabHowToPanel step={step} locale="pt-BR" />
          </div>
        ))}
        {(["intro", "win"] as const).map((mood) => (
          <div key={mood} className="w-[360px] rounded-xl border-[3px] border-ink bg-cream p-4">
            <BadIdeasLabCast mood={mood} />
          </div>
        ))}
      </div>
    </div>
  );
}
