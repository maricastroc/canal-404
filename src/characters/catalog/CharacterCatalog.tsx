"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { BRUNO } from "../bruno/model";
import { BRUNO_POSES, IDLE_BACK, IDLE_FRONT, IDLE_PROFILE, IDLE_THREE_QUARTER, RUN_SWORD_CYCLE, HOLD_SWORD } from "../bruno/poses";
import { turnAround } from "../canon/mirror";
import { EXPRESSION_LABELS } from "../canon/face";
import type { Expression, Pose } from "../canon/types";
import { validatePose } from "../canon/validate";
import { Stage, type Look } from "./Stage";

const Scenes = dynamic(() => import("./Scenes").then((m) => m.Scenes), { ssr: false });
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

export function CharacterCatalog() {
  const [look, setLook] = useState<Look>({ guides: true, overlay: false, silhouette: false, mask: false, outfit: "school", expression: "neutral" });
  const [xray, setXray] = useState(false);
  const set = (patch: Partial<Look>) => setLook((l) => ({ ...l, ...patch }));
  return (
    <main className="min-h-screen bg-cream px-6 py-6 text-ink">
      <header className="sticky top-0 z-10 -mx-6 mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-ink/15 bg-cream/95 px-6 py-3 backdrop-blur">
        <h1 className="font-display text-xl uppercase">Catálogo de personagens · Bruno (piloto)</h1>
        <Toggle label="Linhas-guia" on={look.guides} set={(v) => set({ guides: v })} />
        <Toggle label="Articulações" on={look.overlay} set={(v) => set({ overlay: v })} />
        <Toggle label="Silhueta" on={look.silhouette} set={(v) => set({ silhouette: v })} />
        <Toggle label="Rosto coberto" on={look.mask} set={(v) => set({ mask: v })} />
        <Toggle label="Raio-x" on={xray} set={setXray} />
        <select className="rounded border border-ink/30 bg-white px-2 py-1 text-sm" value={look.outfit} onChange={(e) => set({ outfit: e.target.value })}>
          {Object.values(BRUNO.outfits).map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <select className="rounded border border-ink/30 bg-white px-2 py-1 text-sm" value={look.expression} onChange={(e) => set({ expression: e.target.value as Expression })}>
          {EXPRESSIONS.map((e) => (
            <option key={e} value={e}>
              {EXPRESSION_LABELS[e]}
            </option>
          ))}
        </select>
      </header>

      <section id="scenes" className="mb-10">
        <h2 className="mb-3 font-display text-2xl uppercase tracking-wide text-ink">Cenas reais</h2>
        <Scenes look={look} xray={xray} />
      </section>

      <section id="tutorial" className="mb-10">
        <h2 className="mb-1 font-display text-2xl uppercase tracking-wide text-ink">Card de tutorial · Operação: Recreio</h2>
        <p className="mb-3 max-w-3xl text-sm text-ink/70">Os três cards de “Como jogar” com a mesma arte, o mesmo texto e só o herói trocado.</p>
        <TutorialCards />
      </section>

      <section id="phaser" className="mb-10">
        <h2 className="mb-1 font-display text-2xl uppercase tracking-wide text-ink">Dentro do jogo (Phaser)</h2>
        <p className="mb-3 max-w-3xl text-sm text-ink/70">Os quatro quadros de corrida com espada saem do mesmo componente React, viram SVG por <code>figureSvg()</code> e entram no Phaser como texturas, na mesma altura e no mesmo passo de animação do herói atual (um quadro a cada 52 px percorridos).</p>
        <PhaserDemo />
      </section>

      <section id="lineup" className="mb-10">
        <h2 className="mb-1 font-display text-2xl uppercase tracking-wide text-ink">Comparação com as versões atuais</h2>
        <p className="mb-3 max-w-3xl text-sm text-ink/70">Todas as versões do Bruno no projeto, cortadas pela silhueta e normalizadas na mesma altura (do topo do topete à sola). As linhas tracejadas são as do modelo canônico: topo do cabelo, queixo, quadril e joelho. Onde o queixo, o quadril ou o joelho de uma versão fogem das linhas, a proporção é diferente.</p>
        <Lineup />
      </section>

      <Section id="mirror" title="Espelhamento" note="Virar o personagem não é espelhar a imagem. O quadro virado é gerado de novo para o outro lado: a espada continua na mão direita (agora a do lado de longe) e o bolso continua no peito esquerdo.">
        {[RUN_SWORD_CYCLE[0], HOLD_SWORD].map((p) => (
          <div key={p.id} className="flex gap-2">
            <Stage model={BRUNO} pose={p} look={look} height={230} label={`${p.label} · direita`} />
            <Stage model={BRUNO} pose={turnAround(p)} look={look} height={230} label={`${p.label} · esquerda (gerado)`} />
          </div>
        ))}
      </Section>

      <Section id="sheet" title="Model sheet" note="Mesma cabeça, mesmo corpo, mesmas medidas em todas as vistas. Linhas: topo do cabelo, olhos, queixo, quadril, joelho e chão. Régua: 25 u por traço (200 u = altura do Bruno).">
        {SHEET.map((p) => (
          <Stage key={p.id} model={BRUNO} pose={p} look={look} height={300} />
        ))}
      </Section>

      <Section id="expressions" title="Expressões">
        {EXPRESSIONS.map((e) => (
          <div key={e} className="flex flex-col items-center">
            <div className="flex gap-1">
              {[IDLE_FRONT, IDLE_THREE_QUARTER, IDLE_PROFILE].map((p) => (
                <Stage key={p.id} model={BRUNO} pose={p} look={{ ...look, expression: e }} frame="bust" height={150} label="" />
              ))}
            </div>
            <span className="text-xs">{EXPRESSION_LABELS[e]}</span>
          </div>
        ))}
      </Section>

      <section id="validation" className="mb-10">
        <h2 className="mb-1 font-display text-2xl uppercase tracking-wide text-ink">Validação automática</h2>
        <p className="mb-3 max-w-3xl text-sm text-ink/70">Mesmas regras do teste automatizado: comprimentos fixos, articulações no sentido natural, contato com chão ou assento, cabeça acima do chão, pegada do objeto e enquadramento.</p>
        <ul className="grid max-w-5xl gap-1 text-sm sm:grid-cols-2">
          {BRUNO_POSES.map((p) => {
            const bad = validatePose(BRUNO, p).checks.filter((c) => !c.ok);
            return (
              <li key={p.id} className={`rounded px-2 py-1 ${bad.some((c) => c.level === "error") ? "bg-tomato/20" : bad.length ? "bg-sun/30" : "bg-mint/25"}`}>
                <strong>{p.label}</strong> · {bad.length ? bad.map((c) => c.message).join(" · ") : "ok"}
              </li>
            );
          })}
        </ul>
      </section>

      <Section id="poses" title="Poses">
        {BRUNO_POSES.map((p) => (
          <Stage key={p.id} model={BRUNO} pose={p} look={look} height={240} />
        ))}
      </Section>
    </main>
  );
}
