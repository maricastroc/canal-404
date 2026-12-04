"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { CHARACTERS } from "..";
import { HOLD_SWORD, RUN_SWORD_CYCLE } from "../bruno/poses";
import { EXPRESSION_LABELS } from "../canon/face";
import { turnAround } from "../canon/mirror";
import { HOLD_PILLOW, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, LEAN_TABLE } from "../canon/poses";
import type { Expression, Pose } from "../canon/types";
import { validatePose } from "../canon/validate";
import { ARRIVE, THROW_RELEASE, THROW_WINDUP } from "../deco/poses";
import { ALERT_SIDE, PATROL_SIDE } from "../grandma/poses";
import { KID_HEIGHT } from "../canon/units";
import { HANDS_ON_CHEEKS, HOLD_WRENCH } from "../lina/poses";
import { Stage, type Look } from "./Stage";

const Scenes = dynamic(() => import("./Scenes").then((m) => m.Scenes), { ssr: false });
const DecoScenes = dynamic(() => import("./DecoScenes").then((m) => m.DecoScenes), { ssr: false });
const MilaScenes = dynamic(() => import("./MilaScenes").then((m) => m.MilaScenes), { ssr: false });
const LinaScenes = dynamic(() => import("./LinaScenes").then((m) => m.LinaScenes), { ssr: false });
const GrandmaScenes = dynamic(() => import("./GrandmaScenes").then((m) => m.GrandmaScenes), { ssr: false });
const DadScenes = dynamic(() => import("./DadScenes").then((m) => m.DadScenes), { ssr: false });
const TutorialCards = dynamic(() => import("./TutorialCards").then((m) => m.TutorialCards), { ssr: false });
const Lineup = dynamic(() => import("./Lineup").then((m) => m.Lineup), { ssr: false });
const PhaserDemo = dynamic(() => import("./PhaserDemo").then((m) => m.PhaserDemo), { ssr: false });

const EXPRESSIONS = Object.keys(EXPRESSION_LABELS) as Expression[];

const SHEET: Pose[] = [
  IDLE_FRONT,
  { ...IDLE_THREE_QUARTER, id: "idle-3q-left", label: "Três quartos · esquerda", facing: -1 },
  IDLE_THREE_QUARTER,
  { ...IDLE_PROFILE, id: "idle-profile-left", label: "Perfil · esquerda", facing: -1 },
  IDLE_PROFILE,
  IDLE_BACK,
];

const MIRROR: Record<string, { poses: Pose[]; note: string }> = {
  bruno: { poses: [RUN_SWORD_CYCLE[0], HOLD_SWORD], note: "Virar o personagem não é espelhar a imagem. O quadro virado é gerado de novo para o outro lado: a espada continua na mão direita (agora a do lado de longe) e o bolso continua no peito esquerdo." },
  lina: { poses: [HOLD_WRENCH, HANDS_ON_CHEEKS], note: "O lápis fica sempre atrás da orelha esquerda dela: de frente aparece à direita, em três quartos para a direita aparece atrás da cabeça, e no perfil só quando ela olha para a esquerda. A chave inglesa continua na mão esquerda quando ela vira." },
  mila: { poses: [HOLD_PILLOW, LEAN_TABLE, THROW_WINDUP], note: "O grampo de olho fica sempre do lado esquerdo dela: aparece inteiro de frente, na ponta de trás em três quartos para a direita, na frente em três quartos para a esquerda e só espia por cima da cabeça no perfil para a direita. Poses com as duas mãos num objeto são espelhadas pela geometria." },
  grandma: { poses: [PATROL_SIDE, ALERT_SIDE], note: "A lanterna fica sempre na mão direita da Vó: quando ela vira, o quadro é gerado de novo e a lanterna passa para a mão do lado de longe, sem espelhar a imagem." },
  deco: { poses: [THROW_WINDUP, THROW_RELEASE, ARRIVE], note: "O travesseiro continua na mão direita e o curativo continua na bochecha esquerda quando o Déco vira. Poses que tocam o cenário (a mala apoiada no chão) são espelhadas pela geometria: a mão mais perto da alça é a que segura." },
};

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-1.5 text-sm text-ink">
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  );
}

