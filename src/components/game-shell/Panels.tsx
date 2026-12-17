"use client";

import dynamic from "next/dynamic";
import Link from "@/i18n/Link";
import { animate, motion, useIsPresent, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { StarBadge } from "@/components/art/Badges";
import { canResume } from "@/games/resume";
import { useCastArt } from "@/components/art/GameCast";
import { ArrowLeftIcon, HouseIcon, MissionIcon, PlayIcon, QuestionIcon, RatingStar, RestartIcon, SpeakerIcon, TrophyIcon, UsersIcon } from "@/components/art/Icons";
import { GAME_LOGOS } from "@/components/art/GameLogos";
import { CheckIcon, ControllerIcon, GiftIcon, LevelsIcon, LockIcon, PennantIcon, ShareIcon } from "@/components/art/Icons";
import { useSchedule } from "@/components/catalog/useSchedule";
import { KidBust } from "@/components/characters/Heads";
import { Mascot404 } from "@/components/mascot/Mascot404";
import { InkButton, InkLink, inkStyle, type Tone } from "@/components/ui/Primitives";
import { IntentLink } from "@/components/ui/IntentLink";
import type { GameMeta } from "@/games/registry";
import type { GameResult, IntroChallenges, IntroMilestone, IntroProgress, LevelGoal, LevelKeepsake, ResultFact, StageGuide, ResultGoal, ResultStanding } from "@/games/types";
import { useCopy, useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import { countOf, formatNumber, ordinal } from "@/i18n/format";
import { localePath } from "@/i18n/locales";
import { SITE_URL } from "@/lib/site";
import { useSound } from "@/lib/audio/hooks";
import { useHydrated, useProgress } from "@/lib/progress/hooks";
import { scrollMotion } from "@/lib/device";
import { useFlatScreen, useNarrowScreen, useTouchScreen, useWideShortScreen } from "@/lib/device";
import type { JoinOutcome } from "@/lib/competition/client";
import { missionOverridesStars } from "@/lib/missions/goals";
import type { MissionState, MissionView } from "@/lib/missions/types";
import { BoardLine, boardVisible, type BoardState } from "./BoardLine";
import { MissionBrief, MissionLine } from "./MissionLine";
import { HowToPlay } from "./HowToPlay";
import { GoalHow } from "./GoalHow";
import { RosterMarks } from "./RosterMarks";

const NextProgram = dynamic(() => import("@/components/catalog/NextProgram").then((m) => m.NextProgram), { ssr: false });
const KeepsakeStrip = dynamic(() => import("@/components/keepsake/KeepsakeStrip").then((m) => m.KeepsakeStrip), { ssr: false });
const UnlockMoment = dynamic(() => import("@/components/keepsake/UnlockMoment").then((m) => m.UnlockMoment), { ssr: false });

function longestWord(text: string) {
  return Math.max(1, ...text.split(/\s+/).map((word) => word.length));
}

const TERTIARY =
  "relative inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1 font-display text-base uppercase tracking-wide text-ink-soft underline decoration-2 underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] hover:text-ink";

export type IntroMission = { view: MissionView; state: MissionState | null };

type LevelWord = NonNullable<GameMeta["levelWord"]>;

const LEVEL: Record<LevelWord, string> = { fase: "level", arena: "arena", pista: "track", etapa: "stage", música: "song" };

const PICK: Record<LevelWord, string> = { fase: "Pick your level", arena: "Pick your arena", pista: "Pick your track", etapa: "Pick a stage", música: "Pick your song" };

const COPY = localized({
  "pt-BR": {
    stars: (count: number, total: number) => `${count} de ${total} estrelas`,
    introLabel: (title: string) => `${title}: tela de apresentação`,
    howTo: "Como jogar",
    soundHint: "Melhor com som: confira se o celular não está no silencioso.",
    soundFirstTitle: "Jogue com som!",
    soundFirstText: "É um jogo de ritmo. Confira se o celular não está no silencioso.",
    missionLink: "Ver a missão de hoje",
    tuning: "Sintonizando a missão…",
    chooseLevel: (word: LevelWord) => (word === "etapa" ? "Escolha uma etapa" : `Escolha sua ${word}`),
    starsTotal: (count: number, total: number) => `${count} de ${total} estrelas`,
    upNext: "A seguir",
    locked: (word: LevelWord): string => (word === "arena" ? "Vença a arena anterior" : word === "pista" ? "Termine a pista anterior para desbloquear." : word === "etapa" ? "Conclua a etapa anterior" : word === "música" ? "Conclua a música anterior para desbloquear." : "Termine a fase anterior"),
    noStars: "Sem estrelas",
    saved: "Sua aventura está salva. Continue de onde parou.",
    adventure: "Sua aventura",
    leftOff: "Você parou aqui",
    startsHere: "Começa aqui",
    showAdventure: "Ver aventura",
    startShort: "Iniciar",
    continueShort: "Continuar",
    newAdventureLabel: "Começar uma nova aventura",
    startOver: "Começar do zero?",
    startOverText: "O progresso salvo desta aventura será apagado.",
    confirmNew: "Sim, nova aventura",
    cancel: "Cancelar",
    startMission: "Começar missão",
    skipMission: "Jogar sem missão",
    continueAdventure: "Continuar aventura",
    newAdventure: "Nova aventura",
    startAdventure: "Começar aventura",
    playLevel: (word: LevelWord, n: number) => `Jogar ${word} ${n}`,
    playSpecial: "Jogar especial",
    play: "Jogar",
    playOnline: "Jogar com amigos",
    showLevels: (word: LevelWord) => `Ver ${word}s`,
    hideHelp: "Esconder instruções",
    record: (value: string) => `Recorde: ${value}`,
    pausedLabel: "Jogo pausado",
    paused: "Pausa",
    napping: "O 404 tirou uma soneca.",
    helpLabel: (title: string) => `Como jogar ${title}`,
    backToPause: "Voltar à pausa",
    resume: "Continuar",
    restart: "Recomeçar",
    quit: "Sair do jogo",
    win: "Vitória!",
    lose: "Fim de jogo",
    winLabel: (title: string) => `Vitória: ${title}`,
    loseLabel: (title: string) => `Fim de jogo: ${title}`,
    bestResult: "Melhor resultado!",
    newRecord: "Novo recorde!",
    standings: "Classificação",
    facts: "Sua corrida",
    goals: "Desafios da pista",
    goalsHeading: "Desafios",
    goalDone: "Cumprido",
    goalNew: "Novo!",
    goalsCount: (count: number, total: number) => `${count} de ${total} feitos`,
    levelOf: (word: LevelWord, n: number, total: number, title: string) => `${word[0].toUpperCase() + word.slice(1)} ${n} de ${total} · ${title}`,
    specialOf: (word: LevelWord, title: string) => `${word[0].toUpperCase() + word.slice(1)} especial · ${title}`,
    special: "Especial de Natal",
    total: "Total",
    retryMission: "Tentar a missão de novo",
    replayLevel: "Refazer fase",
    playAgain: "Jogar de novo",
    nextLevel: (word: LevelWord) => `Próxima ${word}`,
    firstLevel: (word: LevelWord) => `Começar pela ${word} 1`,
    catalog: "Ver catálogo",
    nextGame: "Próximo jogo",
    pickLevel: (word: LevelWord) => `Escolher ${word}`,
    backToRoom: "Voltar à sala",
    share: "Compartilhar",
    linkCopied: "Link copiado!",
    shareWhere: (word: LevelWord, n: number, title: string) => `, ${word} ${n} (${title})`,
    shareSpecial: (title: string) => ` (${title})`,
    shareStars: (game: string, stars: number, where: string) => `Tirei ${countOf(stars, ["estrela", "estrelas"], "pt-BR")} em ${game}${where}.`,
    sharePoints: (game: string, score: number, where: string) => `Fiz ${countOf(score, ["ponto", "pontos"], "pt-BR")} em ${game}${where}.`,
    errorLabel: "Erro no jogo",
    lost: "Sinal perdido",
    lostText: "Não conseguimos sintonizar o jogo. Tenta de novo?",
    retry: "Tentar de novo",
    backToCatalog: "Voltar ao catálogo",
  },
  en: {
    stars: (count: number, total: number) => `${count} of ${total} stars`,
    introLabel: (title: string) => `${title}: title screen`,
    howTo: "How to play",
    soundHint: "Best with sound: check your phone isn't on silent.",
    soundFirstTitle: "Play with sound on!",
    soundFirstText: "It's a rhythm game. Check your phone isn't on silent.",
    missionLink: "See today's mission",
    tuning: "Tuning in the mission…",
    chooseLevel: (word: LevelWord) => PICK[word],
    starsTotal: (count: number, total: number) => `${count} of ${total} stars`,
    upNext: "Up next",
    locked: (word: LevelWord) => (word === "arena" ? "Win the previous arena" : word === "pista" ? "Finish the previous track to unlock." : word === "etapa" ? "Finish the previous stage" : word === "música" ? "Finish the previous song to unlock." : "Finish the previous level"),
    noStars: "No stars",
    saved: "Your adventure is saved. Pick up where you left off.",
    adventure: "Your adventure",
    leftOff: "Left off here",
    startsHere: "Starts here",
    showAdventure: "See adventure",
    startShort: "Start",
    continueShort: "Continue",
    newAdventureLabel: "Start a new adventure",
    startOver: "Start over?",
    startOverText: "The saved progress for this adventure will be erased.",
    confirmNew: "Yes, new adventure",
    cancel: "Cancel",
    startMission: "Start mission",
    skipMission: "Play without the mission",
    continueAdventure: "Continue adventure",
    newAdventure: "New adventure",
    startAdventure: "Start adventure",
    playLevel: (word: LevelWord, n: number) => `Play ${LEVEL[word]} ${n}`,
    playSpecial: "Play special",
    play: "Play",
    playOnline: "Play with friends",
    showLevels: (word: LevelWord) => `See ${LEVEL[word]}s`,
    hideHelp: "Hide instructions",
    record: (value: string) => `Record: ${value}`,
    pausedLabel: "Game paused",
    paused: "Paused",
    napping: "404 is taking a nap.",
    helpLabel: (title: string) => `How to play ${title}`,
    backToPause: "Back to pause",
    resume: "Resume",
    restart: "Restart",
    quit: "Quit game",
    win: "You win!",
    lose: "Game over",
    winLabel: (title: string) => `You win: ${title}`,
    loseLabel: (title: string) => `Game over: ${title}`,
    bestResult: "Best result!",
    newRecord: "New record!",
    standings: "Standings",
    facts: "Your run",
    goals: "Track challenges",
    goalsHeading: "Challenges",
    goalDone: "Done",
    goalNew: "New!",
    goalsCount: (count: number, total: number) => `${count} of ${total} done`,
    levelOf: (word: LevelWord, n: number, total: number, title: string) => `${LEVEL[word][0].toUpperCase() + LEVEL[word].slice(1)} ${n} of ${total} · ${title}`,
    specialOf: (word: LevelWord, title: string) => `Special ${LEVEL[word]} · ${title}`,
    special: "Christmas special",
    total: "Total",
    retryMission: "Try the mission again",
    replayLevel: "Replay level",
    playAgain: "Play again",
    nextLevel: (word: LevelWord) => `Next ${LEVEL[word]}`,
    firstLevel: (word: LevelWord) => `Start from ${LEVEL[word]} 1`,
    catalog: "See catalog",
    nextGame: "Next game",
    pickLevel: (word: LevelWord) => PICK[word],
    backToRoom: "Back to the room",
    share: "Share",
    linkCopied: "Link copied!",
    shareWhere: (word: LevelWord, n: number, title: string) => `, ${LEVEL[word]} ${n} (${title})`,
    shareSpecial: (title: string) => ` (${title})`,
    shareStars: (game: string, stars: number, where: string) => `I got ${countOf(stars, ["star", "stars"], "en")} in ${game}${where}.`,
    sharePoints: (game: string, score: number, where: string) => `I scored ${countOf(score, ["point", "points"], "en")} in ${game}${where}.`,
    errorLabel: "Game error",
    lost: "Signal lost",
    lostText: "We couldn't tune in the game. Try again?",
    retry: "Try again",
    backToCatalog: "Back to the catalog",
  },
});

function useAutoFocus<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const id = window.setTimeout(() => ref.current?.focus({ preventScroll: true }), 60);
    return () => window.clearTimeout(id);
  }, []);
  return ref;
}

