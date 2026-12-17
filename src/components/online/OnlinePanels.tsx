"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChatIcon, CheckIcon, CopyIcon, PlayIcon, UsersIcon } from "@/components/art/Icons";
import { KidBust } from "@/components/characters/Heads";
import { HowToPlay } from "@/components/game-shell/HowToPlay";
import { OverlayFrame } from "@/components/game-shell/Panels";
import { Mascot404 } from "@/components/mascot/Mascot404";
import { IntentLink } from "@/components/ui/IntentLink";
import { InkButton, inkStyle, Tag } from "@/components/ui/Primitives";
import { KID_INFO, KIDS, type KidId } from "@/games/pajama-war/config";
import type { RoomState } from "@/games/pajama-war/online/protocol";
import type { GameMeta } from "@/games/registry";
import { useCopy, useLocale } from "@/i18n/client";
import { ONLINE_COPY } from "./copy";

const FOOTER =
  "sticky z-10 mt-5 flex flex-wrap items-center gap-3 rounded-b-[inherit] border-t-[3px] border-ink paper sm:-bottom-6 sm:-mx-7 sm:-mb-7 sm:px-7 sm:py-4 max-sm:-bottom-(--frame-pb) max-sm:-mx-5 max-sm:-mb-5 max-sm:px-4 max-sm:pt-3 max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]";

const QUIET_LINK =
  "relative inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1 font-display text-base uppercase tracking-wide text-ink-soft underline decoration-2 underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] hover:text-ink";

export function SoloLink({ slug, onLeave }: { slug: string; onLeave: () => void }) {
  const copy = useCopy(ONLINE_COPY);
  return (
    <IntentLink href={`/play/${slug}`} onClick={onLeave} className={QUIET_LINK}>
      <PlayIcon className="size-4" /> {copy.solo}
    </IntentLink>
  );
}

export function InviteStrip({ url, gameTitle, compact = false, onCopied }: { url: string; gameTitle: string; compact?: boolean; onCopied: (message: string) => void }) {
  const copy = useCopy(ONLINE_COPY);
  const [copied, setCopied] = useState(false);
  const inputId = useId();
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${copy.shareText(gameTitle)} ${url}`)}`;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.getElementById(inputId) as HTMLInputElement | null;
      input?.select();
      return;
    }
    setCopied(true);
    onCopied(copy.copied);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };
  return (
    <div className="rounded-xl border-[3px] border-ink bg-sun p-3 shadow-[var(--shadow-ink-sm)] sm:p-4">
      {compact ? (
        <p className="font-semibold leading-snug text-ink">{copy.inviteMore}</p>
      ) : (
        <>
          <p className="flex items-center gap-2 font-display text-lg uppercase tracking-wide text-ink">
            <UsersIcon className="size-5" /> {copy.inviteTitle}
          </p>
          <p className="mt-0.5 text-sm font-semibold leading-snug text-ink">{copy.inviteText}</p>
        </>
      )}
      <label htmlFor={inputId} className="sr-only">
        {copy.inviteLink}
      </label>
      <input
        id={inputId}
        readOnly
        value={url}
        onFocus={(event) => event.currentTarget.select()}
        className="mt-2 w-full min-w-0 rounded-lg border-[3px] border-ink bg-cream px-2 py-1.5 text-sm font-semibold text-ink outline-none focus-visible:ring-4 focus-visible:ring-plum-500"
      />
      <div className="mt-2 grid grid-cols-2 gap-2">
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={copy.whatsapp} className={inkStyle("mint", "sm", "whitespace-nowrap max-sm:gap-1.5 max-sm:px-2 max-[380px]:px-1.5")}>
          <ChatIcon className="size-5" /> {copy.whatsappShort}
        </a>
        <InkButton tone="cream" size="sm" onClick={copyLink} className="whitespace-nowrap max-sm:gap-1.5 max-sm:px-2 max-[380px]:px-1.5">
          {copied ? <CheckIcon className="size-5" /> : <CopyIcon className="size-5" />} {copied ? copy.copied : copy.copyLink}
        </InkButton>
      </div>
    </div>
  );
}

function whoIs(room: RoomState, seat: number, index: number, copy: (typeof ONLINE_COPY)["pt-BR"]) {
  if (room.seats[index].waiting) return index === seat ? copy.botForYou : copy.bot;
  if (index === seat) return copy.you;
  return room.seats[index].human ? copy.friend : copy.bot;
}

