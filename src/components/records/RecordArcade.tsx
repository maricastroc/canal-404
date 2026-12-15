"use client";

import Link from "@/i18n/Link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CardIcon, EllipsisIcon, OfflineIcon, PlayIcon, RestartIcon, TrophyIcon, VerifiedIcon } from "@/components/art/Icons";
import { IntentLink } from "@/components/ui/IntentLink";
import { InkButton, InkLink, inkStyle, toneBg } from "@/components/ui/Primitives";
import { getGame, type GameMeta } from "@/games/registry";
import { useCopy, useLocale } from "@/i18n/client";
import type { Locale } from "@/i18n/locales";
import { localized } from "@/i18n/copy";
import { formatNumber } from "@/i18n/format";
import { useSound } from "@/lib/audio/hooks";
import { boardMeta, checkText, GAME_SLUGS, isFinishersBoard, type GameSlug, type Metric } from "@/lib/competition/boards";
import { pickBoard, rankedLevels, type BoardLevel } from "@/lib/competition/choice";
import { connect, fetchBoard } from "@/lib/competition/client";
import { finishDate, formatMetricLong, formatMetricValue, ordinal } from "@/lib/competition/format";
import { useCompetition } from "@/lib/competition/hooks";
import { recordsHref } from "@/lib/competition/links";
import type { BoardEntry, LeaderboardResponse } from "@/lib/competition/types";
import { boardNickname } from "@/lib/competition/nickname";
import { CART_NAMES } from "@/games/downhill-derby/cartNames";
import { isCart } from "@/games/downhill-derby/sim/carts";
import { KID_INFO, KIDS, type KidId } from "@/games/pajama-war/config";
import { BaubleBadge } from "@/components/art/Badges";
import { BaubleMedal } from "@/components/keepsake/BaubleMedal";
import { Garland } from "@/components/keepsake/Garland";
import { KeepsakeStrip } from "@/components/keepsake/KeepsakeStrip";
import { savedChristmasCard } from "@/components/keepsake/savedCard";
import { useHydrated } from "@/lib/progress/hooks";

const LIMIT = 10;

type Fetched = { key: string; attempt: number; data: LeaderboardResponse | null };

type View =
  | { kind: "loading" }
  | { kind: "unconfigured" }
  | { kind: "offline" }
  | { kind: "empty"; data: LeaderboardResponse }
  | { kind: "board"; data: LeaderboardResponse };

const PLACE_COLOR = ["text-sun", "text-cream", "text-tangerine"];

