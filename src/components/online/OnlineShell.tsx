"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { UsersIcon } from "@/components/art/Icons";
import { GameHeader } from "@/components/game-shell/GameHeader";
import { gameAudio, gameFonts, prefersReducedMotion, waitForFonts } from "@/components/game-shell/host";
import { LoadingScreen, pickTip } from "@/components/game-shell/LoadingScreen";
import { ErrorPanel, type ErrorAction } from "@/components/game-shell/Panels";
import { useAnnouncer } from "@/components/game-shell/useAnnouncer";
import { useSidewaysRail } from "@/components/game-shell/useSidewaysRail";
import { ONLINE_LOADERS } from "@/games/online-loaders";
import type { KidId } from "@/games/pajama-war/config";
import { HUMANS_PER_ROOM, parseRoomCode, type OnlineGameInstance, type RoomState } from "@/games/pajama-war/online/protocol";
import { getGame } from "@/games/registry";
import type { LoadStage } from "@/games/types";
import { useLocale } from "@/i18n/client";
import { localePath } from "@/i18n/locales";
import { usePressSound, useSound } from "@/lib/audio/hooks";
import { ONLINE_WS_URL } from "@/lib/online";
import { ONLINE_COPY, type FailureKind } from "./copy";
import { onlineEvent } from "./onlineEvents";
import { CountdownBadge, HelpPanel, LobbyPanel, RoundResultPanel, StatusNote } from "./OnlinePanels";
import { pruneSeats, RoomClient, type RoomStatus, type RoomTarget, type RoomWelcome } from "./roomClient";

type Target = RoomTarget | { invalid: true };

const MAX_REMOUNTS = 2;

function readTarget(): Target {
  const raw = new URLSearchParams(window.location.search).get("room");
  if (raw === null) return { create: true };
  const code = parseRoomCode(raw);
  return code ? { join: code } : { invalid: true };
}

function mapStage(value: number, stage: LoadStage) {
  if (stage === "art") return 0.32 + value * 0.56;
  if (stage === "scene") return 0.92;
  return 0.3 + value * 0.02;
}