export function OverlayFrame({
  children,
  label,
  className = "",
}: {
  children: ReactNode;
  label: string;
  className?: string;
}) {
  const present = useIsPresent();
  return (
    <div
      className={`absolute inset-0 z-30 flex overflow-y-auto overscroll-contain bg-plum-950/70 p-3 pb-(--frame-pb) pt-6 [--frame-pb:max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-[1px] [scrollbar-gutter:stable] sm:p-6 ${present ? "" : "pointer-events-none"}`}
    >
      <motion.div
        role="dialog"
        aria-label={label}
        initial={{ opacity: 0, scale: 0.88, rotate: -2, y: 20 }}
        animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
        exit={{ opacity: 0, scale: 0.94 }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
        className={`paper group/panel relative m-auto w-full border-[3px] border-ink shadow-[var(--shadow-ink-lg)] wobbly ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

export type LevelProgress = { stars: number[]; special: boolean[]; unlocked: number; suggested: number; linked?: boolean };

function CountUp({ value, delay = 0 }: { value: number; delay?: number }) {
  const locale = useLocale();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => formatNumber(Math.round(v), locale));
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const controls = animate(mv, value, reduced ? { duration: 0.01 } : { duration: 0.9, delay, ease: "easeOut" });
    return () => controls.stop();
  }, [mv, value, delay]);
  return (
    <>
      <span className="sr-only">{formatNumber(value, locale)}</span>
      <motion.span aria-hidden>{text}</motion.span>
    </>
  );
}

function GameTitle({ game, compact = false }: { game: GameMeta; compact?: boolean }) {
  const Logo = GAME_LOGOS[game.slug];
  return Logo ? (
    <h1>
      <Logo className={`w-full max-w-md shorter:max-w-xs max-sm:mx-auto [@media(max-height:540px)]:w-40 [@media(max-height:540px)]:max-w-none ${compact ? "max-sm:max-w-[12.5rem]!" : "max-sm:max-w-[16rem]"}`} bare />
    </h1>
  ) : (
    <h1 className="font-display text-4xl uppercase text-ink">{game.title}</h1>
  );
}

function CastPair({ game, happy }: { game: GameMeta; happy?: boolean }) {
  const kids = game.cast.filter((c): c is "lina" | "bruno" | "deco" | "mila" => c !== "404").slice(0, 2);
  return (
    <div className="flex shrink-0">
      {kids.map((k, i) => (
        <KidBust key={k} who={k} face={happy || i === 0 ? "happy" : "wow"} className={`w-20 sm:w-24 ${i ? "-ml-3 rotate-6" : "-rotate-6"}`} />
      ))}
    </div>
  );
}

function MiniStars({ count, total = 3 }: { count: number; total?: number }) {
  const copy = useCopy(COPY);
  return (
    <span role="img" aria-label={copy.stars(count, total)} className="inline-flex gap-0.5">
      {Array.from({ length: total }, (_, i) => (
        <RatingStar key={i} on={i < count} className="size-5" />
      ))}
    </span>
  );
}

function MilestoneLine({ milestone }: { milestone: IntroMilestone }) {
  return (
    <p className={`mt-3 flex items-start gap-2 rounded-lg border-2 px-3 py-2 ${milestone.done ? "border-ink bg-mint" : "border-dashed border-ink/25"}`}>
      <PennantIcon className={`mt-0.5 size-4 ${milestone.done ? "text-ink" : "text-ink-soft"}`} />
      <span className="min-w-0 text-xs leading-snug text-ink-soft">
        <span className="font-display text-sm uppercase tracking-wide text-ink">{milestone.title}</span>{" "}
        <span className="font-display text-sm tabular-nums text-ink">{milestone.count}</span>
        <span aria-hidden> · </span>
        {milestone.note}
      </span>
    </p>
  );
}

function ChallengeList({ challenges }: { challenges: IntroChallenges }) {
  const copy = useCopy(COPY);
  const count = challenges.goals.filter((goal) => goal.done).length;
  return (
    <section className="mt-5 shorter:mt-3">
      <PickHeader title={challenges.title} meta={copy.goalsCount(count, challenges.goals.length)} />
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {challenges.goals.map((goal) => (
          <li key={goal.label} className={`flex items-start gap-2 rounded-xl border-[3px] px-3 py-2.5 ${goal.done ? "border-ink bg-mint" : "border-dashed border-ink/30"}`}>
            <span aria-hidden className={`mt-px grid size-5 shrink-0 place-items-center rounded-full border-2 ${goal.done ? "border-ink bg-cream text-ink" : "border-ink/30"}`}>
              {goal.done ? <CheckIcon className="size-3" /> : null}
            </span>
            <span className={`min-w-0 text-sm font-bold leading-tight ${goal.done ? "text-ink" : "text-ink-soft"}`}>
              {goal.label}
              {goal.done ? <span className="sr-only">{` · ${copy.goalDone}`}</span> : null}
              {goal.marks ? (
                <span className="mt-1.5 block">
                  <RosterMarks marks={goal.marks} label={goal.marksLabel} size="md" />
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function StarRule({ rule }: { rule: NonNullable<GameMeta["starRule"]> }) {
  const copy = useCopy(COPY);
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-sm uppercase tracking-wide text-ink-soft shorter:mt-1.5 max-sm:mt-2.5 [@media(max-height:540px)]:mt-1 [@media(max-height:540px)]:text-xs">
      <span>{rule.label}</span>
      <span className="inline-flex gap-1.5">
        {rule.steps.map((step, i) => (
          <span key={step} className="inline-flex items-center gap-0.5 rounded-md border-2 border-ink bg-cream-2 py-0.5 pl-1 pr-0.5 leading-none tracking-normal text-ink">
            {step}
            <span role="img" aria-label={copy.stars(i + 1, rule.steps.length)} className="inline-flex">
              {Array.from({ length: i + 1 }, (_, k) => (
                <RatingStar key={k} on className="size-3.5" />
              ))}
            </span>
          </span>
        ))}
      </span>
    </p>
  );
}

function SoundHint({ game }: { game: GameMeta }) {
  const copy = useCopy(COPY);
  const touch = useTouchScreen();
  const hydrated = useHydrated();
  const progress = useProgress();
  if (!touch || !hydrated) return null;
  if (game.soundFirst) {
    return (
      <p className="mt-3 flex items-center gap-2.5 rounded-lg border-[3px] border-ink bg-sun px-3 py-2 leading-snug text-ink shorter:mt-2 shorter:py-1.5 [@media(max-height:540px)]:mt-1.5 [@media(max-height:540px)]:py-1 [@media(max-height:540px)]:text-sm">
        <SpeakerIcon className="size-7 shrink-0 [@media(max-height:540px)]:size-5" />
        <span>
          <span className="block font-display uppercase tracking-wide">{copy.soundFirstTitle}</span>{" "}
          <span className="block font-semibold">{copy.soundFirstText}</span>
        </span>
      </p>
    );
  }
  if (!progress.settings.sfx) return null;
  return (
    <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold leading-snug text-ink-soft shorter:mt-1.5 max-sm:mt-2.5 [@media(max-height:540px)]:mt-1 [@media(max-height:540px)]:text-xs">
      <SpeakerIcon className="size-5 shrink-0 [@media(max-height:540px)]:size-4" />
      <span>{copy.soundHint}</span>
    </p>
  );
}

function PickHeader({ title, meta }: { title: string; meta?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
      <h2 className="font-display text-xl uppercase tracking-wide text-ink">{title}</h2>
      {meta ? <p className="whitespace-nowrap font-display text-sm uppercase tracking-wide text-ink-soft">{meta}</p> : null}
    </div>
  );
}

function PickCard({
  badge,
  title,
  text,
  tag,
  art,
  current = false,
  special = false,
  locked = false,
  done = false,
  footer,
  goals,
  goalsHeading,
  goalDone,
  onClick,
}: {
  badge: ReactNode;
  title: string;
  text: string;
  tag?: string;
  art?: string;
  current?: boolean;
  special?: boolean;
  locked?: boolean;
  done?: boolean;
  footer?: ReactNode;
  goals?: LevelGoal[];
  goalsHeading?: string;
  goalDone?: string;
  onClick: () => void;
}) {
  const guided = goals?.some((goal) => goal.how) ?? false;
  const goalList = goals?.length ? (
    <span className={`mt-1.5 grid border-t-2 border-dashed border-ink/15 pt-1.5 ${guided ? "col-span-2 gap-1.5" : "gap-1"}`}>
      {guided && goalsHeading ? <span className="font-display text-[13px] uppercase leading-none tracking-wide text-ink">{goalsHeading}</span> : null}
      {goals.map((goal) => (
        <span key={goal.label} className="flex items-start gap-1.5">
          <span aria-hidden className={`mt-px grid size-3.5 shrink-0 place-items-center rounded-full border-2 ${goal.done ? "border-ink bg-mint text-ink" : "border-ink/30"}`}>
            {goal.done ? <CheckIcon className="size-2" /> : null}
          </span>
          <span className={`min-w-0 font-bold leading-tight ${guided ? "text-[13px]" : "text-[11px]"} ${goal.done || guided ? "text-ink" : "text-ink-soft"}`}>
            {goal.label}
            {goal.done && goalDone ? <span className="sr-only">{` · ${goalDone}`}</span> : null}
            {current && goal.how && !goal.done && !goal.marks ? <GoalHow how={goal.how} className="mt-0.5 text-xs leading-snug text-ink-soft" /> : null}
            {goal.marks ? (
              <span className="mt-1 block">
                <RosterMarks marks={goal.marks} label={goal.marksLabel} size="md" />
              </span>
            ) : null}
          </span>
        </span>
      ))}
    </span>
  ) : null;
  return (
    <>
      {(current || special) && tag ? (
        <span aria-hidden className={`pointer-events-none absolute -top-2.5 right-3 z-10 rotate-2 rounded-md border-2 border-ink px-1.5 font-display text-[11px] uppercase leading-5 tracking-wider ${special ? "bg-tomato text-paper" : "bg-ink text-sun"}`}>
          {tag}
        </span>
      ) : null}
      <button
        type="button"
        disabled={locked}
        aria-current={current ? "step" : undefined}
        onClick={onClick}
        className={`press grid h-full w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 rounded-xl border-ink p-2.5 text-left disabled:cursor-not-allowed disabled:border-dashed disabled:border-ink/45 disabled:opacity-70 disabled:shadow-none ${guided ? "grid-rows-[1fr_auto]" : ""} ${art ? "gap-y-2.5 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.25fr)]" : ""} ${
          current ? "border-4 bg-sun shadow-[var(--shadow-ink)]" : special ? "border-[3px] bg-mint shadow-[var(--shadow-ink-sm)]" : "border-[3px] bg-cream-2 shadow-[var(--shadow-ink-sm)]"
        }`}
      >
        {art ? (
          <span className="col-span-2 block aspect-[2/1] w-full overflow-hidden rounded-lg border-[3px] border-ink bg-plum-800 sm:order-last sm:col-span-1 sm:aspect-auto sm:h-full sm:min-h-36">
            <img src={art} alt="" width={960} height={540} loading="lazy" decoding="async" className="size-full object-cover object-bottom sm:object-[84%_100%]" />
          </span>
        ) : null}
        <span
          className={`relative mt-0.5 grid size-10 shrink-0 place-items-center rounded-full border-[3px] font-display text-lg ${
            locked ? "border-ink/45 bg-cream text-ink-soft" : current ? "border-ink bg-ink text-sun" : special ? "border-ink bg-tomato text-paper" : "border-ink bg-paper text-ink"
          }`}
        >
          {badge}
          {done ? (
            <span className="absolute -bottom-1.5 -right-1.5 grid size-5 place-items-center rounded-full border-2 border-ink bg-lime text-ink">
              <CheckIcon className="size-3" />
            </span>
          ) : null}
        </span>
        <span className="flex min-h-full min-w-0 flex-col">
          <span className="block text-balance font-display text-base uppercase leading-tight text-ink">{title}</span>
          <span className="mt-0.5 block text-xs leading-snug text-ink-soft">{text}</span>
          {footer ? <span className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-1.5">{footer}</span> : null}
          {guided ? null : goalList}
        </span>
        {guided ? goalList : null}
      </button>
    </>
  );
}

type BarAction = {
  key: string;
  label: string;
  icon?: ReactNode;
  tone: "sun" | "cream" | "tomato";
  size?: "lg";
  onClick?: () => void;
  href?: string;
  buttonRef?: Ref<HTMLButtonElement>;
  className?: string;
  expanded?: boolean;
  controls?: string;
  intent?: boolean;
};

const ONLINE_ACTION =
  "text-center max-sm:min-h-11 max-sm:px-2 max-sm:text-[15px] max-sm:leading-tight max-sm:[text-wrap:balance] max-sm:[&_svg]:size-5 max-[380px]:gap-1 max-[380px]:text-sm max-[380px]:tracking-normal max-[380px]:[&>svg]:hidden max-[380px]:[&_svg]:size-4";

const LINK_ROW =
  "flex basis-full flex-wrap items-center gap-x-3 gap-y-1 max-sm:col-span-2 max-sm:justify-center max-sm:gap-x-2 max-sm:[&>*]:px-1 max-sm:[&>*]:text-[15px] max-sm:[&>*]:tracking-normal max-sm:[&_svg]:size-4";

const LOOSE_ROW =
  "mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 max-sm:mt-3 max-sm:gap-x-2 max-sm:[&>*]:px-1 max-sm:[&>*]:text-[15px] max-sm:[&>*]:tracking-normal max-sm:[&_svg]:size-4";

function ActionBar({ actions, links = [], note, className, loose = false }: { actions: BarAction[]; links?: ReactNode[]; note?: ReactNode; className: string; loose?: boolean }) {
  const narrow = useNarrowScreen();
  const main = narrow ? actions.slice(0, 2) : actions;
  const extra = narrow ? actions.slice(2) : [];
  const tail = [
    ...extra.map((a) =>
      a.href && a.intent ? (
        <IntentLink key={a.key} href={a.href} className={TERTIARY}>
          {a.icon} {a.label}
        </IntentLink>
      ) : a.href ? (
        <Link key={a.key} href={a.href} className={TERTIARY}>
          {a.icon} {a.label}
        </Link>
      ) : (
        <button key={a.key} type="button" onClick={a.onClick} aria-expanded={a.expanded} aria-controls={a.controls} className={TERTIARY}>
          {a.icon} {a.label}
        </button>
      ),
    ),
    ...links,
  ];
  const row = tail.length ? <div className={loose ? LOOSE_ROW : LINK_ROW}>{tail}</div> : null;
  return (
    <>
      {loose ? row : null}
      <div data-dock className={`${className} group-has-[input:focus]/panel:static`}>
        {main.map((a, i) => {
        const phone = narrow ? ["max-sm:tracking-normal", i > 0 || a.label.length > 12 ? "max-sm:[&>svg]:hidden" : "", main.length === 1 ? "max-sm:col-span-2" : ""] : [];
        const cls = [a.className, ...phone].filter(Boolean).join(" ");
        const body = (
          <>
            {a.icon}
            {a.icon ? " " : null}
            {a.label}
          </>
        );
        return a.href && a.intent ? (
          <IntentLink key={a.key} href={a.href} className={inkStyle(a.tone, a.size, cls)}>
            {body}
          </IntentLink>
        ) : a.href ? (
          <InkLink key={a.key} href={a.href} tone={a.tone} size={a.size} className={cls}>
            {body}
          </InkLink>
        ) : (
          <InkButton key={a.key} ref={a.buttonRef} tone={a.tone} size={a.size} onClick={a.onClick} aria-expanded={a.expanded} aria-controls={a.controls} className={cls}>
            {body}
          </InkButton>
        );
        })}
        {note}
        {loose ? null : row}
      </div>
    </>
  );
}

function StarBurst({ delay }: { delay: number }) {
  return (
    <motion.svg
      viewBox="-50 -50 100 100"
      aria-hidden
      className="pointer-events-none absolute -inset-[45%] size-[190%]"
      initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
      animate={{ scale: [0.5, 1.12, 1.3], opacity: [0, 1, 0], rotate: 0 }}
      transition={{ delay, duration: 0.5, times: [0, 0.35, 1], ease: "easeOut" }}
    >
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const r0 = i % 2 ? 30 : 27;
        const r1 = i % 2 ? 38 : 45;
        const d = `M${(Math.cos(a) * r0).toFixed(1)} ${(Math.sin(a) * r0).toFixed(1)} L${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)}`;
        return (
          <g key={i} strokeLinecap="round">
            <path d={d} stroke="var(--color-ink)" strokeWidth={7} />
            <path d={d} stroke="var(--color-sun)" strokeWidth={3} />
          </g>
        );
      })}
    </motion.svg>
  );
}

function RewardStars({ stars, className = "" }: { stars: number; className?: string }) {
  const still = useReducedMotion();
  const copy = useCopy(COPY);
  return (
    <div className={`mt-4 flex justify-center gap-2 max-sm:mt-2 shorter:mt-2 ${className}`} aria-label={copy.stars(stars, 3)} role="img">
      {[0, 1, 2].map((i) => {
        const earned = i < stars;
        const delay = 0.3 + i * 0.18;
        return (
          <div key={i} className="relative w-12 sm:w-20 sm:shorter:w-14">
            {earned && !still ? <StarBurst delay={delay + 0.12} /> : null}
            <motion.div
              initial={still ? false : earned ? { scale: 2.2, rotate: -30, y: -18, opacity: 0 } : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, y: 0, opacity: earned ? 1 : 0.3 }}
              transition={earned ? { delay, type: "spring", stiffness: 560, damping: 14, mass: 0.7, opacity: { delay, duration: 0.08 } } : { delay, duration: 0.25 }}
              className={`relative ${earned ? "" : "grayscale"}`}
            >
              <StarBadge color={earned ? "sun" : "plum"} className="w-full" />
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

export function IntroPanel({
  game,
  highScore,
  levels,
  levelGoals = null,
  progress = null,
  milestone = null,
  keepsakes = null,
  challenges = null,
  showHelp,
  onToggleHelp,
  onPlay,
  onNew,
  mission = null,
  missionPending = false,
  missionNotice = null,
  onStartMission,
  onSkipMission,
  onlineHref = null,
}: {
  game: GameMeta;
  highScore: number;
  levels?: LevelProgress;
  levelGoals?: LevelGoal[][] | null;
  progress?: IntroProgress | null;
  milestone?: IntroMilestone | null;
  keepsakes?: Partial<Record<string, LevelKeepsake>> | null;
  challenges?: IntroChallenges | null;
  showHelp: boolean;
  onToggleHelp: () => void;
  onPlay: (level?: number) => void;
  onNew?: () => void;
  mission?: IntroMission | null;
  missionPending?: boolean;
  missionNotice?: string | null;
  onStartMission?: () => void;
  onSkipMission?: () => void;
  onlineHref?: string | null;
}) {
  const playRef = useAutoFocus<HTMLButtonElement>();
  const hasMission = Boolean(mission);
  useEffect(() => {
    if (missionPending) return;
    const id = window.setTimeout(() => {
      if (!document.activeElement || document.activeElement === document.body) playRef.current?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(id);
  }, [missionPending, hasMission, playRef]);
  const locale = useLocale();
  const copy = COPY[locale];
  const [saved] = useState(() => (game.resumable ? canResume(game.slug, game.resumable) : false));
  const [confirming, setConfirming] = useState(false);
  const resume = Boolean(game.resumable && saved);
  const leveled = Boolean(game.levels && levels);
  const word = game.levelWord ?? "fase";
  const castArt = useCastArt(game.slug);
  const totalStars = levels ? levels.stars.reduce((a, b, i) => (levels.special[i] ? a : a + b), 0) : 0;
  const campaignCount = levels ? levels.special.filter((special) => !special).length : 0;
  const suggested = levels ? (levels.special[levels.suggested] ? levels.suggested : Math.min(levels.suggested, levels.unlocked)) : 0;
  const picking = !mission && !missionPending && leveled && Boolean(game.levels && levels);
  const narrow = useNarrowScreen();
  const adventure = narrow && progress && !mission && !missionPending && !picking ? progress : null;
  const sectioned = picking || Boolean(adventure);
  const confirmRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (confirming) confirmRef.current?.scrollIntoView({ block: "nearest", behavior: scrollMotion() });
  }, [confirming]);
  const linkedRef = useRef<HTMLLIElement>(null);
  const showLinked = picking && !showHelp && Boolean(levels?.linked);
  useEffect(() => {
    if (!showLinked) return;
    const id = window.setTimeout(() => linkedRef.current?.scrollIntoView({ block: "center", behavior: scrollMotion() }), 350);
    return () => window.clearTimeout(id);
  }, [showLinked]);
  const begin = game.resumable && onNew ? (resume ? () => onPlay() : onNew) : () => onPlay(leveled ? suggested : undefined);
  const howFirst = narrow && !picking && !adventure && !mission && !missionPending && !(game.resumable && onNew);
  const recordText = copy.record(highScore > 0 ? formatNumber(highScore, locale) : "—");
  const helpAction: BarAction = {
    key: "help",
    label: showHelp ? (picking ? copy.showLevels(word) : adventure ? copy.showAdventure : copy.hideHelp) : copy.howTo,
    tone: "cream",
    onClick: onToggleHelp,
    expanded: showHelp,
    controls: "how-to-play-panel",
  };
  const playIcon = <PlayIcon className="size-7 text-ink" />;
  const introActions: BarAction[] = adventure
    ? [{ key: "play", label: game.resumable ? (resume ? copy.continueShort : copy.startShort) : copy.play, icon: playIcon, tone: "sun", size: "lg", onClick: begin, buttonRef: playRef }, helpAction]
    : mission
      ? mission.state === "completed" && leveled
        ? [
            { key: "play", label: levels?.special[suggested] ? copy.playSpecial : copy.playLevel(word, suggested + 1), icon: playIcon, tone: "sun", size: "lg", onClick: () => onPlay(suggested), buttonRef: playRef },
            { key: "mission", label: copy.retryMission, icon: <MissionIcon className="size-5 text-ink" />, tone: "cream", onClick: onStartMission },
            helpAction,
          ]
        : [
            { key: "mission", label: copy.startMission, icon: <MissionIcon className="size-7 text-ink" />, tone: "sun", size: "lg", onClick: onStartMission, buttonRef: playRef },
            { key: "skip", label: copy.skipMission, tone: "cream", onClick: onSkipMission },
            helpAction,
          ]
      : game.resumable && onNew
        ? resume
          ? [
              { key: "play", label: copy.continueAdventure, icon: playIcon, tone: "sun", size: "lg", onClick: () => onPlay(), buttonRef: playRef },
              { key: "new", label: copy.newAdventure, icon: <RestartIcon className="size-5" />, tone: "cream", onClick: () => setConfirming(true), expanded: confirming },
              helpAction,
            ]
          : [{ key: "play", label: copy.startAdventure, icon: playIcon, tone: "sun", size: "lg", onClick: onNew, buttonRef: playRef }, helpAction]
        : [
            { key: "play", label: leveled ? (levels?.special[suggested] ? copy.playSpecial : copy.playLevel(word, suggested + 1)) : copy.play, icon: playIcon, tone: "sun", size: "lg", onClick: () => onPlay(leveled ? suggested : undefined), buttonRef: playRef },
            ...(onlineHref ? [{ key: "online", label: copy.playOnline, icon: <UsersIcon className="size-5" />, tone: "cream" as const, href: onlineHref, intent: true, className: ONLINE_ACTION }] : []),
            ...(howFirst ? [] : [helpAction]),
          ];
  const help = (
    <div id="how-to-play-panel" className={sectioned ? "" : "mt-5 border-t-[3px] border-dashed border-ink/30 pt-4"}>
      {sectioned ? <h2 className="mb-3 font-display text-xl uppercase tracking-wide text-ink">{copy.howTo}</h2> : null}
      <HowToPlay game={game} />
    </div>
  );
  return (
    <OverlayFrame
      label={copy.introLabel(game.title)}
      className={`flex max-w-3xl flex-col p-5 sm:p-7 shorter:py-4 max-sm:py-5 flat:block [@media(max-height:540px)]:p-4 ${adventure || howFirst ? "max-sm:min-h-full" : "max-sm:block"}`}
    >
      <div className="grid shrink-0 items-center gap-4 sm:grid-cols-[1fr_auto]">
        <div className="[@media(max-height:540px)]:flex [@media(max-height:540px)]:items-center [@media(max-height:540px)]:gap-4">
          <GameTitle game={game} compact={picking} />
          <div className="[@media(max-height:540px)]:min-w-0">
            <p className="mt-2 text-lg font-semibold leading-snug text-ink shorter:mt-1 shorter:text-base max-sm:mt-3 max-sm:text-base [@media(max-height:540px)]:mt-0 [@media(max-height:540px)]:text-sm">{game.objective}</p>
            {game.starRule ? <StarRule rule={game.starRule} /> : null}
            <SoundHint game={game} />
          </div>
        </div>
        <div className="hidden sm:block [@media(max-height:540px)]:hidden">{castArt ? castArt({ mood: "intro", locale }) : castArt === null ? <CastPair game={game} /> : null}</div>
      </div>
      <div
        data-testid="intro-body"
        tabIndex={showHelp ? 0 : undefined}
        role={showHelp ? "region" : undefined}
        aria-label={showHelp ? copy.howTo : undefined}
        className="-mx-2 flex-1 px-2 pb-1 outline-none focus-visible:ring-4 focus-visible:ring-sun"
      >
        {missionNotice ? (
          <p role="status" className="mt-4 rounded-lg border-[3px] border-ink bg-sun px-3 py-2 font-semibold leading-snug text-ink">
            {missionNotice}{" "}
            <Link href="/mission" className="underline decoration-2 underline-offset-2">
              {copy.missionLink}
            </Link>
            .
          </p>
        ) : null}
        {mission ? <MissionBrief view={mission.view} state={mission.state} /> : null}
        {missionPending ? (
          <p role="status" className="mt-4 animate-pulse rounded-xl border-[3px] border-ink bg-plum-800 px-3 py-3 font-display uppercase tracking-wider text-sun">
            {copy.tuning}
          </p>
        ) : null}
        {sectioned && showHelp ? <div className="mt-5 shorter:mt-3">{help}</div> : null}
        {howFirst ? (
          <div id="how-to-play-panel" className="mt-5 shorter:mt-3">
            <div className="mb-3">
              <PickHeader title={copy.howTo} meta={recordText} />
            </div>
            <HowToPlay game={game} />
          </div>
        ) : null}
        {challenges && challenges.goals.length > 0 && !picking && !adventure && !mission && !missionPending ? <ChallengeList challenges={challenges} /> : null}
        {adventure && !showHelp ? (
          <div className="mt-5 shorter:mt-3">
            <PickHeader title={copy.adventure} meta={recordText} />
            <div className="relative mt-3 pt-1">
              <PickCard
                badge={<MissionIcon className="size-5" />}
                title={adventure.title}
                text={adventure.text}
                tag={resume ? copy.leftOff : copy.startsHere}
                current
                footer={adventure.stats.map((stat) => (
                  <span key={stat.label} className="font-display text-[11px] uppercase tracking-wider text-ink-soft">
                    {stat.label} <span className="text-ink">{stat.value}</span>
                  </span>
                ))}
                onClick={begin}
              />
            </div>
            {resume && onNew && !confirming ? (
              <div className="mt-2 flex justify-end">
                <button type="button" onClick={() => setConfirming(true)} aria-expanded={confirming} className={`${TERTIARY} text-sm`}>
                  <RestartIcon className="size-4" /> {copy.newAdventure}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
        {picking && !showHelp && game.levels && levels && (
          <div className="mt-5 shorter:mt-3">
            <PickHeader title={copy.chooseLevel(word)} meta={copy.starsTotal(totalStars, campaignCount * 3)} />
            <ol className="mt-3 grid gap-x-2.5 gap-y-3 pt-1 sm:grid-cols-2 lg:grid-cols-3">
              {game.levels.map((level, i) => {
                const special = levels.special[i];
                const locked = !special && i > levels.unlocked;
                const done = !locked && levels.stars[i] > 0;
                const current = !locked && i === suggested;
                const keepsake = locked ? null : (keepsakes?.[level.id] ?? null);
                const card = (
                  <PickCard
                    badge={locked ? <LockIcon className="size-5" /> : special ? <GiftIcon className="size-5" /> : i + 1}
                    title={level.title}
                    text={locked ? copy.locked(word) : level.goal}
                    tag={special ? copy.special : copy.upNext}
                    art={level.art}
                    special={special}
                    current={current}
                    locked={locked}
                    done={done}
                    goals={locked ? undefined : levelGoals?.[i]}
                    goalsHeading={copy.goalsHeading}
                    goalDone={copy.goalDone}
                    footer={
                      locked ? null : (
                        <>
                          <MiniStars count={levels.stars[i]} />
                          {done ? null : <span className="font-display text-[11px] uppercase tracking-wider text-ink-soft">{copy.noStars}</span>}
                        </>
                      )
                    }
                    onClick={() => onPlay(i)}
                  />
                );
                return (
                  <li key={level.id} ref={current && levels.linked ? linkedRef : undefined} className={`${keepsake ? "flex flex-col gap-2" : "relative"} ${level.art ? "sm:col-span-2" : ""}`}>
                    {keepsake ? (
                      <>
                        <div className="relative flex-1">{card}</div>
                        <KeepsakeStrip keepsake={keepsake} from="levels" />
                      </>
                    ) : (
                      card
                    )}
                  </li>
                );
              })}
            </ol>
            {milestone ? <MilestoneLine milestone={milestone} /> : null}
          </div>
        )}
        {resume && !adventure && <p className="mt-4 font-hand text-xl leading-snug text-ink-soft">{copy.saved}</p>}
        {confirming && !(adventure && showHelp) ? <NewAdventureConfirm boxRef={confirmRef} onConfirm={onNew} onCancel={() => setConfirming(false)} /> : null}
        {showHelp && !sectioned && !howFirst ? help : null}
      </div>
      <ActionBar
        className={`mt-5 flex shrink-0 flex-wrap items-center gap-3 shorter:mt-3 sm:sticky sm:-bottom-6 sm:z-10 sm:-mx-7 sm:-mb-7 sm:rounded-b-[inherit] sm:border-t-[3px] sm:border-ink sm:px-7 sm:py-4 sm:paper sm:shorter:-mb-4 sm:shorter:py-3 flat:sticky flat:-bottom-6 flat:z-10 flat:-mx-4 flat:-mb-4 flat:mt-3 flat:rounded-b-[inherit] flat:border-t-[3px] flat:border-ink flat:px-4 flat:py-2.5 flat:paper max-sm:sticky max-sm:-bottom-(--frame-pb) max-sm:z-10 max-sm:-mx-5 max-sm:-mb-5 max-sm:mt-4 max-sm:grid max-sm:grid-cols-2 max-sm:gap-2 max-sm:rounded-b-[inherit] max-sm:border-t-[3px] max-sm:border-ink max-sm:px-4 max-sm:pb-[max(1rem,env(safe-area-inset-bottom))] max-sm:pt-3 max-sm:paper max-sm:[&>button]:min-h-11 max-sm:[&>button]:px-2 max-sm:[&>button]:text-[15px] max-[380px]:[&>button>svg]:hidden max-sm:[&>button_svg]:size-5 max-sm:[&>p]:col-span-2 max-sm:[&>p]:justify-center max-[380px]:[&>button]:gap-1 max-[380px]:[&>button]:leading-tight max-[380px]:[&>button]:[text-wrap:balance] max-[380px]:[&>button]:text-sm max-[380px]:[&>button]:tracking-normal max-[380px]:[&_svg]:size-4 ${missionPending ? "invisible" : ""}`}
        actions={introActions}
        note={
          !leveled && !mission && !adventure && !howFirst ? (
            <p className="flex items-center gap-1.5 px-1 font-display text-sm uppercase leading-none tracking-wide text-ink-soft">
              <TrophyIcon className="size-4" />
              <span>{copy.record(highScore > 0 ? formatNumber(highScore, locale) : "—")}</span>
            </p>
          ) : null
        }
      />
    </OverlayFrame>
  );
}

function NewAdventureConfirm({ boxRef, onConfirm, onCancel }: { boxRef: Ref<HTMLDivElement>; onConfirm?: () => void; onCancel: () => void }) {
  const copy = COPY[useLocale()];
  return (
    <div ref={boxRef} role="alertdialog" aria-label={copy.newAdventureLabel} className="mt-5 scroll-mb-28 rounded-xl border-[3px] border-ink bg-cream-2 p-4">
      <p className="font-display text-lg uppercase tracking-wide text-ink">{copy.startOver}</p>
      <p className="mt-1 leading-snug text-ink-soft">{copy.startOverText}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <InkButton tone="tomato" onClick={onConfirm}>
          <RestartIcon className="size-5" /> {copy.confirmNew}
        </InkButton>
        <InkButton tone="cream" onClick={onCancel}>
          {copy.cancel}
        </InkButton>
      </div>
    </div>
  );
}

export type PauseAlbum = { node: ReactNode; label: string; open: boolean; onToggle: () => void };

export function PausePanel({
  game,
  onResume,
  onRestart,
  showHelp,
  onToggleHelp,
  guide,
  album,
  onLevels,
}: {
  game: GameMeta;
  onResume: () => void;
  onRestart?: () => void;
  showHelp: boolean;
  onToggleHelp: () => void;
  guide?: StageGuide | null;
  album?: PauseAlbum;
  onLevels?: () => void;
}) {
  const copy = useCopy(COPY);
  const word = game.levelWord ?? "fase";
  const narrow = useNarrowScreen();
  const resumeRef = useRef<HTMLButtonElement>(null);
  const howToRef = useRef<HTMLButtonElement>(null);
  const helpTitleRef = useRef<HTMLHeadingElement>(null);
  const albumRef = useRef<HTMLDivElement>(null);
  const lastView = useRef<boolean | null>(null);
  const present = useIsPresent();
  const showAlbum = Boolean(album?.open) && !showHelp;
  useEffect(() => {
    if (!present) return;
    const leavingHelp = lastView.current === true && !showHelp;
    lastView.current = showHelp;
    const id = window.setTimeout(() => {
      const target = showAlbum ? albumRef.current?.querySelector<HTMLElement>("h2") : showHelp ? helpTitleRef.current : leavingHelp ? howToRef.current : resumeRef.current;
      target?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(id);
  }, [showHelp, showAlbum, present]);
  const fade = { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.18, ease: "easeOut" as const } };
  const label = showAlbum && album ? album.label : showHelp ? copy.helpLabel(game.title) : copy.pausedLabel;
  const footer =
    "sticky z-10 mt-5 flex gap-3 rounded-b-[inherit] border-t-[3px] border-ink paper max-sm:-bottom-(--frame-pb) max-sm:-mx-5 max-sm:-mb-5 max-sm:mt-4 max-sm:flex-col max-sm:px-4 max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-sm:pt-3 max-sm:[&>button]:min-h-12 max-sm:[&>button]:w-full sm:-bottom-6 sm:-mx-7 sm:-mb-7 sm:px-7 sm:py-4 flat:-bottom-6 flat:-mx-4 flat:-mb-4 flat:mt-3 flat:px-4 flat:py-2.5";
  if (showAlbum && album) {
    return (
      <OverlayFrame label={label} className="max-w-3xl p-5 sm:p-7 flat:p-4">
        <motion.div key="album" ref={albumRef} {...fade}>
          {album.node}
          <div className={footer}>
            <InkButton tone="sun" onClick={onResume}>
              <PlayIcon className="size-5 text-ink" /> {copy.resume}
            </InkButton>
            <InkButton tone="cream" onClick={album.onToggle}>
              <ArrowLeftIcon className="size-5" /> {copy.backToPause}
            </InkButton>
          </div>
        </motion.div>
      </OverlayFrame>
    );
  }
  const help = (
    <motion.div key="help" {...fade}>
      <div className="flex items-center gap-3 sm:gap-4">
        <Mascot404 expression="sleepy" className="w-14 shrink-0 -rotate-3 sm:w-16 [@media(max-height:420px)]:w-11" />
        <div className="min-w-0">
          <p className="font-display text-sm uppercase tracking-wider text-ink-soft">{game.title}</p>
          <h2 ref={helpTitleRef} tabIndex={-1} className="mt-1 font-display text-[2rem] uppercase leading-none tracking-wide text-ink outline-none! max-[359px]:text-3xl min-[400px]:text-4xl sm:text-5xl">
            {copy.howTo}
          </h2>
        </div>
      </div>
      <div className="mt-4 border-t-[3px] border-dashed border-ink/30 pt-4 sm:mt-5">
        <HowToPlay game={game} guide={guide} />
      </div>
      <div className="mt-5 flex max-sm:sticky max-sm:-bottom-(--frame-pb) max-sm:z-10 max-sm:-mx-5 max-sm:-mb-5 max-sm:mt-4 max-sm:rounded-b-[inherit] max-sm:border-t-[3px] max-sm:border-ink max-sm:px-4 max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-sm:pt-3 max-sm:paper max-sm:[&>button]:min-h-14 max-sm:[&>button]:w-full flat:sticky flat:-bottom-6 flat:z-10 flat:-mx-4 flat:-mb-4 flat:mt-3 flat:rounded-b-[inherit] flat:border-t-[3px] flat:border-ink flat:px-4 flat:py-2.5 flat:paper [@media(max-height:420px)]:max-sm:-mb-3 [@media(max-height:420px)]:max-sm:[&>button]:min-h-11">
        <InkButton tone="cream" onClick={onToggleHelp}>
          <ArrowLeftIcon className="size-5" /> {copy.backToPause}
        </InkButton>
      </div>
    </motion.div>
  );
  if (narrow) {
    return (
      <OverlayFrame label={label} className="p-5 [@media(max-height:420px)]:py-3">
        {showHelp ? (
          help
        ) : (
          <motion.div key="pause" {...fade}>
            <div className="flex items-center gap-3">
              <Mascot404 expression="sleepy" className="w-[4.5rem] shrink-0 -rotate-3 max-[359px]:w-16 [@media(max-height:420px)]:w-11" />
              <div className="min-w-0 [@media(max-height:420px)]:flex [@media(max-height:420px)]:items-baseline [@media(max-height:420px)]:gap-3">
                <h2 className="font-display text-4xl uppercase leading-none tracking-wide text-ink [@media(max-height:420px)]:text-3xl">{copy.paused}</h2>
                <p className="mt-1 text-pretty font-hand text-lg leading-snug text-ink-soft [@media(max-height:420px)]:mt-0">{copy.napping}</p>
              </div>
            </div>
            <div className="sticky -bottom-(--frame-pb) z-10 -mx-5 -mb-5 mt-4 flex flex-col gap-2 rounded-b-[inherit] border-t-[3px] border-ink px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 paper [&>button]:min-h-14 [&>button]:py-2 [@media(max-height:420px)]:-mb-3 [@media(max-height:420px)]:mt-3 [@media(max-height:420px)]:grid [@media(max-height:420px)]:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] [@media(max-height:420px)]:pt-2 [@media(max-height:420px)]:[&>button]:min-h-11">
              <InkButton ref={resumeRef} tone="sun" size="lg" onClick={onResume} className="w-full">
                <PlayIcon className="size-7 text-ink" /> {copy.resume}
              </InkButton>
              <div className="grid grid-cols-2 gap-2 [&>button]:min-h-11 [&>button]:px-2 [&>button]:text-base [&>button]:leading-tight [&>button]:tracking-normal [&>button]:[text-wrap:balance] max-[380px]:[&>button]:gap-1.5 max-[380px]:[&>button]:text-[15px]">
                {onRestart ? (
                  <InkButton tone="mint" onClick={onRestart}>
                    <RestartIcon className="size-5" /> {copy.restart}
                  </InkButton>
                ) : null}
                <InkButton ref={howToRef} tone="cream" onClick={onToggleHelp} className={onRestart ? "" : "col-span-2"}>
                  <QuestionIcon className="size-5" /> {copy.howTo}
                </InkButton>
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 [@media(max-height:420px)]:col-span-2 [@media(max-height:420px)]:mt-0 [@media(max-height:420px)]:[&>*]:py-0">
                {onLevels ? (
                  <button type="button" onClick={onLevels} className={TERTIARY}>
                    <LevelsIcon className="size-4" /> {copy.pickLevel(word)}
                  </button>
                ) : null}
                <Link href={`/games/${game.slug}`} className={TERTIARY}>
                  <ArrowLeftIcon className="size-4" /> {copy.quit}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </OverlayFrame>
    );
  }
  return (
    <OverlayFrame label={label} className="max-w-2xl p-5 sm:p-7 flat:p-4">
      {showHelp ? (
        help
      ) : (
        <motion.div key="pause" {...fade}>
          <div className="flex items-center gap-4">
            <Mascot404 expression="sleepy" className="w-24 shrink-0" />
            <div>
              <h2 className="font-display text-5xl uppercase tracking-wide text-ink">{copy.paused}</h2>
              <p className="font-hand text-xl text-ink-soft">{copy.napping}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <InkButton ref={resumeRef} tone="sun" onClick={onResume}>
              <PlayIcon className="size-5 text-ink" /> {copy.resume}
            </InkButton>
            {onRestart ? (
              <InkButton tone="mint" onClick={onRestart}>
                <RestartIcon className="size-5" /> {copy.restart}
              </InkButton>
            ) : null}
            <InkButton ref={howToRef} tone="cream" onClick={onToggleHelp}>
              <QuestionIcon className="size-5" /> {copy.howTo}
            </InkButton>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 flat:mt-4">
            {onLevels ? (
              <InkButton tone="cream" size="sm" onClick={onLevels} className="px-4">
                <LevelsIcon className="size-4" /> {copy.pickLevel(word)}
              </InkButton>
            ) : null}
            <InkLink href={`/games/${game.slug}`} tone="cream" size="sm" className="px-4">
              <ArrowLeftIcon className="size-4" /> {copy.quit}
            </InkLink>
          </div>
        </motion.div>
      )}
    </OverlayFrame>
  );
}

function ShareResult({ game, result }: { game: GameMeta; result: GameResult }) {
  const locale = useLocale();
  const copy = COPY[locale];
  const { play } = useSound();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(id);
  }, [copied]);
  const share = async () => {
    play("click");
    const where = result.level ? (result.level.special ? copy.shareSpecial(result.level.title) : copy.shareWhere(game.levelWord ?? "fase", result.level.index + 1, result.level.title)) : "";
    const text = result.stars > 0 ? copy.shareStars(game.title, result.stars, where) : copy.sharePoints(game.title, result.score, where);
    const url = `${SITE_URL}${localePath(locale, `/games/${game.slug}`)}?utm_source=share`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: game.title, text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <>
      <button type="button" onClick={share} className={TERTIARY}>
        {copied ? <CheckIcon className="size-4" /> : <ShareIcon className="size-4" />} {copied ? copy.linkCopied : copy.share}
      </button>
      <span role="status" className="sr-only">
        {copied ? copy.linkCopied : ""}
      </span>
    </>
  );
}

const BLOCK_HEIGHT = { standings: 117, facts: 59, goals: 80, guidedGoals: 180, row: 38, total: 70, note: 28, mission: 146, board: 202, actions: 94 };

export function ResultPanel({
  game,
  result,
  isRecord,
  recordNote,
  board,
  mission = null,
  onJoin,
  onRestart,
  onNext,
  onSpecial,
  fromStart = false,
  onLevels,
  onAlt,
}: {
  game: GameMeta;
  result: GameResult;
  isRecord: boolean;
  recordNote: string;
  board?: BoardState | null;
  mission?: MissionView | null;
  onJoin?: (nickname: string) => Promise<JoinOutcome>;
  onRestart: () => void;
  onNext?: () => void;
  onSpecial?: () => void;
  fromStart?: boolean;
  onLevels?: () => void;
  onAlt?: () => void;
}) {
  const word = game.levelWord ?? "fase";
  const locale = useLocale();
  const copy = COPY[locale];
  const castArt = useCastArt(game.slug);
  const mainRef = useAutoFocus<HTMLButtonElement>();
  const narrow = useNarrowScreen();
  const wideShort = useWideShortScreen();
  const flat = useFlatScreen();
  const docked = narrow || flat;
  const { play } = useSound();
  useEffect(() => {
    if (!result.won) return;
    const ids = Array.from({ length: result.stars }, (_, i) =>
      window.setTimeout(() => play("coin", { pitch: 1 + i * 0.15 }), 300 + i * 180),
    );
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [play, result.won, result.stars]);
  const [confirming, setConfirming] = useState(false);
  const confirmRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (confirming) confirmRef.current?.scrollIntoView({ block: "nearest", behavior: scrollMotion() });
  }, [confirming]);
  const wipesSave = Boolean(game.resumable);
  const confirmBox = confirming && onAlt ? <NewAdventureConfirm boxRef={confirmRef} onConfirm={onAlt} onCancel={() => setConfirming(false)} /> : null;
  const title = result.copy?.title ?? (result.won ? game.copy?.winTitle : game.copy?.loseTitle) ?? (result.won ? copy.win : copy.lose);
  const schedule = useSchedule();
  const finale = Boolean(result.won && result.level && result.level.index + 1 >= result.level.total && !mission);
  const after = finale && !onSpecial && !onNext ? schedule.next([game.slug]) : null;
  const ahead = Boolean((onNext && !mission) || onSpecial || after);
  const nextAction: BarAction = { key: "next", label: fromStart ? copy.firstLevel(word) : copy.nextLevel(word), icon: <PlayIcon className="size-5 text-ink" />, tone: onNext && !mission ? "sun" : "cream", onClick: onNext };
  const resultActions: BarAction[] = [
    ...(onNext && !mission ? [{ ...nextAction, buttonRef: mainRef }] : []),
    ...(onSpecial ? [{ key: "special", label: copy.special, icon: <GiftIcon className="size-5" />, tone: "tomato" as const, onClick: onSpecial, buttonRef: onNext ? undefined : mainRef }] : []),
    ...(after ? [{ key: "next-game", label: copy.nextGame, icon: <PlayIcon className="size-5 text-ink" />, tone: "sun" as const, href: `/play/${after.game.slug}` }] : []),
    {
      key: "restart",
      label: mission ? copy.retryMission : narrow && game.resumable ? copy.continueShort : (result.restartLabel ?? (result.level && word === "fase" ? copy.replayLevel : copy.playAgain)),
      icon: game.resumable ? <PlayIcon className="size-5 text-ink" /> : <RestartIcon className="size-5" />,
      tone: ahead ? "cream" : "sun",
      onClick: onRestart,
      buttonRef: ahead ? undefined : mainRef,
      className: ahead ? "max-[420px]:[&>svg]:hidden" : "sm:px-7",
    },
    ...(onNext && mission ? [nextAction] : []),
    ...(onAlt && result.alt ? [{ key: "alt", label: result.alt, icon: game.resumable || result.altIcon === "restart" ? <RestartIcon className="size-5" /> : <UsersIcon className="size-5" />, tone: "cream" as const, onClick: wipesSave ? () => setConfirming(true) : onAlt, expanded: wipesSave ? confirming : undefined }] : []),
    ...(onLevels ? [] : [{ key: "catalog", label: copy.catalog, icon: narrow ? <ControllerIcon className="size-4" /> : undefined, tone: "cream" as const, href: "/games" }]),
  ];
  const actions = (
    <ActionBar
      className="mt-5 flex flex-wrap gap-3 max-sm:sticky max-sm:-bottom-(--frame-pb) max-sm:z-10 max-sm:-mx-5 max-sm:-mb-5 max-sm:mt-4 max-sm:grid max-sm:grid-cols-2 max-sm:gap-2 max-sm:rounded-b-[inherit] max-sm:border-t-[3px] max-sm:border-ink max-sm:px-4 max-sm:pb-[max(1rem,env(safe-area-inset-bottom))] max-sm:pt-3 max-sm:paper max-sm:[&>*]:min-h-11 max-sm:[&>*]:px-2 max-sm:[&>*]:text-[15px] max-[380px]:[&>button>svg]:hidden max-[380px]:[&>a>svg]:hidden max-[380px]:[&>*]:gap-1 max-[380px]:[&>*]:leading-tight max-[380px]:[&>*]:[text-wrap:balance] max-[380px]:[&>*]:text-sm max-[380px]:[&>*]:tracking-normal max-[380px]:[&_svg]:size-4 wideshort:mt-3 flat:sticky flat:-bottom-6 flat:z-10 flat:-mx-7 flat:-mb-7 flat:mt-3 flat:items-center flat:rounded-b-[inherit] flat:border-t-[3px] flat:border-ink flat:px-7 flat:py-2.5 flat:paper wideshort:flat:-mx-5 wideshort:flat:-mb-5 wideshort:flat:px-5"
      actions={resultActions}
      loose={docked}
      links={[
        <ShareResult key="share" game={game} result={result} />,
        ...(onLevels
          ? [
              <button key="levels" type="button" onClick={onLevels} className={TERTIARY}>
                <LevelsIcon className="size-4" /> {copy.pickLevel(word)}
              </button>,
            ]
          : []),
        after ? (
          <Link key="catalog" href="/games" className={TERTIARY}>
            <ControllerIcon className="size-4" /> {copy.catalog}
          </Link>
        ) : (
          <Link key="room" href="/" className={TERTIARY}>
            <HouseIcon className="size-4" /> {copy.backToRoom}
          </Link>
        ),
      ]}
    />
  );
  const text = result.copy?.text ?? (result.won ? game.copy?.winText : game.copy?.loseText) ?? "";
  const showScore = result.won || result.score !== 0;
  const bare = !showScore && !result.standings?.length && !result.goals?.length;
  const boardLeft = bare && !mission;
  const nudged = narrow && board?.phase === "join" && board.nudge;
  const [boardTop, setBoardTop] = useState(false);
  if (nudged && !boardTop) setBoardTop(true);
  const guided = result.goals?.some((goal) => goal.how) ?? false;
  const GoalsBlock = guided ? GuidedGoals : Goals;
  const goalList = result.goals?.length ? <GoalsBlock goals={result.goals} label={result.goalsTitle ?? copy.goals} done={copy.goalDone} fresh={copy.goalNew} /> : null;
  const goalsSpot = !guided ? "last" : narrow ? "first" : wideShort ? "side" : "last";
  const boardLine = board && onJoin ? <BoardLine game={game} state={board} onJoin={onJoin} festive={Boolean(result.keepsake)} short={boardTop} /> : null;
  const missionLine = mission ? <MissionLine view={mission} board={board ?? null} /> : null;
  const boardHeight = board && onJoin && boardVisible(board) ? BLOCK_HEIGHT.board : 0;
  const missionHeight = mission ? BLOCK_HEIGHT.mission : 0;
  const leftHeight =
    (result.standings?.length ? BLOCK_HEIGHT.standings : 0) +
    (result.facts?.length ? BLOCK_HEIGHT.facts : 0) +
    (goalList && goalsSpot !== "side" ? BLOCK_HEIGHT.goals : 0) +
    (showScore ? BLOCK_HEIGHT.total + BLOCK_HEIGHT.row * result.breakdown.length : 0) +
    (recordNote ? BLOCK_HEIGHT.note : 0) +
    (bare ? missionHeight : 0) +
    (boardLeft ? boardHeight : 0);
  const rightHeight = (docked ? 0 : BLOCK_HEIGHT.actions) + (bare ? 0 : missionHeight) + (boardLeft ? 0 : boardHeight) + (goalList && goalsSpot === "side" ? BLOCK_HEIGHT.guidedGoals : 0);
  const nextProgram = !onNext && !onSpecial && !result.hideNextProgram ? <NextProgram current={game.slug} /> : null;
  const nextLeft = wideShort && !result.won && Boolean(nextProgram) && leftHeight < rightHeight;
  const leftEmpty = wideShort && !leftHeight && !nextLeft;
  return (
    <OverlayFrame label={result.won ? copy.winLabel(title) : copy.loseLabel(title)} className="max-w-2xl p-5 sm:p-7 wideshort:max-w-5xl wideshort:p-5">
      {isRecord && (
        <span className="absolute -right-3 -top-4 z-10 rotate-12 rounded-lg border-[3px] border-ink bg-bubblegum px-3 py-1 font-display text-lg uppercase tracking-wider text-ink shadow-[var(--shadow-ink)] max-sm:right-1 max-sm:px-2 max-sm:text-base">
          {result.level ? copy.bestResult : copy.newRecord}
        </span>
      )}
      <div className="wideshort:grid wideshort:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] wideshort:items-start wideshort:gap-x-7">
        <div className="wideshort:col-span-2 wideshort:flex wideshort:items-center wideshort:gap-6 wideshort:border-b-[3px] wideshort:border-dashed wideshort:border-ink/20 wideshort:pb-4">
          <div className="min-w-0 wideshort:flex-1">
            {result.level && (
              <p className="mb-2 inline-block -rotate-1 rounded-md border-[3px] border-ink bg-mint px-2 font-display text-sm uppercase tracking-wider text-ink">
                {result.level.special ? copy.specialOf(word, result.level.title) : copy.levelOf(word, result.level.index + 1, result.level.total, result.level.title)}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 max-sm:gap-3">
              <div className="shrink-0 max-sm:[zoom:0.75]">
                {castArt ? (
                  castArt({ mood: result.won ? "win" : "lose", featured: result.featured, locale })
                ) : castArt === undefined ? null : result.won ? (
                  <CastPair game={game} happy />
                ) : (
                  <Mascot404 expression="sad" className="w-24 shrink-0" />
                )}
              </div>
              <div className="min-w-0 flex-1 max-sm:basis-40 max-sm:[container-type:inline-size] wideshort:basis-48">
                <h2 style={{ "--word": longestWord(title) } as CSSProperties} className="font-display text-[clamp(2.2rem,6vw,3.4rem)] uppercase leading-none tracking-wide text-ink max-sm:text-[min(clamp(1.6rem,8.4vw,2.2rem),calc(161cqw/var(--word)))] wideshort:text-[clamp(2rem,3.4vw,2.6rem)]">{title}</h2>
                {text && <p className="mt-1 text-pretty font-hand text-xl leading-snug text-ink-soft max-sm:text-lg">{text}</p>}
              </div>
            </div>
          </div>
          <div className="wideshort:flex wideshort:w-[19rem] wideshort:shrink-0 wideshort:flex-col wideshort:items-center">
            {result.won && <RewardStars stars={result.stars} className="wideshort:mt-0" />}
            {result.summary && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.85 }}
                className="mt-2 text-center font-display text-base uppercase tracking-wide text-ink wideshort:text-sm"
              >
                {result.summary}
              </motion.p>
            )}
            {result.starHint && !(mission && missionOverridesStars(mission)) ? (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.95 }} className="copy-sm mt-0.5 text-center text-ink-soft">
                {result.starHint}
              </motion.p>
            ) : null}
          </div>
        </div>
        <div className={leftEmpty ? "hidden" : "wideshort:mt-4 wideshort:[&>*:first-child]:mt-0"}>
          {boardTop ? boardLine : null}
          {result.keepsake && !mission ? <UnlockMoment keepsake={result.keepsake} delay={result.won ? 0.75 : 0.25} /> : null}
          {result.standings?.length ? <Standings rows={result.standings} label={copy.standings} /> : null}
          {goalsSpot === "first" ? goalList : null}
          {result.facts?.length ? <Facts facts={result.facts} label={copy.facts} /> : null}
          {goalsSpot === "last" ? goalList : null}
          {showScore ? (
            <dl className="mt-5 rounded-xl border-[3px] border-ink bg-cream-2 px-4 pt-1 max-sm:mt-3 max-sm:px-3 wideshort:mt-3">
              {result.breakdown.map((row, i) => (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.12 }}
                  className={`flex items-baseline justify-between gap-4 py-2 max-sm:py-1.5 wideshort:py-1.5 ${i ? "border-t-2 border-dashed border-ink/20" : ""}`}
                >
                  <dt className="copy min-w-0 text-ink-soft">{row.label}</dt>
                  <dd className={`shrink-0 text-right font-display text-xl leading-none tabular-nums ${row.value < 0 ? "text-tomato-deep" : "text-ink"}`}>
                    {row.value < 0 ? "−" : "+"}
                    {formatNumber(Math.abs(row.value), locale)}
                  </dd>
                </motion.div>
              ))}
              <div className="-mx-4 flex items-baseline justify-between gap-4 rounded-b-[9px] border-t-[3px] border-ink bg-cream px-4 py-2.5 max-sm:-mx-3 max-sm:px-3">
                <dt className="font-display text-xl uppercase tracking-wide text-ink">{copy.total}</dt>
                <dd className="shrink-0 font-display text-4xl leading-none tabular-nums text-ink max-sm:text-3xl">
                  <CountUp value={result.score} delay={0.3 + result.breakdown.length * 0.12} />
                </dd>
              </div>
            </dl>
          ) : null}
          {recordNote && <p className="copy-sm mt-2 text-ink-soft">{recordNote}</p>}
          {bare ? missionLine : null}
          {boardLeft && !boardTop ? boardLine : null}
          {nextLeft ? nextProgram : null}
        </div>
        <div className={`wideshort:mt-4 wideshort:[&>*:first-child]:mt-0 ${leftEmpty ? "col-span-2 [&>[data-dock]]:items-center [&>[data-dock]]:justify-between [&>[data-dock]>div]:basis-auto" : ""}`}>
          {bare ? null : missionLine}
          {boardLeft || boardTop ? null : boardLine}
          {!docked && !result.won ? (
            <>
              {confirmBox}
              {actions}
            </>
          ) : null}
          {nextLeft ? null : nextProgram}
          {docked || !result.won ? null : (
            <>
              {confirmBox}
              {actions}
            </>
          )}
          {goalsSpot === "side" ? goalList : null}
        </div>
      </div>
      {docked ? (
        <>
          {confirmBox}
          {actions}
        </>
      ) : null}
    </OverlayFrame>
  );
}

function Standings({ rows, label }: { rows: ResultStanding[]; label: string }) {
  const locale = useLocale();
  return (
    <ol aria-label={label} className="mt-5 grid grid-cols-4 gap-2 max-sm:mt-4 max-sm:gap-1.5 wideshort:mt-3">
      {rows.map((row, i) => (
        <motion.li
          key={`${row.name}-${i}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + i * 0.08 }}
          className={`relative flex min-w-0 flex-col items-center rounded-xl border-[3px] border-ink px-1 pb-1.5 pt-2.5 text-center ${row.you ? "bg-sun shadow-[var(--shadow-ink-sm)]" : "bg-cream-2"}`}
        >
          <span className="absolute -left-2 -top-2.5 rounded-md border-2 border-ink bg-cream px-1 font-display text-sm leading-tight text-ink">{ordinal(i + 1, locale)}</span>
          {row.avatar ? (
            <span aria-hidden className="size-11 shrink-0 rounded-full border-[3px] border-ink bg-[length:128%] bg-[position:50%_30%] bg-no-repeat max-[360px]:size-9" style={{ backgroundColor: row.color, backgroundImage: `url(${row.avatar})` }} />
          ) : null}
          <span className="mt-1 w-full truncate font-display text-sm uppercase leading-tight tracking-wide text-ink max-[360px]:text-xs">{row.name}</span>
          {row.detail ? <span className="sr-only">{row.detail}</span> : null}
          <span className="font-display text-sm leading-tight tabular-nums text-ink-soft max-[360px]:text-xs">{row.value}</span>
        </motion.li>
      ))}
    </ol>
  );
}