const COPY = localized({
  "pt-BR": {
    word: { fase: "Fase", arena: "Arena", pista: "Pista", etapa: "Etapa", música: "Música" },
    words: { fase: "Fases", arena: "Arenas", pista: "Pistas", etapa: "Etapas", música: "Músicas" },
    games: "Jogos do fliperama",
    cartridge: (n: number) => `Cartucho ${n}`,
    you: "Você",
    position: "Pos.",
    nickname: "Apelido",
    tuning: "Sintonizando o placar…",
    closedTitle: "O fliperama ainda não abriu",
    closedText: "Os jogos funcionam normalmente. Enquanto isso, seus recordes ficam guardados neste computador, em Extras.",
    myRecords: "Ver meus recordes",
    offlineTitle: "Sem sinal no fliperama",
    offlineText: "Não deu para falar com o placar agora. Os jogos continuam funcionando.",
    retry: "Tentar de novo",
    emptyTitle: "Ninguém marcou ponto aqui",
    emptyText: (where: string) => `O primeiro lugar ${where} está vago. Que tal ser a primeira pessoa no placar?`,
    play: (title: string) => `Jogar ${title}`,
    best: "Melhores do canal",
    people: (n: number) => (n === 1 ? "1 pessoa no placar" : `${formatNumber(n, "pt-BR")} pessoas no placar`),
    yourPlace: "Seu lugar",
    soon: "Quando o placar estrear, seu apelido aparece aqui.",
    playsAs: "No placar, você é",
    place: (place: string) => `${place} lugar`,
    among: (total: number) => (total === 1 ? "" : ` entre ${formatNumber(total, "pt-BR")} jogadores`),
    noRecord: "Você ainda não tem recorde neste placar.",
    noCard: "Quer seu nome neste placar? Jogue uma partida e escolha um apelido no fim, ou",
    getCard: "entre no placar em Extras",
    beat: "Tentar bater",
    playNow: "Jogar agora",
    rules: "Regras da casa",
    tie: "Se tudo empatar, fica na frente quem registrou o resultado primeiro.",
    check: "Como o canal confere",
    where: { fase: "desta fase", arena: "desta arena", pista: "desta pista", etapa: "desta etapa", música: "desta música", game: "deste jogo" },
    caption: (game: string, level: string | null) => `Melhores do canal em ${game}${level ? `, ${level}` : ""}`,
    finishersTitle: "Quem terminou",
    finishedOn: "Terminou em",
    finishersPeople: (n: number) => (n === 1 ? "1 pessoa terminou" : `${formatNumber(n, "pt-BR")} pessoas terminaram`),
    finishersEmptyTitle: "Ninguém terminou ainda",
    finishersEmptyText: "Que tal ser a primeira pessoa a terminar as férias?",
    finishersCaption: (game: string) => `Quem terminou ${game}`,
    finishedYou: (date: string) => `Você terminou em ${date}.`,
    again: "Jogar de novo",
    special: "Especial de Natal",
    festiveBest: "Placar de Natal",
    festivePeople: (n: number, title: string) => (n === 1 ? `1 pessoa já desceu a ${title}` : `${formatNumber(n, "pt-BR")} pessoas já desceram a ${title}`),
    festiveRule: "O presente do cartão de Natal vem da sua colocação na corrida, não da posição neste placar.",
  },
  en: {
    word: { fase: "Level", arena: "Arena", pista: "Track", etapa: "Stage", música: "Song" },
    words: { fase: "Levels", arena: "Arenas", pista: "Tracks", etapa: "Stages", música: "Songs" },
    games: "Arcade games",
    cartridge: (n: number) => `Cartridge ${n}`,
    you: "You",
    position: "Pos.",
    nickname: "Nickname",
    tuning: "Tuning in the board…",
    closedTitle: "The arcade isn't open yet",
    closedText: "The games work as usual. Meanwhile, your records are saved on this computer, in Extras.",
    myRecords: "See my records",
    offlineTitle: "No signal at the arcade",
    offlineText: "Couldn't reach the board right now. The games still work.",
    retry: "Try again",
    emptyTitle: "Nobody has scored here",
    emptyText: (where: string) => `First place ${where} is up for grabs. How about being the first person on the board?`,
    play: (title: string) => `Play ${title}`,
    best: "Channel's best",
    people: (n: number) => (n === 1 ? "1 person on the board" : `${formatNumber(n, "en")} people on the board`),
    yourPlace: "Your place",
    soon: "When the board premieres, your nickname shows up here.",
    playsAs: "On the board, you're",
    place: (place: string) => `${place} place`,
    among: (total: number) => (total === 1 ? "" : ` out of ${formatNumber(total, "en")} players`),
    noRecord: "You don't have a record on this board yet.",
    noCard: "Want your name on this board? Play a run and pick a nickname at the end, or",
    getCard: "join the board in Extras",
    beat: "Try to beat it",
    playNow: "Play now",
    rules: "House rules",
    tie: "If everything is tied, whoever posted the result first stays ahead.",
    check: "How the channel checks",
    where: { fase: "on this level", arena: "in this arena", pista: "on this track", etapa: "in this stage", música: "in this song", game: "in this game" },
    caption: (game: string, level: string | null) => `Channel's best in ${game}${level ? `, ${level}` : ""}`,
    finishersTitle: "Who finished",
    finishedOn: "Finished on",
    finishersPeople: (n: number) => (n === 1 ? "1 person finished" : `${formatNumber(n, "en")} people finished`),
    finishersEmptyTitle: "Nobody has finished yet",
    finishersEmptyText: "How about being the first person to finish the vacation?",
    finishersCaption: (game: string) => `Who finished ${game}`,
    finishedYou: (date: string) => `You finished on ${date}.`,
    again: "Play again",
    special: "Christmas special",
    festiveBest: "Christmas board",
    festivePeople: (n: number, title: string) => (n === 1 ? `1 person has raced down ${title}` : `${formatNumber(n, "en")} people have raced down ${title}`),
    festiveRule: "The present on your Christmas card comes from your place in the race, not from your spot on this board.",
  },
});

