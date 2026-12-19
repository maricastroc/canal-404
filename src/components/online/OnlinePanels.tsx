"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeftIcon, ChatIcon, CheckIcon, ChevronUpIcon, CopyIcon, LockIcon, PlayIcon, RestartIcon, UsersIcon } from "@/components/art/Icons";
import { KidBust } from "@/components/characters/Heads";
import { HowToPlay } from "@/components/game-shell/HowToPlay";
import { OverlayFrame } from "@/components/game-shell/Panels";
import { Mascot404 } from "@/components/mascot/Mascot404";
import { IntentLink } from "@/components/ui/IntentLink";
import { InkButton, inkStyle, Tag } from "@/components/ui/Primitives";
import { KID_INFO, KIDS, type KidId } from "@/games/pajama-war/config";
import { HUMANS_PER_ROOM, type RoomState } from "@/games/pajama-war/online/protocol";
import type { GameMeta } from "@/games/registry";
import { useCopy, useLocale } from "@/i18n/client";
import { ONLINE_COPY } from "./copy";

const FOOTER =
  "sticky z-10 mt-4 flex flex-wrap items-center gap-3 rounded-b-[inherit] border-t-[3px] border-ink paper sm:-bottom-6 sm:-mx-7 sm:-mb-7 sm:px-7 sm:py-3 max-sm:-bottom-(--frame-pb) max-sm:-mx-5 max-sm:-mb-5 max-sm:px-4 max-sm:pt-3 max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]";

const QUIET_LINK =
  "relative inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1 font-display text-base uppercase tracking-wide text-ink-soft underline decoration-2 underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] hover:text-ink";

const HELPER = "text-sm font-semibold leading-snug text-ink-soft";

const CARD = {
  open: "press bg-cream shadow-[var(--shadow-ink-sm)]",
  chosen: "press bg-mint shadow-[var(--shadow-ink-sm)]",
  taken: "cursor-not-allowed bg-cream-3",
};

export function SoloLink({ slug, onLeave }: { slug: string; onLeave: () => void }) {
  const copy = useCopy(ONLINE_COPY);
  return (
    <IntentLink href={`/play/${slug}`} onClick={onLeave} className={QUIET_LINK}>
      <ArrowLeftIcon className="size-4" /> {copy.leaveSolo}
    </IntentLink>
  );
}

export function InviteStrip({ url, gameTitle, open = 2, compact = false, onCopied }: { url: string; gameTitle: string; open?: number; compact?: boolean; onCopied: (message: string) => void }) {
  const copy = useCopy(ONLINE_COPY);
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (manual) inputRef.current?.select();
  }, [manual]);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${copy.shareText(gameTitle)} ${url}`)}`;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      setManual(true);
      inputRef.current?.select();
      return;
    }
    setCopied(true);
    onCopied(copy.copied);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };
  return (
    <div className="rounded-xl border-[3px] border-ink bg-cream-2 px-3 py-2.5 sm:px-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        {compact ? (
          <p className="min-w-0 flex-1 basis-56 text-sm font-semibold leading-snug text-ink">{copy.inviteMore}</p>
        ) : (
          <div className="min-w-0 flex-1 basis-60">
            <p className="flex items-center gap-2 font-display text-base uppercase leading-tight tracking-wide text-ink">
              <UsersIcon className="size-5 shrink-0" /> {copy.inviteTitle}
            </p>
            <p className={`mt-0.5 ${HELPER}`}>{copy.inviteText(open)}</p>
          </div>
        )}
        <div className="grid w-full grid-cols-1 gap-2 min-[460px]:grid-cols-2 sm:flex sm:w-auto">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={inkStyle("mint", "sm", "whitespace-nowrap")}>
            <ChatIcon className="size-5" /> {copy.whatsapp}
          </a>
          <InkButton tone="cream" size="sm" onClick={copyLink} className="whitespace-nowrap">
            {copied ? <CheckIcon className="size-5" /> : <CopyIcon className="size-5" />} {copied ? copy.copied : copy.copyLink}
          </InkButton>
        </div>
      </div>
      {manual ? (
        <>
          <label htmlFor={inputId} className="sr-only">
            {copy.inviteLink}
          </label>
          <input
            ref={inputRef}
            id={inputId}
            readOnly
            value={url}
            onFocus={(event) => event.currentTarget.select()}
            className="mt-2 w-full min-w-0 rounded-lg border-[3px] border-ink bg-cream px-2 py-1.5 text-sm font-semibold text-ink outline-none focus-visible:ring-4 focus-visible:ring-plum-500"
          />
        </>
      ) : null}
    </div>
  );
}