function Section({ id, title, children, note }: { id: string; title: string; children: React.ReactNode; note?: string }) {
  return (
    <section id={id} className="mb-10">
      <h2 className="mb-1 font-display text-2xl uppercase tracking-wide text-ink">{title}</h2>
      {note && <p className="mb-3 max-w-3xl text-sm text-ink/70">{note}</p>}
      <div className="flex flex-wrap items-end gap-4">{children}</div>
    </section>
  );
}

export function CharacterCatalog({ initial }: { initial?: string }) {
  const start = CHARACTERS.find((c) => c.model.id === initial) ?? CHARACTERS[0];
  const [who, setWho] = useState(start.model.id);
  const entry = CHARACTERS.find((c) => c.model.id === who) ?? CHARACTERS[0];
  const { model, poses } = entry;
  const [look, setLook] = useState<Look>({ guides: true, overlay: false, silhouette: false, mask: false, outfit: start.model.defaultOutfit, expression: "neutral" });
  const [xray, setXray] = useState(false);
  const set = (patch: Partial<Look>) => setLook((l) => ({ ...l, ...patch }));
  const pick = (id: string) => {
    const next = CHARACTERS.find((c) => c.model.id === id) ?? CHARACTERS[0];
    setWho(next.model.id);
    setLook((l) => ({ ...l, outfit: next.model.defaultOutfit }));
  };
  const outfit = model.outfits[look.outfit] ? look.outfit : model.defaultOutfit;
  const view = { ...look, outfit };
  const mirror = MIRROR[model.id];
  const adult = model.height > KID_HEIGHT;
  const sheet = adult ? SHEET.map((p) => ({ ...p, frame: "tall" as const })) : SHEET;
  const faces = [IDLE_FRONT, IDLE_THREE_QUARTER, IDLE_PROFILE].map((p) => (adult ? { ...p, frame: "tall" as const } : p));
  return (
    <main className="min-h-screen bg-cream px-6 py-6 text-ink">
      <header className="sticky top-0 z-10 -mx-6 mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-ink/15 bg-cream/95 px-6 py-3 backdrop-blur">
        <h1 className="font-display text-xl uppercase">Catálogo de personagens</h1>
        <select aria-label="Personagem" className="rounded border border-ink/30 bg-white px-2 py-1 text-sm font-semibold" value={who} onChange={(e) => pick(e.target.value)}>
          {CHARACTERS.map((c) => (
            <option key={c.model.id} value={c.model.id}>
              {c.model.name}
            </option>
          ))}
        </select>
        <Toggle label="Linhas-guia" on={look.guides} set={(v) => set({ guides: v })} />
        <Toggle label="Articulações" on={look.overlay} set={(v) => set({ overlay: v })} />
        <Toggle label="Silhueta" on={look.silhouette} set={(v) => set({ silhouette: v })} />
        <Toggle label="Rosto coberto" on={look.mask} set={(v) => set({ mask: v })} />
        {who === "bruno" && <Toggle label="Raio-x" on={xray} set={setXray} />}
        <select aria-label="Roupa" className="rounded border border-ink/30 bg-white px-2 py-1 text-sm" value={outfit} onChange={(e) => set({ outfit: e.target.value })}>
          {Object.values(model.outfits).map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <select aria-label="Expressão" className="rounded border border-ink/30 bg-white px-2 py-1 text-sm" value={look.expression} onChange={(e) => set({ expression: e.target.value as Expression })}>
          {EXPRESSIONS.map((e) => (
            <option key={e} value={e}>
              {EXPRESSION_LABELS[e]}
            </option>
          ))}
        </select>
      </header>

      <section id="scenes" className="mb-10">
        <h2 className="mb-3 font-display text-2xl uppercase tracking-wide text-ink">Cenas reais</h2>
        {who === "deco" ? <DecoScenes look={view} /> : who === "mila" ? <MilaScenes look={view} /> : who === "lina" ? <LinaScenes look={view} /> : who === "grandma" ? <GrandmaScenes look={view} /> : who === "dad" ? <DadScenes look={view} /> : <Scenes look={view} xray={xray} />}
      </section>

      {who === "bruno" && (
        <>
          <section id="tutorial" className="mb-10">
            <h2 className="mb-1 font-display text-2xl uppercase tracking-wide text-ink">Card de tutorial · Operação: Recreio</h2>
            <p className="mb-3 max-w-3xl text-sm text-ink/70">Os três cards de “Como jogar” adotados no jogo, com as poses dos sprites de pulo, golpe e corrida.</p>
            <TutorialCards />
          </section>

          <section id="phaser" className="mb-10">
            <h2 className="mb-1 font-display text-2xl uppercase tracking-wide text-ink">Dentro do jogo (Phaser)</h2>
            <p className="mb-3 max-w-3xl text-sm text-ink/70">Os quatro quadros de corrida que o jogo carrega, exportados por <code>npm run art:characters</code> com um arquivo para cada lado, no mesmo passo de animação do herói (um quadro a cada 52 px percorridos).</p>
            <PhaserDemo />
          </section>
        </>
      )}

      <section id="lineup" className="mb-10">
        <h2 className="mb-1 font-display text-2xl uppercase tracking-wide text-ink">Comparação com as versões atuais</h2>
        <p className="mb-3 max-w-3xl text-sm text-ink/70">Todas as versões de {model.name} no projeto, cortadas pela silhueta e normalizadas na mesma altura (do topo do cabelo à sola). As linhas tracejadas são as do modelo canônico: topo, queixo, quadril e joelho. Onde o queixo, o quadril ou o joelho de uma versão fogem das linhas, a proporção é diferente.</p>
        <Lineup who={who} />
      </section>

      {mirror && (
        <Section id="mirror" title="Espelhamento" note={mirror.note}>
          {mirror.poses.map((p) => (
            <div key={p.id} className="flex gap-2">
              <Stage model={model} pose={p} look={view} height={230} label={`${p.label} · direita`} />
              <Stage model={model} pose={turnAround(p)} look={view} height={230} label={`${p.label} · esquerda (gerado)`} />
            </div>
          ))}
        </Section>
      )}

      <Section id="sheet" title={`Model sheet · ${model.name}`} note="Mesma cabeça, mesmo corpo, mesmas medidas em todas as vistas. Linhas: topo do cabelo, olhos, queixo, quadril, joelho e chão. Régua: 25 u por traço (200 u = altura de uma criança da turma).">
        {sheet.map((p) => (
          <Stage key={p.id} model={model} pose={p} look={view} height={300} />
        ))}
      </Section>

      <Section id="expressions" title="Expressões">
        {EXPRESSIONS.map((e) => (
          <div key={e} className="flex flex-col items-center">
            <div className="flex gap-1">
              {faces.map((p) => (
                <Stage key={p.id} model={model} pose={p} look={{ ...view, expression: e }} frame={adult ? "tallBust" : "bust"} height={150} label="" />
              ))}
            </div>
            <span className="text-xs">{EXPRESSION_LABELS[e]}</span>
          </div>
        ))}
      </Section>

      <section id="validation" className="mb-10">
        <h2 className="mb-1 font-display text-2xl uppercase tracking-wide text-ink">Validação automática</h2>
        <p className="mb-3 max-w-3xl text-sm text-ink/70">Mesmas regras do teste automatizado, nas duas direções: comprimentos fixos, articulações no sentido natural, contato com chão ou assento, cabeça acima do chão, pegada do objeto e enquadramento.</p>
        <ul className="grid max-w-5xl gap-1 text-sm sm:grid-cols-2">
          {poses.map((p) => {
            const bad = [...validatePose(model, p).checks, ...validatePose(model, turnAround(p)).checks].filter((c) => !c.ok);
            return (
              <li key={p.id} className={`rounded px-2 py-1 ${bad.some((c) => c.level === "error") ? "bg-tomato/20" : bad.length ? "bg-sun/30" : "bg-mint/25"}`}>
                <strong>{p.label}</strong> · {bad.length ? bad.map((c) => c.message).join(" · ") : "ok"}
              </li>
            );
          })}
        </ul>
      </section>

      <Section id="poses" title="Poses">
        {poses.map((p) => (
          <Stage key={p.id} model={model} pose={p} look={view} height={240} />
        ))}
      </Section>
    </main>
  );
}