const CARD_GAME: GameSlug = "downhill-derby";

function levelName(game: GameMeta, level: BoardLevel | null, word: Record<"fase" | "arena" | "pista" | "etapa" | "música", string>, special: string) {
  if (!level) return null;
  if (level.special) return `${special} · ${level.title}`;
  return `${word[game.levelWord ?? "fase"]} ${level.number}: ${level.title}`;
}

function GamePicker({ current }: { current: GameSlug }) {
  const { play, hover } = useSound();
  const copy = useCopy(COPY);
  const locale = useLocale();
  return (
    <nav aria-label={copy.games}>
      <ul className="flex flex-wrap justify-center gap-3">
        {GAME_SLUGS.map((slug, i) => {
          const game = getGame(slug, locale)!;
          const active = slug === current;
          return (
            <li key={slug} className="flex basis-[calc(50%-0.375rem)] sm:basis-[calc(25%-0.5625rem)] lg:basis-[calc((100%-5.25rem)/8)]">
              <Link
                href={recordsHref(slug)}
                scroll={false}
                aria-current={active ? "true" : undefined}
                onPointerEnter={(e) => e.pointerType === "mouse" && hover()}
                onClick={() => play("click")}
                className={`press relative flex w-full flex-col rounded-xl border-[3px] border-ink px-2.5 pb-2 pt-4 text-ink shadow-[var(--shadow-ink-sm)] transition-transform ${
                  active ? `${toneBg(game.accent)} -translate-y-1` : "bg-cream hover:bg-cream-2"
                }`}
              >
                <span aria-hidden className="absolute inset-x-3 top-1.5 flex h-1.5 gap-1">
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className="flex-1 rounded-sm bg-ink/70" />
                  ))}
                </span>
                <span className="font-display text-[11px] uppercase tracking-wider text-ink">{copy.cartridge(i + 1)}</span>
                <span className="font-display text-sm uppercase leading-tight tracking-wide">{game.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function LevelPicker({ game, levels, current }: { game: GameMeta & { slug: GameSlug }; levels: BoardLevel[]; current: string | null }) {
  const { play } = useSound();
  const copy = useCopy(COPY);
  const kind = game.levelWord ?? "fase";
  const word = copy.words[kind];
  return (
    <nav aria-label={word} className="px-3 pt-3">
      <ul className="flex flex-wrap justify-center gap-2">
        {levels.map((level) => {
          const active = level.id === current;
          return (
            <li key={level.id}>
              <Link
                href={recordsHref(game.slug, level.id)}
                scroll={false}
                aria-current={active ? "true" : undefined}
                onClick={() => play("click")}
                className={`press inline-flex items-center rounded-full border-2 border-ink px-3 py-1 font-display text-xs uppercase tracking-wider text-ink shadow-[var(--shadow-ink-sm)] ${
                  active ? "bg-sun" : "bg-plum-300 hover:bg-cream"
                }`}
              >
                {level.special ? (
                  <>
                    <span className="sr-only">{copy.special}: </span>
                    <BaubleBadge className="-my-1 mr-1.5 w-4" />
                  </>
                ) : (
                  <>
                    <span className="sr-only">{copy.word[kind]} </span>
                    {level.number}
                    <span aria-hidden className="mx-1">·</span>
                  </>
                )}
                {level.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Name({ nickname, tag, you, verified, badge }: { nickname: string; tag: string; you: boolean; verified?: string; badge?: React.ReactNode }) {
  const copy = useCopy(COPY);
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
      <span className="font-semibold text-cream">{boardNickname(nickname)}</span>
      <span className="text-sm text-plum-300">#{tag}</span>
      {badge}
      {you ? <span className="rounded border-2 border-ink bg-sun px-1 font-display text-[10px] uppercase leading-4 tracking-wider text-ink">{copy.you}</span> : null}
      {verified ? (
        <span className="inline-flex text-mint" title={verified}>
          <VerifiedIcon className="size-4" />
          <span className="sr-only">{verified}</span>
        </span>
      ) : null}
    </span>
  );
}

function isKid(value: unknown): value is KidId {
  return typeof value === "string" && (KIDS as string[]).includes(value);
}

function riderOf(game: GameSlug, variant: string | undefined, locale: Locale) {
  if (game === "downhill-derby" && isCart(variant)) return { name: CART_NAMES[locale][variant], href: `/assets/downhill-derby/${variant}-head-normal.svg` };
  if (game === "pajama-war" && isKid(variant)) return { name: KID_INFO[variant].name, href: `/assets/downhill-derby/${variant}-head-normal.svg` };
  return null;
}

function Rider({ game, variant, className }: { game: GameSlug; variant?: string; className: string }) {
  const rider = riderOf(game, variant, useLocale());
  if (!rider) return null;
  return (
    <svg role="img" aria-label={rider.name} viewBox="0 0 28 28" className={`-my-1 shrink-0 ${className}`}>
      <title>{rider.name}</title>
      <image href={rider.href} width="28" height="28" />
    </svg>
  );
}

function Row({ game, entry, metrics, verified, festive = false }: { game: GameSlug; entry: Pick<BoardEntry, "position" | "nickname" | "tag" | "you" | "metrics" | "variant"> & { verified?: boolean }; metrics: readonly Metric[]; verified?: string; festive?: boolean }) {
  const locale = useLocale();
  return (
    <tr className={entry.you ? `bg-sun/15 ${festive ? "shadow-[inset_0_0_0_2px_rgba(255,200,61,0.55)]" : ""}` : "odd:bg-white/[0.03]"}>
      <td className={`rounded-l-lg py-1.5 pl-2 pr-1 font-display text-lg leading-none ${PLACE_COLOR[entry.position - 1] ?? "text-plum-300"}`}>
        {festive && entry.position <= 3 ? (
          <span className="inline-flex items-center">
            <BaubleMedal place={entry.position} className="-my-1.5 w-7" />
            <span className="sr-only">{ordinal(entry.position, locale)}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1">
            {entry.position === 1 ? <TrophyIcon className="size-4" /> : null}
            {ordinal(entry.position, locale)}
          </span>
        )}
      </td>
      <td className="px-1 py-1.5">
        <span className="flex items-center gap-1.5">
          <Rider game={game} variant={entry.variant} className="hidden size-8 sm:block" />
          <Name nickname={entry.nickname} tag={entry.tag} you={entry.you} verified={entry.verified ? verified : undefined} badge={<Rider game={game} variant={entry.variant} className="size-6 sm:hidden" />} />
        </span>
      </td>
      {metrics.map((metric, i) => (
        <td key={i} className={`whitespace-nowrap px-1 py-1.5 text-right text-sm tabular-nums text-cream-2 last:rounded-r-lg last:pr-2 ${i === 2 ? "hidden sm:table-cell" : ""}`}>
          {formatMetricValue(metric, entry.metrics[i] ?? 0, locale)}
        </td>
      ))}
    </tr>
  );
}

function FinisherRow({ entry }: { entry: Pick<BoardEntry, "nickname" | "tag" | "you" | "achievedAt"> }) {
  const locale = useLocale();
  return (
    <tr className={entry.you ? "bg-sun/15" : "odd:bg-white/[0.03]"}>
      <td className="rounded-l-lg py-1.5 pl-2 pr-1">
        <Name nickname={entry.nickname} tag={entry.tag} you={entry.you} />
      </td>
      <td className="whitespace-nowrap rounded-r-lg py-1.5 pl-1 pr-2 text-right text-sm text-cream-2">{finishDate(entry.achievedAt, locale)}</td>
    </tr>
  );
}

function FinishersTable({ data, caption }: { data: LeaderboardResponse; caption: string }) {
  const copy = useCopy(COPY);
  const standing = data.you?.standing;
  const outside = standing && standing.position > data.entries.length ? standing : null;
  return (
    <table className="w-full border-separate border-spacing-y-1 text-left">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="font-display text-[11px] uppercase tracking-wider text-plum-300">
          <th scope="col" className="pl-2 font-normal">
            {copy.nickname}
          </th>
          <th scope="col" className="pr-2 text-right font-normal">
            {copy.finishedOn}
          </th>
        </tr>
      </thead>
      <tbody>
        {data.entries.map((entry) => (
          <FinisherRow key={`${entry.position}-${entry.tag}`} entry={entry} />
        ))}
        {outside && data.you ? (
          <>
            <tr aria-hidden>
              <td colSpan={2} className="py-0.5 text-plum-300">
                <EllipsisIcon className="mx-auto size-5" />
              </td>
            </tr>
            <FinisherRow entry={{ nickname: data.you.nickname, tag: data.you.tag, you: true, achievedAt: outside.best.achievedAt }} />
          </>
        ) : null}
      </tbody>
    </table>
  );
}

function BoardTable({ game, data, caption, festive }: { game: GameSlug; data: LeaderboardResponse; caption: string; festive: boolean }) {
  const copy = useCopy(COPY);
  const meta = boardMeta(game, useLocale());
  const verified = checkText(game, useLocale()).verified;
  const standing = data.you?.standing;
  const outside = standing && standing.position > data.entries.length ? standing : null;
  return (
    <table className="w-full border-separate border-spacing-y-1 text-left">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="font-display text-[11px] uppercase tracking-wider text-plum-300">
          <th scope="col" className="w-14 pl-2 font-normal">
            {copy.position}
          </th>
          <th scope="col" className="px-1 font-normal">
            {copy.nickname}
          </th>
          {meta.metrics.map((metric, i) => (
            <th key={i} scope="col" className={`px-1 text-right font-normal last:pr-2 ${i === 2 ? "hidden sm:table-cell" : ""}`}>
              {metric.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.entries.map((entry) => (
          <Row key={`${entry.position}-${entry.tag}`} game={game} entry={entry} metrics={meta.metrics} verified={verified} festive={festive} />
        ))}
        {outside && data.you ? (
          <>
            <tr aria-hidden>
              <td colSpan={meta.metrics.length + 2} className="py-0.5 text-plum-300">
                <EllipsisIcon className="mx-auto size-5" />
              </td>
            </tr>
            <Row
              game={game}
              entry={{ position: outside.position, nickname: data.you.nickname, tag: data.you.tag, you: true, metrics: outside.best.metrics, verified: outside.verified, variant: outside.variant }}
              metrics={meta.metrics}
              verified={verified}
              festive={festive}
            />
          </>
        ) : null}
      </tbody>
    </table>
  );
}

function ScreenMessage({ title, text, tone = "text-sun", children, live, tall }: { title: string; text?: string; tone?: string; children?: React.ReactNode; live?: boolean; tall?: boolean }) {
  return (
    <div role={live ? "status" : undefined} className={`flex ${tall ? "min-h-[27rem]" : "min-h-64"} flex-col items-center justify-center gap-3 px-4 py-8 text-center`}>
      <p className={`font-display text-2xl uppercase tracking-wide ${tone}`}>{title}</p>
      {text ? <p className="max-w-md font-semibold text-cream-2">{text}</p> : null}
      {children}
    </div>
  );
}

function Screen({ view, game, caption, where, onRetry, festive }: { view: View; game: GameMeta & { slug: GameSlug }; caption: string; where: string; onRetry: () => void; festive: { title: string } | null }) {
  const copy = useCopy(COPY);
  const finishers = isFinishersBoard(game.slug);
  return (
    <div aria-busy={view.kind === "loading"} className="relative m-3 overflow-hidden rounded-xl border-[3px] border-ink bg-[#10122e] text-cream shadow-[inset_0_0_40px_rgba(157,240,220,0.12)]">
      {festive ? (
        <svg aria-hidden viewBox="0 0 600 16" preserveAspectRatio="none" className="absolute inset-x-0 top-0 z-20 h-3.5 w-full">
          <path d="M0 0 L0 9 Q20 16 40 8 Q60 15 85 7 Q110 16 135 8 Q160 14 190 6 Q215 16 245 8 Q270 15 300 7 Q330 16 355 8 Q380 14 410 6 Q440 16 470 8 Q495 15 520 7 Q550 16 575 8 Q590 13 600 9 L600 0 Z" fill="#f3f0ff" />
        </svg>
      ) : null}
      <div className="relative z-10 p-2 sm:p-3">
        {view.kind === "loading" ? <ScreenMessage live tall title={copy.tuning} tone="animate-pulse text-sun" /> : null}
        {view.kind === "unconfigured" ? (
          <ScreenMessage title={copy.closedTitle} text={copy.closedText} tone="text-bubblegum">
            <InkLink href="/extras" size="sm" tone="sun">
              {copy.myRecords}
            </InkLink>
          </ScreenMessage>
        ) : null}
        {view.kind === "offline" ? (
          <ScreenMessage title={copy.offlineTitle} text={copy.offlineText} tone="text-tomato">
            <OfflineIcon className="size-8 text-tomato" />
            <InkButton size="sm" tone="sun" onClick={onRetry}>
              <RestartIcon className="size-4" /> {copy.retry}
            </InkButton>
          </ScreenMessage>
        ) : null}
        {view.kind === "empty" ? (
          <ScreenMessage title={finishers ? copy.finishersEmptyTitle : copy.emptyTitle} text={finishers ? copy.finishersEmptyText : copy.emptyText(where)} tone="text-lime">
            <IntentLink href={`/play/${game.slug}`} className={inkStyle("sun", "sm")}>
              <PlayIcon className="size-4" /> {copy.play(game.title)}
            </IntentLink>
          </ScreenMessage>
        ) : null}
        {view.kind === "board" ? (
          <>
            <p className={`pb-1 text-center font-display text-sm uppercase tracking-[0.3em] ${festive ? "pt-1.5 text-sun-pale" : "text-screen"}`}>{finishers ? copy.finishersTitle : festive ? copy.festiveBest : copy.best}</p>
            {finishers ? <FinishersTable data={view.data} caption={caption} /> : <BoardTable game={game.slug} data={view.data} caption={caption} festive={Boolean(festive)} />}
            <p className="pt-2 text-center text-xs font-semibold text-plum-300">
              {finishers ? copy.finishersPeople(view.data.total) : festive && game.slug === CARD_GAME ? copy.festivePeople(view.data.total, festive.title) : copy.people(view.data.total)}
            </p>
          </>
        ) : null}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 scanlines opacity-50" />
    </div>
  );
}

function PlayerPanel({ game, view, status, nickname, tag, festive }: { game: GameMeta & { slug: GameSlug }; view: View; status: string; nickname?: string; tag?: string; festive: boolean }) {
  const standing = view.kind === "board" || view.kind === "empty" ? view.data.you?.standing : null;
  const copy = useCopy(COPY);
  const locale = useLocale();
  const meta = boardMeta(game.slug, locale);
  const finishers = isFinishersBoard(game.slug);
  return (
    <section aria-labelledby="player-panel-title" className="paper rounded-2xl border-[3px] border-ink p-4 text-ink shadow-[var(--shadow-ink)]">
      <h2 id="player-panel-title" className="flex items-center gap-2 font-display text-lg uppercase tracking-wide">
        <CardIcon className="size-5" /> {copy.yourPlace}
      </h2>
      {status === "unconfigured" ? (
        <p className="mt-2 font-semibold">{copy.soon}</p>
      ) : nickname ? (
        <>
          <p className="mt-2 font-semibold">
            {copy.playsAs} <span className="font-display tracking-wide">{nickname}</span> <span className="text-ink-soft">#{tag}</span>.
          </p>
          {standing && finishers ? (
            <p className="mt-2 rounded-lg border-2 border-ink bg-sun px-2 py-1.5 font-semibold">{copy.finishedYou(finishDate(standing.best.achievedAt, locale))}</p>
          ) : standing ? (
            <div className="mt-2 rounded-lg border-2 border-ink bg-sun px-3 py-2">
              <p className="leading-tight">
                <span className="inline-flex items-center gap-1 align-[-0.1em] font-display text-2xl leading-none tracking-wide">
                  {standing.position === 1 ? <TrophyIcon className="size-5" /> : null}
                  {copy.place(ordinal(standing.position, locale))}
                </span>
                <span className="font-bold">{copy.among(standing.total)}</span>
              </p>
              <p className="mt-1 text-sm font-semibold text-ink-soft">
                {meta.metrics
                  .slice(0, 2)
                  .map((m, i) => formatMetricLong(m, standing.best.metrics[i] ?? 0, locale))
                  .join(" · ")}
              </p>
            </div>
          ) : (
            <p className="mt-2 font-semibold text-ink-soft">{copy.noRecord}</p>
          )}
        </>
      ) : (
        <p className="mt-2 font-semibold">
          {copy.noCard}{" "}
          <Link href="/extras#membership" className="underline decoration-2 underline-offset-2">
            {copy.getCard}
          </Link>
          .
        </p>
      )}
      <IntentLink href={`/play/${game.slug}`} className={inkStyle("tomato", "md", "mt-3 w-full justify-center")}>
        <PlayIcon className="size-4" /> {standing ? (finishers ? copy.again : copy.beat) : copy.playNow}
      </IntentLink>
      {festive && game.slug === CARD_GAME ? <SavedCardStrip /> : null}
    </section>
  );
}

function SavedCardStrip() {
  const hydrated = useHydrated();
  const keepsake = useMemo(() => (hydrated ? savedChristmasCard() : null), [hydrated]);
  if (!keepsake) return null;
  return <KeepsakeStrip keepsake={keepsake} from="records" tone="paper" className="mt-3 border-t-2 border-dashed border-ink/25 pt-3" />;
}

function RulesNote({ game, festive }: { game: GameSlug; festive: boolean }) {
  const copy = useCopy(COPY);
  const locale = useLocale();
  const meta = boardMeta(game, locale);
  return (
    <section aria-labelledby="rules-title" className="relative -rotate-1 rounded-2xl border-[3px] border-ink bg-paper p-4 pt-5 text-ink shadow-[var(--shadow-ink)]">
      <span aria-hidden className="absolute -top-3 left-1/2 h-5 w-20 -translate-x-1/2 rotate-2 bg-mint/85" />
      <h2 id="rules-title" className="font-display text-lg uppercase tracking-wide">
        {copy.rules}
      </h2>
      {meta.explain.split("\n").map((line, i) => (
        <p key={i} className={i === 0 ? "mt-1 font-semibold" : "mt-1.5"}>
          {line}
        </p>
      ))}
      {isFinishersBoard(game) ? null : <p className="mt-2 text-sm">{copy.tie}</p>}
      <h3 className="mt-3 flex items-center gap-1.5 font-display text-sm uppercase tracking-wider">
        {meta.check === "replayed" ? <VerifiedIcon className="size-4 text-mint-deep" /> : null}
        {copy.check}
      </h3>
      <p className="mt-1 text-sm">{checkText(game, locale).explain}</p>
      {festive && game === CARD_GAME ? <p className="mt-2 text-sm text-ink-soft">{copy.festiveRule}</p> : null}
    </section>
  );
}

export function RecordArcade() {
  const params = useSearchParams();
  const { game: slug, level } = pickBoard(params.get("game"), params.get("level"));
  const key = `${slug}/${level ?? "all"}`;
  const competition = useCompetition();
  const copy = useCopy(COPY);
  const locale = useLocale();
  const [attempt, setAttempt] = useState(0);
  const [fetched, setFetched] = useState<Fetched | null>(null);
  const reachable = competition.status === "online" || competition.status === "offline";
  const playerId = competition.player?.id ?? null;

  useEffect(() => {
    if (!reachable) return;
    let cancelled = false;
    void fetchBoard(slug, level, LIMIT).then((data) => {
      if (!cancelled) setFetched({ key, attempt, data });
    });
    return () => {
      cancelled = true;
    };
  }, [reachable, slug, level, key, attempt, playerId]);

  const view: View =
    competition.status === "unconfigured"
      ? { kind: "unconfigured" }
      : !reachable || !fetched || fetched.key !== key || fetched.attempt !== attempt
        ? { kind: "loading" }
        : !fetched.data
          ? { kind: "offline" }
          : fetched.data.entries.length === 0
            ? { kind: "empty", data: fetched.data }
            : { kind: "board", data: fetched.data };

  const game = { ...getGame(slug, locale)!, slug };
  const levels = rankedLevels(slug, locale);
  const current = levels?.find((l) => l.id === level) ?? null;
  const name = levelName(game, current, copy.word, copy.special);
  const festive = current?.special ? { title: current.title } : null;
  const where = current ? copy.where[game.levelWord ?? "fase"] : copy.where.game;
  const caption = isFinishersBoard(slug) ? copy.finishersCaption(game.title) : copy.caption(game.title, name);

  const retry = async () => {
    await connect(true);
    setAttempt((a) => a + 1);
  };

  return (
    <div className="mx-auto max-w-6xl">
      <GamePicker current={slug} />
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <section aria-labelledby="board-title" className="rounded-[1.75rem] border-[3px] border-ink bg-plum-700 pb-1 shadow-[var(--shadow-ink-lg)]">
          <div className={`relative overflow-hidden rounded-t-[1.5rem] border-b-[3px] border-ink bg-plum-950 px-4 pb-3 text-center ${festive ? "bg-[radial-gradient(28rem_6rem_at_50%_0%,#3a2d6b,#140f26_70%)] pt-11" : "pt-5"}`}>
            {festive ? (
              <Garland count={15} size={20} sag={7} mode="chase" />
            ) : (
              <span aria-hidden className="absolute inset-x-6 top-2 flex justify-between">
                {Array.from({ length: 9 }, (_, i) => (
                  <span key={i} className="size-2 rounded-full border border-ink bg-sun" style={{ animation: `marquee-glow 1.8s ease-in-out ${i * 0.2}s infinite` }} />
                ))}
              </span>
            )}
            <h2 id="board-title" className="font-display text-[clamp(1.5rem,4vw,2.4rem)] uppercase leading-none tracking-wide text-sun [text-shadow:3px_3px_0_var(--color-ink)]">
              {game.title}
            </h2>
            {name && festive ? (
              <p className="mt-2.5 inline-block -rotate-1 rounded-lg border-2 border-ink bg-tomato px-2.5 font-display text-sm uppercase leading-6 tracking-wider text-cream shadow-[var(--shadow-ink-sm)]">{name}</p>
            ) : name ? (
              <p className="mt-1 font-display text-sm uppercase tracking-wider text-bubblegum">{name}</p>
            ) : null}
          </div>
          {levels ? <LevelPicker game={game} levels={levels} current={level} /> : null}
          <Screen view={view} game={game} caption={caption} where={where} onRetry={retry} festive={festive} />
        </section>
        <aside className="flex flex-col gap-6">
          <PlayerPanel game={game} view={view} status={competition.status} nickname={competition.player?.nickname} tag={competition.player?.tag} festive={Boolean(festive)} />
          <RulesNote game={slug} festive={Boolean(festive)} />
        </aside>
      </div>
    </div>
  );
}