export function LobbyPanel({
  game,
  code,
  room,
  seat,
  inviteUrl,
  onPick,
  onStart,
  onLeave,
  onCopied,
}: {
  game: GameMeta;
  code: string;
  room: RoomState;
  seat: number;
  inviteUrl: string;
  onPick: (kid: KidId) => void;
  onStart: () => void;
  onLeave: () => void;
  onCopied: (message: string) => void;
}) {
  const copy = useCopy(ONLINE_COPY);
  const locale = useLocale();
  const startRef = useRef<HTMLButtonElement>(null);
  const isHost = room.host === seat;
  const humans = room.seats.filter((s) => s.human).length;
  const mine = room.seats[seat]?.kid ?? null;
  useEffect(() => {
    const id = window.setTimeout(() => startRef.current?.focus({ preventScroll: true }), 60);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <OverlayFrame label={copy.lobbyLabel} className="max-w-3xl p-5 sm:p-7">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <Tag tone="bubblegum">{copy.roomChip(code)}</Tag>
          <h2 className="mt-2 font-display text-3xl uppercase leading-none tracking-wide text-ink sm:text-4xl">{copy.lobbyTitle}</h2>
          <p className="mt-2 font-semibold leading-snug text-ink">{copy.lobbyText}</p>
        </div>
        <Mascot404 expression="happy" pose="controller" className="hidden w-20 shrink-0 sm:block" />
      </div>

      {humans < 2 ? (
        <div className="mt-4">
          <InviteStrip url={inviteUrl} gameTitle={game.title} onCopied={onCopied} />
        </div>
      ) : null}

      <section aria-labelledby="online-seats" className="mt-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 id="online-seats" className="font-display text-xl uppercase tracking-wide text-ink">
            {copy.seatsTitle}
          </h3>
          <p className="font-display text-sm uppercase tracking-wide text-ink-soft">{copy.humans(humans)}</p>
        </div>
        <ul className="mt-2 flex flex-wrap gap-2">
          {room.seats.map((s, index) =>
            s.human ? (
              <li key={index} className={`flex items-center gap-2 rounded-lg border-[3px] border-ink px-2.5 py-1 ${index === seat ? "bg-mint" : "bg-cream"}`}>
                <span className={`size-3 shrink-0 rounded-full border-2 border-ink ${s.present ? "bg-lime" : "bg-cream-3"}`} aria-hidden />
                <span className="font-display text-sm uppercase tracking-wide text-ink">{whoIs(room, seat, index, copy)}</span>
                <span className="text-sm font-semibold text-ink-soft">
                  {s.kid ? KID_INFO[s.kid].name : copy.noKid} · {s.present ? copy.present : copy.away}
                  {index === room.host ? ` · ${copy.host}` : ""}
                </span>
              </li>
            ) : null,
          )}
        </ul>
      </section>

      <section aria-labelledby="online-pick" className="mt-5">
        <h3 id="online-pick" className="font-display text-xl uppercase tracking-wide text-ink">
          {copy.pickTitle}
        </h3>
        <ul className="mt-2 grid grid-cols-3 gap-2 sm:gap-3">
          {KIDS.map((kid) => {
            const holder = room.seats.findIndex((s) => s.kid === kid);
            const takenByFriend = holder >= 0 && holder !== seat && room.seats[holder].human;
            const chosen = mine === kid;
            return (
              <li key={kid}>
                <button
                  type="button"
                  disabled={takenByFriend}
                  aria-pressed={chosen}
                  onClick={() => onPick(kid)}
                  className={`press flex h-full w-full flex-col items-center rounded-xl border-[3px] border-ink p-2 text-center shadow-[var(--shadow-ink-sm)] disabled:cursor-not-allowed disabled:opacity-60 ${chosen ? "bg-mint" : "bg-cream"}`}
                >
                  <KidBust who={kid} face={chosen ? "happy" : "normal"} className="w-14 sm:w-20" />
                  <span className="mt-1 font-display text-base uppercase leading-none text-ink sm:text-lg">{KID_INFO[kid].name}</span>
                  <span className="text-xs font-semibold leading-tight text-ink-soft">{KID_INFO[kid].title[locale]}</span>
                  {chosen ? <span className="mt-1 font-display text-[11px] uppercase tracking-wider text-ink">{copy.yours}</span> : null}
                  {takenByFriend ? <span className="mt-1 font-display text-[11px] uppercase tracking-wider text-ink">{copy.taken}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <p role={isHost ? undefined : "status"} className="mt-4 font-hand text-xl leading-snug text-ink-soft">
        {isHost ? copy.startHint : copy.waitHost}
      </p>
      <div className={FOOTER}>
        {isHost ? (
          <InkButton ref={startRef} tone="sun" size="lg" onClick={onStart} className="max-sm:w-full">
            <PlayIcon className="size-7" /> {copy.start}
          </InkButton>
        ) : null}
        <div className="flex flex-1 justify-center sm:justify-end">
          <SoloLink slug={game.slug} onLeave={onLeave} />
        </div>
      </div>
    </OverlayFrame>
  );
}

export function RoundResultPanel({
  game,
  room,
  seat,
  seconds,
  inviteUrl,
  onLeave,
  onCopied,
}: {
  game: GameMeta;
  room: RoomState;
  seat: number;
  seconds: number;
  inviteUrl: string;
  onLeave: () => void;
  onCopied: (message: string) => void;
}) {
  const copy = useCopy(ONLINE_COPY);
  const humans = room.seats.filter((s) => s.human).length;
  return (
    <OverlayFrame label={copy.resultLabel} className="max-w-xl p-5 sm:p-7">
      <h2 className="font-display text-3xl uppercase leading-none tracking-wide text-ink sm:text-4xl">{copy.resultTitle(room.round)}</h2>
      <ol className="mt-4 space-y-2">
        {room.places.map((index, place) => {
          const kid = room.seats[index]?.kid;
          return (
            <li key={index} className={`flex items-center gap-3 rounded-xl border-[3px] border-ink px-3 py-1.5 ${index === seat && !room.seats[index].waiting ? "bg-mint" : "bg-cream"}`}>
              <span className={`grid size-10 shrink-0 place-items-center rounded-full border-[3px] border-ink font-display text-lg text-ink ${place === 0 ? "bg-sun" : "bg-cream-2"}`}>{copy.place(place + 1)}</span>
              {kid ? <KidBust who={kid} face={place === 0 ? "happy" : "normal"} className="w-10 shrink-0" /> : null}
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg uppercase leading-none text-ink">{kid ? KID_INFO[kid].name : "?"}</span>
                <span className="text-sm font-semibold text-ink-soft">{whoIs(room, seat, index, copy)}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <p role="status" className="mt-4 rounded-lg border-[3px] border-ink bg-plum-800 px-3 py-2 font-display uppercase tracking-wider text-sun">
        {seconds > 0 ? copy.nextRound(seconds) : copy.nextRoundSoon}
      </p>
      {humans < 2 ? (
        <div className="mt-4">
          <InviteStrip url={inviteUrl} gameTitle={game.title} compact onCopied={onCopied} />
        </div>
      ) : null}
      <div className={FOOTER}>
        <div className="flex flex-1 justify-center sm:justify-end">
          <SoloLink slug={game.slug} onLeave={onLeave} />
        </div>
      </div>
    </OverlayFrame>
  );
}

export function HelpPanel({ game, onClose }: { game: GameMeta; onClose: () => void }) {
  const copy = useCopy(ONLINE_COPY);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => ref.current?.focus({ preventScroll: true }), 60);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <OverlayFrame label={copy.helpLabel(game.title)} className="max-w-3xl p-5 sm:p-7">
      <h2 className="mb-3 font-display text-2xl uppercase tracking-wide text-ink">{copy.help}</h2>
      <HowToPlay game={game} />
      <div className="mt-5 flex justify-end">
        <InkButton ref={ref} tone="cream" onClick={onClose}>
          {copy.closeHelp}
        </InkButton>
      </div>
    </OverlayFrame>
  );
}

export function CountdownBadge({ round, seconds }: { round: number; seconds: number }) {
  const copy = useCopy(ONLINE_COPY);
  return (
    <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center p-4">
      <div className="paper rounded-2xl border-[3px] border-ink px-10 py-4 text-center shadow-[var(--shadow-ink-lg)] wobbly" aria-label={copy.countdownLabel(seconds)}>
        <p className="font-display text-xl uppercase tracking-wide text-ink-soft">{copy.roundStarts(round)}</p>
        <p className="font-display text-7xl leading-none text-ink tabular-nums">{Math.max(1, seconds)}</p>
      </div>
    </div>
  );
}

export function StatusNote({ title, text }: { title: string; text?: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-3 z-[35] flex justify-center px-3">
      <p role="status" className="rounded-xl border-[3px] border-ink bg-sun px-4 py-2 text-center shadow-[var(--shadow-ink)]">
        <span className="block font-display text-lg uppercase tracking-wide text-ink">{title}</span>
        {text ? <span className="block font-semibold leading-snug text-ink">{text}</span> : null}
      </p>
    </div>
  );
}