function whoIs(room: RoomState, seat: number, index: number, copy: (typeof ONLINE_COPY)["pt-BR"]) {
  if (room.seats[index].waiting) return index === seat ? copy.botForYou : copy.bot;
  if (index === seat) return copy.you;
  return room.seats[index].human ? copy.friend : copy.bot;
}

function SeatSlot({ room, seat, index }: { room: RoomState; seat: number; index: number }) {
  const copy = useCopy(ONLINE_COPY);
  const s = room.seats[index];
  return (
    <li className={`flex min-h-11 min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 rounded-lg border-[3px] border-ink px-2.5 py-1 ${index === seat ? "bg-mint" : "bg-cream"}`}>
      <span className={`size-3 shrink-0 rounded-full border-2 border-ink ${s.present ? "bg-lime" : "bg-cream-3"}`} aria-hidden />
      <span className="shrink-0 font-display text-sm uppercase tracking-wide text-ink">{whoIs(room, seat, index, copy)}</span>
      {index === room.host ? (
        <Tag tone="sun" className="shrink-0">
          {copy.host}
        </Tag>
      ) : null}
      <span className="ml-auto flex min-w-0 items-center gap-1.5 text-sm font-semibold leading-snug text-ink-soft">
        {!s.present ? (
          copy.away
        ) : s.kid ? (
          <>
            <KidBust who={s.kid} face="happy" className="w-7 shrink-0" />
            <span className="truncate font-display uppercase tracking-wide text-ink">{KID_INFO[s.kid].name}</span>
          </>
        ) : (
          copy.noKid
        )}
      </span>
    </li>
  );
}