export function OnlineShell({ slug }: { slug: string }) {
  const locale = useLocale();
  const copy = ONLINE_COPY[locale];
  const game = getGame(slug, locale)!;
  const { play } = useSound();
  const pressSound = usePressSound();
  const rail = useSidewaysRail(Boolean(game.sidewaysRail));
  const { regions, announce, afterFocus } = useAnnouncer();
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<RoomClient | null>(null);
  const roomRef = useRef<RoomState | null>(null);
  const seatRef = useRef(-1);
  const closingRef = useRef(false);
  const remountsRef = useRef(0);
  const [target, setTarget] = useState<Target>(readTarget);
  const [generation, setGeneration] = useState(0);
  const [mountKey, setMountKey] = useState(0);
  const [status, setStatus] = useState<RoomStatus>({ kind: "connecting" });
  const [welcome, setWelcome] = useState<RoomWelcome | null>(null);
  const [inviteUrl, setInviteUrl] = useState("");
  const [room, setRoom] = useState<RoomState | null>(null);
  const [broken, setBroken] = useState(false);
  const [progress, setProgress] = useState(0.04);
  const [leaving, setLeaving] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const failure: FailureKind | null = "invalid" in target ? "invalid" : broken ? "broken" : status.kind === "failed" ? status.reason : null;
  const joined = welcome !== null;
  const seat = welcome?.seat ?? -1;
  const mySeat = room && seat >= 0 ? room.seats[seat] : null;
  const phase = room?.phase ?? null;
  const waiting = Boolean(mySeat?.waiting);
  const playing = phase === "playing" && !waiting;

  useLayoutEffect(() => {
    closingRef.current = false;
    return () => {
      closingRef.current = true;
    };
  }, []);

  useEffect(() => {
    if (failure) onlineEvent({ name: "online_error", kind: failure });
  }, [failure]);

  useEffect(() => {
    if ("invalid" in target) return;
    pruneSeats();
    const client = new RoomClient(ONLINE_WS_URL ?? "", target, setStatus, (next) => {
      seatRef.current = next.seat;
      setWelcome(next);
      const path = `${window.location.pathname}?room=${next.room}`;
      setInviteUrl(`${window.location.origin}${localePath(locale, `/play/${slug}/online`)}?room=${next.room}`);
      if (next.created) window.history.replaceState(window.history.state, "", path);
      if (!next.first) return;
      announce(ONLINE_COPY[locale].announceRoom(next.room));
      if (next.created) onlineEvent({ name: "online_room_create" });
      else if (!next.returning) onlineEvent({ name: "online_room_join" });
    });
    clientRef.current = client;
    const offRoom = client.onRoom((next) => {
      const prev = roomRef.current;
      roomRef.current = next;
      setRoom(next);
      const text = ONLINE_COPY[locale];
      const me = seatRef.current;
      const friends = (state: RoomState | null) => (state ? state.seats.filter((s, i) => i !== me && s.human).length : 0);
      if (prev && friends(next) > friends(prev)) announce(text.announceFriendIn);
      if (prev && friends(next) < friends(prev)) announce(text.announceFriendOut);
      const readyFriends = (state: RoomState | null) => (state ? state.seats.filter((s, i) => i !== me && s.human && s.ready).length : 0);
      if (next.phase === "result" && readyFriends(next) > readyFriends(prev) && !next.seats[me]?.ready) announce(text.friendReady(readyFriends(next), friends(next)));
      if (next.phase === "countdown" && prev?.phase !== "countdown") {
        setShowHelp(false);
        announce(text.announceCountdown(next.round), { fresh: true });
      }
      const players = (state: RoomState) => state.seats.filter((s) => s.human && !s.waiting).length;
      if (next.phase === "playing" && prev?.phase !== "playing") {
        onlineEvent({ name: "online_match_start", humans: players(next) });
        if (!next.seats[me]?.waiting) window.setTimeout(() => stageRef.current?.focus(), 40);
      }
      if (next.phase === "result" && prev?.phase !== "result") {
        onlineEvent({ name: "online_match_end", humans: players(prev ?? next) });
        const place = next.places.indexOf(me);
        if (place >= 0 && !next.seats[me]?.waiting) announce(text.announcePlace(place + 1), { fresh: true });
      }
    });
    return () => {
      offRoom();
      if (closingRef.current && client.joined) client.leave();
      else client.dispose();
      if (clientRef.current === client) clientRef.current = null;
    };
  }, [target, generation, locale, slug, announce]);

  const loading = showLoader && !failure;
  useEffect(() => {
    if (!loading) return;
    const creep = window.setInterval(() => setProgress((p) => (p < 0.28 ? p + (0.3 - p) * 0.15 : p)), 90);
    return () => window.clearInterval(creep);
  }, [loading]);

  useEffect(() => {
    const client = clientRef.current;
    if (!joined || !client) return;
    let cancelled = false;
    let instance: OnlineGameInstance | null = null;
    const reduced = prefersReducedMotion();
    const ready = () => {
      if (cancelled) return;
      setProgress(1);
      window.setTimeout(() => {
        if (cancelled) return;
        setLeaving(true);
        window.setTimeout(() => !cancelled && setShowLoader(false), reduced ? 0 : 320);
      }, reduced ? 0 : 260);
    };
    const run = async () => {
      try {
        const fonts = gameFonts();
        await waitForFonts(fonts);
        const load = ONLINE_LOADERS[slug];
        if (!load) throw new Error("no online module");
        const mod = await load();
        if (cancelled || !hostRef.current || !stageRef.current) return;
        instance = mod.mount(
          {
            locale,
            parent: hostRef.current,
            keyboardTarget: stageRef.current,
            fonts,
            reducedMotion: reduced,
            highScore: 0,
            audio: gameAudio,
            onProgress: (value, stage) => {
              if (!cancelled) setProgress((p) => Math.max(p, Math.min(0.95, mapStage(value, stage))));
            },
            onReady: ready,
            onError: () => {
              if (!cancelled) setBroken(true);
            },
            onRemount: () => {
              if (cancelled) return;
              if (remountsRef.current >= MAX_REMOUNTS) {
                setBroken(true);
                return;
              }
              remountsRef.current += 1;
              setMountKey((k) => k + 1);
            },
            onEvent: (event) => {
              if (!cancelled && event.type === "announce") announce(event.message, { transient: event.transient, fresh: event.fresh });
            },
          },
          client,
        );
        if (cancelled) {
          instance.destroy();
          instance = null;
        }
      } catch {
        if (!cancelled) setBroken(true);
      }
    };
    void run();
    const host = hostRef.current;
    return () => {
      cancelled = true;
      instance?.destroy();
      host?.replaceChildren();
    };
  }, [joined, generation, mountKey, slug, locale, announce]);

  const counting = phase === "countdown";
  const startsAt = room?.startsAt ?? 0;
  useEffect(() => {
    if (!counting) return;
    const update = () => {
      const client = clientRef.current;
      if (client) setSeconds(Math.max(0, Math.ceil((startsAt - client.serverNow()) / 1000)));
    };
    const first = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 200);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [counting, startsAt]);

  const reset = useCallback((next: Target) => {
    setWelcome(null);
    setRoom(null);
    roomRef.current = null;
    seatRef.current = -1;
    remountsRef.current = 0;
    setBroken(false);
    setStatus({ kind: "connecting" });
    setProgress(0.04);
    setLeaving(false);
    setShowLoader(true);
    setTarget(next);
    setGeneration((g) => g + 1);
  }, []);

  const createRoom = useCallback(() => {
    play("confirm");
    clientRef.current?.leave();
    window.history.replaceState(window.history.state, "", window.location.pathname);
    reset({ create: true });
  }, [play, reset]);

  const retry = useCallback(() => {
    play("confirm");
    if (broken) {
      window.location.reload();
      return;
    }
    const client = clientRef.current;
    if (client && joined) {
      client.retry();
      return;
    }
    reset(readTarget());
  }, [play, broken, joined, reset]);

  const leaveRoom = useCallback(() => clientRef.current?.leave(), []);

  const pick = useCallback(
    (kid: KidId) => {
      play("click");
      clientRef.current?.pick(kid);
    },
    [play],
  );

  const startNow = useCallback(() => {
    play("confirm");
    clientRef.current?.start();
  }, [play]);

  const playAgain = useCallback(() => {
    play("confirm");
    clientRef.current?.ready();
  }, [play]);

  const failureActions = (kind: FailureKind): ErrorAction[] => {
    const solo: ErrorAction = { key: "solo", label: copy.solo, tone: "cream", href: `/play/${slug}`, onClick: leaveRoom };
    const create: ErrorAction = { key: "new", label: copy.newRoom, tone: kind === "invalid" || kind === "gone" || kind === "full" || kind === "lost" ? "sun" : "cream", onClick: createRoom };
    if (kind === "busy" || kind === "down" || kind === "broken" || kind === "lost") return [{ key: "retry", label: copy.retry, tone: "sun", onClick: retry }, create, solo];
    if (kind === "moved") return [{ key: "retry", label: copy.playHere, tone: "sun", onClick: retry }, create, solo];
    return [create, solo];
  };

  const lobby = !failure && !loading && joined && room?.phase === "lobby" && mySeat !== null;
  const result = !failure && !loading && joined && room?.phase === "result" && room.places.length > 0;
  const overlay = Boolean(failure) || showHelp || lobby || result;
  const humans = room ? room.seats.filter((s) => s.human).length : 0;
  const tip = pickTip(0, game.tips, locale);

  return (
    <div data-game-shell onFocus={afterFocus} {...pressSound} className={`on-dark flex h-dvh overflow-clip bg-plum-900 ${rail ? "flex-row" : "flex-col"}`} style={{ backgroundImage: "var(--dots-dark)", backgroundSize: "18px 18px" }}>
      <GameHeader
        game={game}
        rail={rail}
        onHelp={() => setShowHelp(true)}
        helpDisabled={loading || phase === "countdown" || playing}
        before={
          welcome && !rail ? (
            <p className="hidden shrink-0 items-center gap-1.5 rounded-lg border-[3px] border-ink bg-bubblegum px-2 py-0.5 font-display text-xs uppercase tracking-wide text-ink sm:flex">
              <UsersIcon className="size-4" />
              <span>
                {copy.roomChip(welcome.room)} · {humans}/{HUMANS_PER_ROOM}
              </span>
            </p>
          ) : null
        }
      />

      <div className="relative min-h-0 min-w-0 flex-1">
        <div
          ref={stageRef}
          data-pad-stage=""
          tabIndex={0}
          inert={!playing || overlay}
          role="application"
          aria-roledescription={copy.game}
          aria-label={game.controlsSummary ?? game.title}
          className="absolute inset-0 touch-none select-none outline-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] focus-visible:outline-none [&:focus-visible_canvas]:outline-4 [&:focus-visible_canvas]:outline-offset-2 [&:focus-visible_canvas]:outline-sun"
        >
          <div ref={hostRef} className="flow-root h-full w-full [&_canvas]:rounded-xl [&_canvas]:border-[3px] [&_canvas]:border-ink" />
        </div>

        {!failure && !loading && room?.phase === "countdown" ? <CountdownBadge round={room.round} seconds={seconds} /> : null}
        {!failure && !loading && waiting && (phase === "playing" || phase === "countdown") ? <StatusNote title={copy.waitingTitle} text={copy.waitingText} /> : null}
        {!failure && !loading && status.kind === "reconnecting" ? <StatusNote title={copy.reconnecting} /> : null}

        <AnimatePresence>
          {lobby && room && welcome ? (
            <LobbyPanel key="lobby" game={game} code={welcome.room} room={room} seat={seat} inviteUrl={inviteUrl} onPick={pick} onStart={startNow} onLeave={leaveRoom} onCopied={(message) => announce(message, { fresh: true })} />
          ) : null}
          {result && room ? <RoundResultPanel key={`result-${room.round}`} game={game} room={room} seat={seat} inviteUrl={inviteUrl} onAgain={playAgain} onStart={startNow} onPick={pick} onLeave={leaveRoom} onCopied={(message) => announce(message, { fresh: true })} /> : null}
          {failure ? <ErrorPanel key={`failure-${failure}`} title={copy.failures[failure].title} text={copy.failures[failure].text} actions={failureActions(failure)} /> : null}
          {showHelp && !failure ? <HelpPanel key="help" game={game} onClose={() => setShowHelp(false)} /> : null}
        </AnimatePresence>

        {loading ? <LoadingScreen progress={progress} tip={tip} leaving={leaving} /> : null}
      </div>
      <div className="sr-only" data-testid="game-announcer">
        <p aria-live="polite" aria-atomic="true">
          {regions[0]}
        </p>
        <p aria-live="polite" aria-atomic="true">
          {regions[1]}
        </p>
      </div>
    </div>
  );
}