function Facts({ facts, label }: { facts: ResultFact[]; label: string }) {
  return (
    <dl aria-label={label} className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(4, Math.max(3, facts.length))}, minmax(0, 1fr))` }}>
      {facts.map((fact, i) => (
        <motion.div key={fact.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + i * 0.06 }} className="flex flex-col-reverse items-center rounded-lg border-2 border-dashed border-ink/25 px-1 py-1.5 text-center">
          <dt className="mt-0.5 text-[11px] font-bold leading-tight text-ink-soft sm:text-xs">{fact.label}</dt>
          <dd className="text-balance font-display text-lg leading-none tabular-nums text-ink">{fact.value}</dd>
        </motion.div>
      ))}
    </dl>
  );
}

function GoalCheck({ done }: { done: boolean }) {
  return (
    <span aria-hidden className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${done ? "border-ink bg-cream text-ink" : "border-ink/30"}`}>
      {done ? <CheckIcon className="size-3" /> : null}
    </span>
  );
}

function FreshTag({ text }: { text: string }) {
  return <span className="absolute -right-1.5 -top-2.5 rotate-6 rounded-md border-2 border-ink bg-bubblegum px-1 font-display text-[11px] uppercase leading-tight text-ink">{text}</span>;
}

function GuidedGoals({ goals, label, done, fresh }: { goals: ResultGoal[]; label: string; done: string; fresh: string }) {
  return (
    <div className="mt-3">
      <p className="font-display text-sm uppercase tracking-wide text-ink-soft">{label}</p>
      <ul className="mt-1 grid gap-1.5 sm:grid-cols-3 wideshort:grid-cols-1">
        {goals.map((goal, i) => (
          <motion.li
            key={goal.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 + i * 0.08 }}
            className={`relative flex min-w-0 items-start gap-2 rounded-lg border-2 px-2.5 py-2 wideshort:items-center wideshort:py-1 ${goal.fresh ? "border-ink bg-sun" : goal.done ? "border-ink bg-mint" : "border-dashed border-ink/25"}`}
          >
            <GoalCheck done={goal.done} />
            <span className="min-w-0 flex-1 pt-px wideshort:flex wideshort:items-center wideshort:gap-2">
              <span className="block min-w-0 break-words text-[13px] font-bold leading-tight text-ink wideshort:flex-1">
                {goal.label}
                {goal.done ? <span className="sr-only">{` · ${done}`}</span> : null}
                {goal.how && !goal.done ? <GoalHow how={goal.how} className="mt-0.5 text-xs leading-snug text-ink-soft" /> : null}
              </span>
              {goal.marks ? (
                <span className="mt-1.5 block wideshort:mt-0">
                  <RosterMarks marks={goal.marks} label={goal.marksLabel} size="md" delay={0.8 + i * 0.08} />
                </span>
              ) : null}
            </span>
            {goal.fresh ? <FreshTag text={fresh} /> : null}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function Goals({ goals, label, done, fresh }: { goals: ResultGoal[]; label: string; done: string; fresh: string }) {
  return (
    <div className="mt-3">
      <p className="font-display text-sm uppercase tracking-wide text-ink-soft">{label}</p>
      <ul className="mt-1 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${goals.length}, minmax(0, 1fr))` }}>
        {goals.map((goal, i) => (
          <motion.li
            key={goal.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 + i * 0.08 }}
            className={`relative flex min-w-0 gap-1.5 rounded-lg border-2 px-2 py-1.5 ${goal.marks ? "flex-col justify-center gap-1 max-sm:px-1.5" : "items-center max-sm:flex-col max-sm:items-start max-sm:justify-center max-sm:gap-1 max-sm:px-1.5"} ${goal.fresh ? "border-ink bg-sun" : goal.done ? "border-ink bg-mint" : "border-dashed border-ink/25"}`}
          >
            {goal.marks ? null : <GoalCheck done={goal.done} />}
            <span className={`min-w-0 hyphens-auto break-words text-[11px] font-bold leading-tight sm:text-xs ${goal.done ? "text-ink" : "text-ink-soft"}`}>
              {goal.label}
              {goal.done ? <span className="sr-only">{` · ${done}`}</span> : null}
            </span>
            {goal.marks ? <RosterMarks marks={goal.marks} label={goal.marksLabel} delay={0.8 + i * 0.08} /> : null}
            {goal.fresh ? <FreshTag text={fresh} /> : null}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

export type ErrorAction = { key: string; label: string; tone: Tone; onClick?: () => void; href?: string };

export function ErrorPanel({ onRetry, title, text, actions }: { onRetry?: () => void; title?: string; text?: string; actions?: ErrorAction[] }) {
  const ref = useAutoFocus<HTMLButtonElement>();
  const copy = useCopy(COPY);
  const first = actions?.findIndex((action) => !action.href) ?? -1;
  return (
    <OverlayFrame label={title ?? copy.errorLabel} className="max-w-xl p-6">
      <div className="flex items-center gap-4">
        <Mascot404 expression="static" className="w-24 shrink-0" />
        <div>
          <h2 className="font-display text-3xl uppercase text-ink">{title ?? copy.lost}</h2>
          <p className="font-hand text-xl text-ink-soft">{text ?? copy.lostText}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        {actions ? (
          actions.map((action, i) =>
            action.href ? (
              <IntentLink key={action.key} href={action.href} onClick={action.onClick} className={inkStyle(action.tone)}>
                {action.label}
              </IntentLink>
            ) : (
              <InkButton key={action.key} ref={i === first ? ref : undefined} tone={action.tone} onClick={action.onClick}>
                {action.label}
              </InkButton>
            ),
          )
        ) : (
          <>
            <InkButton ref={ref} tone="sun" onClick={onRetry}>
              {copy.retry}
            </InkButton>
            <InkLink href="/games" tone="cream">
              {copy.backToCatalog}
            </InkLink>
          </>
        )}
      </div>
    </OverlayFrame>
  );
}