function KidPicker({ room, seat, onPick }: { room: RoomState; seat: number; onPick: (kid: KidId) => void }) {
  const copy = useCopy(ONLINE_COPY);
  const locale = useLocale();
  const mine = room.seats[seat]?.kid ?? null;
  return (
    <ul className="mt-1.5 grid grid-cols-3 gap-2 sm:gap-3">
      {KIDS.map((kid) => {
        const holder = room.seats.findIndex((s) => s.kid === kid);
        const taken = holder >= 0 && holder !== seat && room.seats[holder].human;
        const chosen = mine === kid;
        const state = taken ? "taken" : chosen ? "chosen" : "open";
        return (
          <li key={kid}>
            <button
              type="button"
              disabled={taken}
              aria-pressed={chosen}
              onClick={() => onPick(kid)}
              className={`relative flex h-full w-full flex-col items-center rounded-xl border-[3px] border-ink px-1.5 pb-2 pt-2.5 text-center ${CARD[state]}`}
            >
              {state !== "open" ? (
                <span className={`absolute -right-2 -top-2 grid size-7 place-items-center rounded-full border-[3px] border-ink ${chosen ? "bg-sun" : "bg-cream-2"}`} aria-hidden>
                  {chosen ? <CheckIcon className="size-4" /> : <LockIcon className="size-3.5" />}
                </span>
              ) : null}
              <KidBust who={kid} face={chosen ? "happy" : "normal"} className={`w-14 sm:w-16 ${taken ? "opacity-45 grayscale" : ""}`} />
              <span className={`mt-1 font-display text-base uppercase leading-none sm:text-lg ${taken ? "text-ink-soft" : "text-ink"}`}>{KID_INFO[kid].name}</span>
              {state === "open" ? (
                <span className="text-xs font-semibold leading-tight text-ink-soft">{KID_INFO[kid].title[locale]}</span>
              ) : (
                <span className={`mt-0.5 rounded-md px-1.5 py-px font-display text-[10px] uppercase leading-tight tracking-wide sm:text-[11px] sm:tracking-wider ${chosen ? "bg-ink text-cream" : "text-ink-soft"}`}>
                  {chosen ? copy.yours : copy.taken}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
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
  const startRef = useRef<HTMLButtonElement>(null);
  const isHost = room.host === seat;
  const people = room.seats.flatMap((s, index) => (s.human ? [index] : [])).sort((a, b) => Number(b === seat) - Number(a === seat));
  const open = Math.max(0, HUMANS_PER_ROOM - people.length);
  const unpicked = people.filter((index) => !room.seats[index].kid);
  const startHint = unpicked.includes(seat) ? copy.autoPickYou : unpicked.length > 0 ? copy.autoPickFriend : copy.startHint;
  useEffect(() => {
    const id = window.setTimeout(() => startRef.current?.focus({ preventScroll: true }), 60);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <OverlayFrame label={copy.lobbyLabel} className="max-w-3xl p-5 sm:p-7 sm:pt-6">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h2 className="font-display text-3xl uppercase leading-none tracking-wide text-ink sm:text-4xl">{copy.lobbyTitle}</h2>
            <Tag tone="bubblegum">{copy.roomChip(code)}</Tag>
          </div>
          <p className="mt-1.5 font-semibold leading-snug text-ink">{copy.lobbyText}</p>
        </div>
        <Mascot404 expression="happy" pose="controller" className="hidden w-11 shrink-0 sm:block" />
      </div>

      {open > 0 ? (
        <div className="mt-4">
          <InviteStrip url={inviteUrl} gameTitle={game.title} open={open} onCopied={onCopied} />
        </div>
      ) : null}

      <section aria-labelledby="online-seats" className="mt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 id="online-seats" className="font-display text-lg uppercase tracking-wide text-ink">
            {copy.seatsTitle}
          </h3>
          <p className="font-display text-sm uppercase tracking-wide text-ink-soft">{copy.humans(people.length)}</p>
        </div>
        <ul className="mt-1.5 grid gap-2 sm:grid-cols-3">
          {people.map((index) => (
            <SeatSlot key={index} room={room} seat={seat} index={index} />
          ))}
          {Array.from({ length: open }, (_, slot) => (
            <li key={`open-${slot}`} className="flex min-h-11 items-center gap-2 rounded-lg border-[3px] border-dashed border-ink/45 px-2.5 py-1">
              <span className="size-3 shrink-0 rounded-full border-2 border-dashed border-ink/60 motion-safe:animate-pulse" aria-hidden />
              <span className={HELPER}>{copy.openSeat}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="online-pick" className="mt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 id="online-pick" className="font-display text-lg uppercase tracking-wide text-ink">
            {copy.pickTitle}
          </h3>
          <p className={HELPER}>{copy.pickHint}</p>
        </div>
        <KidPicker room={room} seat={seat} onPick={onPick} />
      </section>

      {isHost ? <p className={`mt-3 text-center sm:hidden ${HELPER}`}>{startHint}</p> : null}

      <div className={FOOTER}>
        {isHost ? (
          <>
            <InkButton ref={startRef} tone="sun" size="lg" onClick={onStart} className="whitespace-nowrap max-sm:min-h-14 max-sm:w-full max-sm:px-4 max-sm:text-xl sm:px-6">
              <PlayIcon className="size-7" /> {copy.start}
            </InkButton>
            <p className={`min-w-0 flex-1 basis-44 max-sm:hidden ${HELPER}`}>{startHint}</p>
          </>
        ) : (
          <p role="status" className={`min-w-0 flex-1 basis-44 max-sm:text-center ${HELPER}`}>
            {copy.waitHost}
          </p>
        )}
        <div className="flex justify-center max-sm:w-full">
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
  inviteUrl,
  onAgain,
  onStart,
  onPick,
  onLeave,
  onCopied,
}: {
  game: GameMeta;
  room: RoomState;
  seat: number;
  inviteUrl: string;
  onAgain: () => void;
  onStart: () => void;
  onPick: (kid: KidId) => void;
  onLeave: () => void;
  onCopied: (message: string) => void;
}) {
  const copy = useCopy(ONLINE_COPY);
  const againRef = useRef<HTMLButtonElement>(null);
  const [picking, setPicking] = useState(false);
  const pickerId = useId();
  const me = room.seats[seat];
  const others = room.seats.filter((s, index) => index !== seat && s.human);
  const ready = Boolean(me?.ready);
  const othersReady = others.filter((s) => s.ready).length;
  const friendReady = othersReady > 0;
  const waitingOnFriend = ready && othersReady < others.length;
  const roomLeft = room.seats.filter((s) => s.human).length < HUMANS_PER_ROOM;
  const isHost = room.host === seat;
  useEffect(() => {
    const id = window.setTimeout(() => againRef.current?.focus({ preventScroll: true }), 60);
    return () => window.clearTimeout(id);
  }, []);
  const status = waitingOnFriend ? copy.waitFriend(others.length - othersReady) : friendReady && !ready ? copy.friendReady(othersReady, others.length) : null;
  return (
    <OverlayFrame label={copy.resultLabel} className="max-w-xl p-5 sm:p-7 sm:pt-6">
      <h2 className="font-display text-3xl uppercase leading-none tracking-wide text-ink sm:text-4xl">{copy.resultTitle(room.round)}</h2>
      <ol className="mt-4 space-y-2">
        {room.places.map((index, place) => {
          const kid = room.placed[place] ?? room.seats[index]?.kid;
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
      {status ? (
        <p role="status" className="mt-4 rounded-lg border-[3px] border-ink bg-plum-800 px-3 py-2 font-display uppercase tracking-wider text-sun">
          {status}
        </p>
      ) : others.length > 0 && !ready ? (
        <p className={`mt-3 ${HELPER}`}>{copy.againHint(others.length + 1)}</p>
      ) : null}
      <div className="mt-4">
        <button
          type="button"
          aria-expanded={picking}
          aria-controls={pickerId}
          onClick={() => setPicking((open) => !open)}
          className="inline-flex items-center gap-1.5 rounded-md font-display text-base uppercase tracking-wide text-ink underline decoration-2 underline-offset-4 hover:text-ink-soft"
        >
          {copy.changeKid}
          <ChevronUpIcon className={`size-4 transition-transform ${picking ? "" : "rotate-180"}`} />
        </button>
        <div id={pickerId} hidden={!picking}>
          {picking ? <KidPicker room={room} seat={seat} onPick={onPick} /> : null}
        </div>
      </div>
      {roomLeft ? (
        <div className="mt-4">
          <InviteStrip url={inviteUrl} gameTitle={game.title} compact onCopied={onCopied} />
        </div>
      ) : null}
      <div className={FOOTER}>
        {ready ? (
          <InkButton tone="mint" size="lg" disabled className="whitespace-nowrap max-sm:min-h-14 max-sm:w-full max-sm:px-4 max-sm:text-xl sm:px-6 disabled:opacity-100">
            <CheckIcon className="size-7" /> {copy.readyDone}
          </InkButton>
        ) : (
          <InkButton ref={againRef} tone="sun" size="lg" onClick={onAgain} className="whitespace-nowrap max-sm:min-h-14 max-sm:w-full max-sm:px-4 max-sm:text-xl sm:px-6">
            <RestartIcon className="size-7" /> {me?.waiting ? copy.joinNext : copy.again}
          </InkButton>
        )}
        {waitingOnFriend && isHost ? (
          <InkButton tone="cream" size="md" onClick={onStart} className="whitespace-nowrap max-sm:w-full">
            <PlayIcon className="size-5" /> {copy.startAnyway}
          </InkButton>
        ) : null}
        <div className="flex flex-1 justify-center max-sm:w-full sm:justify-end">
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
