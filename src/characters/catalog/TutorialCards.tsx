import { OperationRecessHowToPanel, type HeroSlot } from "@/components/art/OperationRecessArt";
import { getGame } from "@/games/registry";
import { P } from "@/lib/palette";
import { BRUNO } from "../bruno/model";
import { ATTACK, JUMP_SWORD, RUN_SWORD_CYCLE } from "../bruno/poses";
import { Figure } from "../canon/Figure";

const canonHero: HeroSlot = (scene, at) => {
  const pose = scene === "run" ? JUMP_SWORD : scene === "attack" ? ATTACK : RUN_SWORD_CYCLE[0];
  return (
    <g>
      {scene !== "run" && <ellipse cx={at.x} cy={at.feet} rx={at.h * 0.27} ry={at.h * 0.05} fill={P.ink} opacity={0.26} />}
      <Figure model={BRUNO} pose={pose} x={at.x} y={at.feet} height={at.h} expression={scene === "attack" ? "angry" : "happy"} />
    </g>
  );
};

export function TutorialCards() {
  const game = getGame("operation-recess", "pt-BR");
  const steps = game?.howTo ?? [];
  return (
    <div className="flex flex-col gap-6">
      {[
        ["Atual", undefined],
        ["Canônico", canonHero],
      ].map(([label, hero]) => (
        <div key={label as string} data-cards={label as string}>
          <p className="mb-2 text-sm font-semibold">{label as string}</p>
          <ol className="grid max-w-5xl gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className={`paper border-[3px] border-ink p-3 shadow-[var(--shadow-ink)] wobbly-sm ${i === 1 ? "md:translate-y-3 md:rotate-1" : "md:-rotate-1"}`}>
                <div className="aspect-[200/130] overflow-hidden rounded-lg border-[3px] border-ink">
                  <OperationRecessHowToPanel step={i as 0 | 1 | 2} locale="pt-BR" hero={hero as HeroSlot | undefined} />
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
  );
}
