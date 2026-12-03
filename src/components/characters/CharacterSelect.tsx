"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "@/i18n/Link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Sparkle } from "@/components/art/Badges";
import { RatingStar } from "@/components/art/Icons";
import { Mascot404, type MascotExpression } from "@/components/mascot/Mascot404";
import { SpeechBubble } from "@/components/ui/SpeechBubble";
import { useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import { useSound } from "@/lib/audio/hooks";
import { CHARACTERS, type CharacterId } from "@/lib/characters";
import { gamesIn } from "@/games/registry";
import { KidBust, type Face } from "./Heads";

function Portrait({ id, face, compact = false, className }: { id: CharacterId; face: Face; compact?: boolean; className?: string }) {
  if (id === "404") {
    const map: Record<Face, MascotExpression> = { normal: "happy", happy: "excited", wow: "surprised" };
    return <Mascot404 expression={map[face]} pose={compact ? "peek" : "full"} className={className} />;
  }
  return <KidBust who={id} face={face} className={className} />;
}

const COPY = localized({
  "pt-BR": {
    lines: {
      "404": ["Ei! Isso faz cócegas na antena!", "Sintonizado e pronto pra bagunça!", "Eu tô no ar. Literalmente."],
      lina: ["Me passa a fita adesiva!", "Se explodir, é sinal que funcionou.", "Já volto, vou desmontar a torradeira."],
      bruno: ["Isso não estava no plano.", "Anotado. No caderno 14.", "Probabilidade de dar certo: 12%."],
      deco: ["BORA!", "Quem chegar por último é o Bruno!", "Ops. Isso era importante?"],
      mila: ["...", "A lua piscou pra mim de novo.", "Você também ouviu a geladeira cantar?"],
    } as Record<CharacterId, string[]>,
    pick: "Escolha um personagem",
    poke: "Cutucar",
    likes: "Gosta de",
    dislikes: "Não suporta",
    fact: "Curiosidade",
    appears: "Aparece em",
    soon: "(em breve)",
    room: "Na sala de transmissão, em todo intervalo",
  },
  en: {
    lines: {
      "404": ["Hey! That tickles my antenna!", "Tuned in and ready for chaos!", "I'm on the air. Literally."],
      lina: ["Pass me the duct tape!", "If it explodes, that means it worked.", "Be right back, I'm taking the toaster apart."],
      bruno: ["That wasn't part of the plan.", "Noted. In notebook 14.", "Chance it works: 12%."],
      deco: ["LET'S GO!", "Last one there is Bruno!", "Oops. Was that important?"],
      mila: ["...", "The moon winked at me again.", "Did you hear the fridge singing too?"],
    },
    pick: "Pick a character",
    poke: "Poke",
    likes: "Likes",
    dislikes: "Can't stand",
    fact: "Fun fact",
    appears: "Appears in",
    soon: "(coming soon)",
    room: "In the broadcast room, during every break",
  },
});

export function CharacterSelect() {
  const [selected, setSelected] = useState<CharacterId>("404");
  const [face, setFace] = useState<Face>("normal");
  const [line, setLine] = useState<string | null>(null);
  const [bump, setBump] = useState(0);
  const counter = useRef(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { play, hover } = useSound();
  const locale = useLocale();
  const copy = COPY[locale];
  const characters = CHARACTERS[locale];
  const character = characters.find((c) => c.id === selected)!;
  const games = gamesIn(locale).filter((g) => g.cast.includes(character.id));

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.replace("#", "") as CharacterId;
      if (characters.some((c) => c.id === id)) {
        setSelected(id);
        document.getElementById("profile")?.scrollIntoView({ block: "nearest" });
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [characters]);

  const select = (id: CharacterId) => {
    if (id === selected) return;
    play("pop", { pitch: 0.9 + characters.findIndex((c) => c.id === id) * 0.08 });
    setSelected(id);
    setFace("normal");
    setLine(null);
    history.replaceState(null, "", `#${id}`);
  };

  const poke = () => {
    counter.current += 1;
    const lines = copy.lines[selected];
    play(character.sound);
    setFace(counter.current % 2 ? "wow" : "happy");
    setLine(lines[counter.current % lines.length]);
    setBump((b) => b + 1);
    window.setTimeout(() => setFace("normal"), 1600);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % characters.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + characters.length) % characters.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = characters.length - 1;
    else return;
    event.preventDefault();
    select(characters[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label={copy.pick}
        className="on-dark relative mx-auto flex max-w-5xl flex-wrap justify-center gap-3 rounded-[26px] border-[3px] border-ink bg-plum-800 p-3 shadow-[var(--shadow-ink-lg)] sm:gap-4 sm:p-5"
      >
        <span aria-hidden className="absolute -left-5 -top-6 w-12 rotate-12">
          <Sparkle />
        </span>
        {characters.map((c, i) => {
          const active = c.id === selected;
          return (
            <button
              key={c.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`tab-${c.id}`}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls="profile"
              tabIndex={active ? 0 : -1}
              onClick={() => select(c.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && hover()}
              className={`group relative flex w-[calc(33%-0.75rem)] min-w-24 flex-col items-center overflow-hidden rounded-2xl border-[3px] border-ink pb-2 pt-1 shadow-[var(--shadow-ink)] transition-transform duration-200 sm:w-36 ${c.cardClass} ${
                active ? "-translate-y-2 -rotate-2 scale-105" : "hover:-translate-y-1 hover:rotate-1"
              }`}
            >
              <span className="relative block h-24 w-full sm:h-32">
                <span className="absolute inset-x-2 bottom-0 top-1">
                  <Portrait id={c.id} face={active ? "happy" : "normal"} compact className="h-full w-full" />
                </span>
              </span>
              <span className="mt-1 font-display text-lg uppercase leading-none text-ink sm:text-xl">{c.name}</span>
              <span className="text-[11px] font-bold uppercase tracking-wide text-ink">({c.role})</span>
              {active && (
                <motion.span
                  layoutId="char-marker"
                  className="absolute right-1.5 top-0.5"
                  aria-hidden
                >
                  <RatingStar className="size-6" />
                </motion.span>
              )}
            </button>
          );
        })}
      </div>

      <div
        id="profile"
        role="tabpanel"
        aria-labelledby={`tab-${character.id}`}
        tabIndex={0}
        className="mx-auto mt-10 max-w-5xl scroll-mt-28"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={character.id}
            initial={{ opacity: 0, y: 24, rotate: -1 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="paper grid gap-6 border-[3px] border-ink p-5 shadow-[var(--shadow-ink-lg)] wobbly sm:p-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
          >
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={poke}
                className={`relative grid w-full max-w-xs place-items-center rounded-[28px] border-[3px] border-ink p-4 shadow-[var(--shadow-ink)] transition-transform hover:-rotate-1 active:scale-95 ${character.cardClass}`}
              >
                <span key={bump} className="block w-full" style={{ animation: bump ? "hop 0.45s ease-out" : undefined }}>
                  <Portrait id={character.id} face={face} className="mx-auto w-[86%]" />
                </span>
                <span className="absolute bottom-2 right-3 rounded-md border-2 border-ink bg-cream px-1.5 font-display text-[10px] uppercase tracking-wide text-ink">
                  {copy.poke}<span className="sr-only"> {character.name}</span>!
                </span>
              </button>
              <div className="mt-4 min-h-20 w-full max-w-xs" aria-live="polite">
                <SpeechBubble tail="top" className="font-hand text-xl leading-snug">
                  {line ?? character.catchphrase}
                </SpeechBubble>
              </div>
            </div>
            <div>
              <p className="inline-block -rotate-2 rounded-md border-[3px] border-ink bg-sun px-2 font-display text-sm uppercase tracking-wider text-ink">
                {character.role}
              </p>
              <h2 className="mt-2 font-display text-6xl uppercase leading-none tracking-wide text-ink">{character.name}</h2>
              <p className="mt-3 text-lg leading-relaxed text-ink-soft">{character.bio}</p>
              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border-[3px] border-ink bg-mint/60 p-3">
                  <dt className="font-display text-xs uppercase tracking-widest text-ink">{copy.likes}</dt>
                  <dd className="mt-0.5 leading-snug text-ink">{character.likes}</dd>
                </div>
                <div className="rounded-xl border-[3px] border-ink bg-bubblegum/50 p-3">
                  <dt className="font-display text-xs uppercase tracking-widest text-ink">{copy.dislikes}</dt>
                  <dd className="mt-0.5 leading-snug text-ink">{character.dislikes}</dd>
                </div>
                <div className="rounded-xl border-[3px] border-ink bg-sun/60 p-3 sm:col-span-2">
                  <dt className="font-display text-xs uppercase tracking-widest text-ink">{copy.fact}</dt>
                  <dd className="mt-0.5 font-hand text-xl leading-snug text-ink">{character.fact}</dd>
                </div>
              </dl>
              <div className="mt-5">
                <p className="font-display text-sm uppercase tracking-widest text-ink-soft">
                  {copy.appears}
                </p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {games.length ? (
                    games.map((g) => (
                      <li key={g.slug}>
                        <Link
                          href={`/games/${g.slug}`}
                          className="press inline-flex min-h-10 items-center rounded-lg border-[3px] border-ink bg-cream px-3 font-display text-sm uppercase tracking-wide text-ink shadow-[var(--shadow-ink-sm)]"
                        >
                          {g.title}
                          {g.status === "coming-soon" && <span className="ml-1.5 text-xs text-ink-soft">{copy.soon}</span>}
                        </Link>
                      </li>
                    ))
                  ) : (
                    <li>
                      <Link
                        href="/"
                        className="press inline-flex min-h-10 items-center rounded-lg border-[3px] border-ink bg-cream px-3 font-display text-sm uppercase tracking-wide text-ink shadow-[var(--shadow-ink-sm)]"
                      >
                        {copy.room}
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
