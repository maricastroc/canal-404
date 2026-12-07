"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { GAME_LOGOS } from "@/components/art/GameLogos";
import { Mascot404, type MascotExpression } from "@/components/mascot/Mascot404";
import { CatArt, OnAirSign } from "@/components/room/objects/Decor";
import { TvKnob, TvSet } from "@/components/room/objects/TvSet";
import { SpeechBubble } from "@/components/ui/SpeechBubble";
import { useCopy, useLocale } from "@/i18n/client";
import { useSound } from "@/lib/audio/hooks";
import { formatNumber } from "@/i18n/format";
import { isRecent, milestones, nextMilestone, plaques, readAudience, type Audience, type Milestone } from "@/lib/metrics/audience";
import { CableTrayArt, ColorBars, MONITOR_SCREEN, PlaqueArt, Static, StudioMonitorArt, VuMeterArt, WallClockArt } from "./art";
import { AUDIENCE_COPY } from "./copy";
import { DailyMonitor } from "./DailyMonitor";
import { clockLabel, useCountUp, useGlance, useWallClock } from "./hooks";
import { Lineup, type GameNames } from "./Lineup";
import { HowWeCount, Milestones } from "./Notes";

type Load = { state: "loading" } | { state: "ready"; audience: Audience } | { state: "down" };

const TIMEOUT_MS = 10_000;
const REFRESH_MS = 10 * 60_000;
const EXPRESSIONS: MascotExpression[] = ["happy", "wink", "happy", "neutral"];
const WALL_PLAQUES = 3;

function useAudience() {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [request, setRequest] = useState({ attempt: 0, quiet: false });
  const fetchedAt = useRef(0);
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
    fetch("/api/metrics", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((data: unknown) => {
        if (cancelled) return;
        fetchedAt.current = Date.now();
        const audience = readAudience(data);
        if (audience) setLoad({ state: "ready", audience });
        else if (!request.quiet) setLoad({ state: "down" });
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [request]);
  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== "visible" || fetchedAt.current === 0 || Date.now() - fetchedAt.current < REFRESH_MS) return;
      fetchedAt.current = Date.now();
      setRequest((r) => ({ attempt: r.attempt + 1, quiet: true }));
    };
    const timer = window.setInterval(check, 30_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
    };
  }, []);
  const retry = () => {
    setLoad({ state: "loading" });
    setRequest((r) => ({ attempt: r.attempt + 1, quiet: false }));
  };
  return { load, retry };
}

function Count({ value }: { value: number | null }) {
  const locale = useLocale();
  const shown = useCountUp(value);
  if (value === null || shown === null) return <span>—</span>;
  return (
    <>
      <span aria-hidden>{formatNumber(shown, locale)}</span>
      <span className="sr-only">{formatNumber(value, locale)}</span>
    </>
  );
}

function Screen({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`absolute overflow-hidden ${className}`} style={style}>
      {children}
      <div className="pointer-events-none absolute inset-0 scanlines opacity-60" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(0_0_0/0.28))]" aria-hidden />
    </div>
  );
}

function SwitchOn() {
  return (
    <div className="pointer-events-none absolute inset-0 animate-[channel-in_0.7s_ease-out_reverse_both]" aria-hidden>
      <Static />
    </div>
  );
}

function BigTv({ load, channel, flash, onKnob, onRetry, knob }: { load: Load; channel: "total" | "today"; flash: number; knob: number; onKnob: () => void; onRetry: () => void }) {
  const copy = useCopy(AUDIENCE_COPY);
  const audience = load.state === "ready" ? load.audience : null;
  const today = audience ? audience.days[audience.days.length - 1]?.players ?? 0 : null;
  return (
    <div className="relative mx-auto aspect-[480/400] w-full">
      <TvSet glow={load.state === "ready"} />
      <button
        type="button"
        onClick={onKnob}
        disabled={load.state !== "ready"}
        aria-label={copy.knob[channel === "total" ? "players" : "today"]}
        className="absolute left-[78.3%] top-[18%] w-[15%] cursor-pointer rounded-full disabled:cursor-default"
      >
        <TvKnob angle={knob} />
      </button>
      <Screen className={`left-[10.4%] top-[14.5%] h-[61.5%] w-[61.25%] rounded-[11%] ${load.state === "ready" ? "bg-screen" : "bg-plum-950"}`}>
        {load.state === "loading" && (
          <>
            <Static className="opacity-70" />
            <p className="absolute inset-x-0 bottom-[16%] mx-auto w-fit border-[3px] border-ink bg-ink px-3 py-1 font-display text-[clamp(0.8rem,2.4vw,1.2rem)] uppercase tracking-wider text-cream">{copy.tuning}</p>
          </>
        )}
        {load.state === "down" && (
          <>
            <ColorBars />
            <div className="absolute inset-x-0 bottom-[10%] mx-auto flex w-[88%] flex-col items-center gap-1.5 border-[3px] border-ink bg-ink px-2 py-2 text-center">
              <p className="font-display text-[clamp(0.85rem,2.6vw,1.35rem)] uppercase leading-none text-cream">{copy.trouble}</p>
              <p className="text-[clamp(0.7rem,1.6vw,0.85rem)] font-semibold leading-tight text-cream-2">{copy.troubleNote}</p>
              <button type="button" onClick={onRetry} className="press min-h-11 rounded-md border-[3px] border-cream bg-sun px-3 font-display text-sm uppercase text-ink">
                {copy.retry}
              </button>
            </div>
          </>
        )}
        {audience && (
          <div className="flex h-full flex-col items-center justify-center px-3 text-center text-ink">
            <p className="font-display text-[clamp(0.72rem,1.7vw,1rem)] uppercase tracking-[0.18em]">{channel === "total" ? copy.players : copy.today}</p>
            <p className="font-display text-[clamp(3.4rem,10.5vw,7rem)] leading-[0.9] [text-shadow:3px_4px_0_rgb(29_24_48/0.18)]">
              <Count value={channel === "total" ? audience.totals.players : today} />
            </p>
            <p className="mt-1 text-balance text-[clamp(0.75rem,1.6vw,0.95rem)] font-semibold leading-tight">{channel === "total" ? copy.playersNote : copy.todayNote}</p>
            <span className="mt-2 rounded-md border-2 border-ink bg-paper px-2 py-0.5 font-display text-[10px] uppercase tracking-wider">{copy.estimate}</span>
          </div>
        )}
        {audience && <SwitchOn key={`on-${flash}`} />}
      </Screen>
    </div>
  );
}

function Monitor({ label, load, blink, children }: { label: string; load: Load; blink: number; children: ReactNode }) {
  return (
    <div className="relative aspect-[300/250] w-full">
      <StudioMonitorArt label={label} live={load.state !== "down"} blink={blink} />
      <Screen className="rounded-[8%] bg-plum-950" style={MONITOR_SCREEN}>
        {load.state === "ready" ? (
          <>
            <div className="flex h-full flex-col items-center justify-center px-2 text-center">{children}</div>
            <SwitchOn />
          </>
        ) : (
          <Static className={load.state === "down" ? "opacity-80" : "opacity-50"} />
        )}
      </Screen>
    </div>
  );
}

const DESK_LIGHTS = [
  { tone: "bg-tomato", glow: "animate-[glow-pulse_1.8s_ease-in-out_infinite] shadow-[0_0_10px_#ef4f43]" },
  { tone: "bg-sun", glow: "opacity-80" },
  { tone: "bg-lime", glow: "animate-[antenna-blink_2.9s_ease-in-out_0.6s_infinite] shadow-[0_0_8px_#93cf4c]" },
  { tone: "bg-sky", glow: "opacity-80" },
  { tone: "bg-bubblegum", glow: "opacity-80" },
  { tone: "bg-plum-300", glow: "animate-[antenna-blink_4.1s_ease-in-out_1.3s_infinite]" },
  { tone: "bg-mint", glow: "opacity-80" },
  { tone: "bg-tangerine", glow: "animate-[antenna-blink_3.3s_ease-in-out_2.1s_infinite] shadow-[0_0_8px_#ff8a3d]" },
  { tone: "bg-cream", glow: "opacity-80" },
];

function Desk({ load }: { load: Load }) {
  const copy = useCopy(AUDIENCE_COPY);
  const locale = useLocale();
  const audience = load.state === "ready" ? load.audience : null;
  const starts = audience?.totals.starts ?? 0;
  const finished = audience && starts > 0 ? audience.totals.finishes / starts : null;
  const percent = useCountUp(finished === null ? null : Math.round(finished * 100));
  const clock = audience ? clockLabel(audience.updatedAt, locale) : null;
  return (
    <div className="relative z-10 -mt-2 rounded-t-[20px] border-[4px] border-ink bg-wood px-3 pb-4 pt-3 shadow-[inset_0_6px_0_#c98352,inset_0_-10px_0_#7c4527] sm:px-6">
      <div className="grid items-center gap-3 md:grid-cols-[1.3fr_1fr] md:gap-6">
        <div className="flex items-center gap-3">
          <div className="w-[48%] max-w-[15rem] shrink-0">
            <VuMeterArt value={finished ?? 0} label={copy.finishRate.toUpperCase()} />
          </div>
          <div className="min-w-0 text-cream">
            <p className="font-display text-[clamp(2rem,5vw,3.2rem)] leading-none [text-shadow:3px_3px_0_var(--color-ink)]">
              {percent === null ? "—" : <span aria-hidden>{`${percent}%`}</span>}
              {finished !== null && <span className="sr-only">{`${Math.round(finished * 100)}%`}</span>}
            </p>
            <p className="mt-1 text-sm font-semibold leading-snug sm:text-base">{copy.finishRateNote}</p>
            {audience && <p className="mt-0.5 text-xs font-semibold text-cream-2">{copy.finishRateOf(formatNumber(audience.totals.finishes, locale), formatNumber(starts, locale))}</p>}
          </div>
        </div>
        <div className="flex items-stretch gap-3">
          <div className="flex-1 rounded-xl border-[3px] border-ink bg-ink-soft p-2 shadow-[var(--shadow-ink-sm)]">
            <p className="font-display text-[10px] uppercase tracking-[0.2em] text-cream-2">{copy.updated}</p>
            <div className="mt-1 rounded-md border-2 border-ink bg-plum-950 px-2 py-1">
              <p className="font-display text-2xl leading-none text-tomato tabular-nums [text-shadow:0_0_8px_rgb(239_79_67/0.7)]">{clock?.time ?? "--:--"}</p>
              <p className="min-h-4 font-display text-[11px] uppercase tracking-widest text-cream-3">{clock?.date ?? ""}</p>
            </div>
          </div>
          <a href="#how" className="press flex w-[46%] -rotate-2 flex-col justify-center border-[3px] border-ink bg-paper px-3 py-2 text-ink shadow-[var(--shadow-ink)] wobbly-sm">
            <span className="font-display text-sm uppercase leading-tight">{copy.howCard}</span>
            <span className="mt-0.5 text-xs font-semibold leading-snug text-ink-soft">{copy.howCardNote}</span>
          </a>
        </div>
      </div>
      <div className="mt-3 hidden items-center gap-2 sm:flex" aria-hidden>
        {DESK_LIGHTS.map(({ tone, glow }) => (
          <span key={tone} className={`size-5 rounded-md border-[3px] border-ink ${tone} ${load.state === "ready" ? glow : "opacity-60"}`} />
        ))}
        <span className="ml-auto h-3 w-40 rounded-full border-[3px] border-ink bg-[#55301e]" />
      </div>
    </div>
  );
}

function Host({ text, expression, look, onPoke, phone, children }: { text: string; expression: MascotExpression; look: { x: number; y: number }; onPoke: () => void; phone: boolean; children?: ReactNode }) {
  const copy = useCopy(AUDIENCE_COPY);
  if (phone) {
    return (
      <div className="relative mt-2 flex items-end gap-2 sm:gap-4 lg:hidden">
        <button type="button" onClick={onPoke} aria-label={copy.mascot} className="w-24 shrink-0 cursor-pointer rounded-xl sm:w-28">
          <span className="block origin-bottom animate-[peek-bob_3.4s_ease-in-out_infinite]">
            <Mascot404 pose="peek" expression={expression} look={look} className="w-full" />
          </span>
        </button>
        <SpeechBubble tail="left" className="mb-6 font-hand text-base leading-snug sm:max-w-md sm:text-lg">
          <span aria-live="polite">{text}</span>
        </SpeechBubble>
        {children}
      </div>
    );
  }
  return (
    <div className="relative flex flex-col items-center">
      <SpeechBubble tail="bottom" className="mb-6 font-hand text-base leading-snug lg:text-lg">
        <span aria-live="polite">{text}</span>
      </SpeechBubble>
      <button type="button" onClick={onPoke} aria-label={copy.mascot} className="w-[80%] cursor-pointer rounded-xl">
        <span className="block origin-bottom animate-[peek-bob_3.4s_ease-in-out_infinite]">
          <Mascot404 pose="full" expression={expression} look={look} className="w-full" />
        </span>
      </button>
    </div>
  );
}

function Sleeping() {
  return (
    <span className="pointer-events-none absolute -top-[36%] left-[14%] hidden h-[50%] w-[24%] sm:block" aria-hidden>
      {["z", "Z", "z"].map((z, i) => (
        <span
          key={i}
          className="absolute font-display text-[clamp(11px,1.2vw,18px)] text-cream"
          style={{ left: `${i * 26}%`, bottom: `${i * 14}%`, animation: `zzz 3.2s ease-out ${i * 1.05}s infinite`, opacity: 0, textShadow: "2px 2px 0 #1d1830" }}
        >
          {z}
        </span>
      ))}
    </span>
  );
}

function Plaques({ items, fresh, className = "" }: { items: (Milestone & { tier: number })[]; fresh: string | null; className?: string }) {
  const copy = useCopy(AUDIENCE_COPY);
  const locale = useLocale();
  if (items.length === 0) return null;
  return (
    <ul className={`flex items-start justify-center gap-[4%] ${className}`} aria-hidden>
      {items.map((m, i) => (
        <li key={m.value} className={`relative w-[30%] min-w-11 ${i % 2 ? "rotate-2" : "-rotate-2"}`}>
          <PlaqueArt value={formatNumber(m.value, locale)} tier={m.tier} />
          {fresh === m.day && (
            <span className="absolute -right-[18%] top-[18%] rotate-12 rounded-md border-2 border-ink bg-tomato px-1 font-display text-[10px] uppercase leading-tight text-cream shadow-[var(--shadow-ink-sm)] animate-[pop-in_0.5s_ease-out_both]">
              {copy.fresh}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function PrimePoster({ game }: { game: string }) {
  const copy = useCopy(AUDIENCE_COPY);
  const Logo = GAME_LOGOS[game];
  if (!Logo) return null;
  return (
    <div className="relative rotate-[4deg] border-[3px] border-ink bg-paper p-[5%] shadow-[var(--shadow-ink-sm)]" aria-hidden>
      <span className="absolute -top-2 left-1/2 h-3.5 w-[46%] -translate-x-1/2 -rotate-3 bg-sun/80" />
      <div className="rounded-sm border-2 border-ink bg-plum-800 px-[8%] py-[12%]">
        <Logo className="h-auto w-full" />
      </div>
      <p className="mt-1 text-center font-display text-[clamp(8px,0.8vw,11px)] uppercase leading-none tracking-wide text-ink">{copy.primeTime}</p>
    </div>
  );
}

function ControlRoom({ load, onRetry, names }: { load: Load; onRetry: () => void; names: GameNames }) {
  const copy = useCopy(AUDIENCE_COPY);
  const locale = useLocale();
  const { play } = useSound();
  const [channel, setChannel] = useState<"total" | "today">("total");
  const [knob, setKnob] = useState(40);
  const [flash, setFlash] = useState(0);
  const [awake, setAwake] = useState(false);
  const [line, setLine] = useState(0);
  const audience = load.state === "ready" ? load.audience : null;
  const look = useGlance(audience !== null);
  const { minutes, seconds } = useWallClock();

  useEffect(() => {
    if (!awake) return;
    const timer = window.setTimeout(() => setAwake(false), 2400);
    return () => window.clearTimeout(timer);
  }, [awake]);

  const wall = audience ? plaques(audience.days).map((m, tier) => ({ ...m, tier })).slice(-WALL_PLAQUES) : [];
  const counted = audience ? milestones(audience.days).filter((m) => m.kind === "visitors" || m.kind === "players" || m.kind === "matches") : [];
  const cheer = audience ? counted.filter((m) => isRecent(m, audience.days)).pop() : undefined;
  const freshPlaque = audience && wall.length > 0 && isRecent(wall[wall.length - 1], audience.days) ? wall[wall.length - 1].day : null;
  const prime = audience?.games.find((g) => names[g.game] && g.players > 0);
  const lines = [
    copy.lines[0],
    ...(cheer ? [copy.cheer(copy.milestone[cheer.kind](formatNumber(cheer.value, locale)))] : []),
    ...(prime ? [copy.primeLine(names[prime.game])] : []),
    copy.lines[1],
    copy.lines[2],
  ];
  const text = load.state === "down" ? copy.troubleLine : load.state === "loading" ? copy.loadingLine : lines[line % lines.length];
  const expression: MascotExpression = load.state === "down" ? "static" : load.state === "loading" ? "neutral" : EXPRESSIONS[line % EXPRESSIONS.length];
  const live = load.state === "ready";

  const turn = () => {
    play("static");
    setKnob((k) => k + 120);
    setChannel((c) => (c === "total" ? "today" : "total"));
    setFlash((n) => n + 1);
  };
  const poke = () => {
    play(awake ? "purr" : "meow");
    setAwake(true);
    setFlash((n) => n + 1);
  };
  const talk = () => {
    play("pop");
    setLine((n) => n + 1);
  };

  return (
    <section aria-label={copy.region} aria-busy={load.state === "loading"} className="on-dark relative overflow-hidden rounded-[26px] border-[4px] border-ink bg-wall shadow-[var(--shadow-ink-lg)]">
      <div className="absolute inset-0 opacity-70 [background-image:repeating-linear-gradient(90deg,rgb(0_0_0/0.09)_0_26px,transparent_26px_52px)]" aria-hidden />
      <div className="absolute inset-x-0 top-0 h-7 sm:h-10" aria-hidden>
        <CableTrayArt />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-24 border-t-[4px] border-ink bg-[#a2603a] [background-image:repeating-linear-gradient(90deg,rgb(0_0_0/0.12)_0_3px,transparent_3px_90px)]" aria-hidden />
      <div className="relative px-3 pt-3 sm:px-8 sm:pt-4">
        <div className="mb-1 flex h-14 items-start gap-3 pl-1 sm:hidden" aria-hidden>
          <div className="w-24 pt-1">
            <OnAirSign lit={live} pulse={live} />
          </div>
          <div className="mt-3 w-9">
            <WallClockArt minutes={minutes} seconds={seconds} />
          </div>
          <Plaques items={wall.slice(-1)} fresh={freshPlaque} className="mt-1 w-11 justify-start [&>li]:w-full" />
        </div>
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-[1.3fr_0.74fr] sm:items-end lg:grid-cols-[1.3fr_0.74fr_0.6fr]">
          <div className="flex flex-col justify-between gap-3 self-stretch">
            <div className="relative hidden min-h-0 flex-1 sm:block" aria-hidden>
              <div className="absolute -top-2 left-[2%] w-[33%]">
                <OnAirSign lit={live} pulse={live} />
              </div>
              <div className="absolute left-[41%] top-[26%] w-[19%]">{prime && <PrimePoster game={prime.game} />}</div>
              <div className="absolute left-[67%] top-[2%] w-[14%]">
                <WallClockArt minutes={minutes} seconds={seconds} />
              </div>
            </div>
            <BigTv
              load={load}
              channel={channel}
              flash={flash}
              knob={knob}
              onKnob={turn}
              onRetry={() => {
                play("tvOn");
                onRetry();
              }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-1 sm:gap-3 sm:pt-[17%]">
            <div className="relative">
              <button type="button" onClick={poke} aria-label={copy.cat} className="absolute -top-[30%] left-[18%] z-10 w-[58%] cursor-pointer rounded-xl">
                <CatArt mood={awake ? "awake" : "sleep"} bed={false} />
                {!awake && <Sleeping />}
              </button>
              <Monitor label="PVW 1" load={load} blink={0}>
                <p className="font-display text-[clamp(0.62rem,1.1vw,0.8rem)] uppercase tracking-[0.16em] text-sky">{copy.matches}</p>
                <div className="flex items-end gap-1.5 min-[380px]:gap-3">
                  <p className="text-center">
                    <span className="block font-display text-[1.4rem] leading-none text-cream min-[380px]:text-[1.6rem] sm:text-[clamp(1.6rem,3.2vw,2.4rem)]">
                      <Count value={audience?.totals.starts ?? null} />
                    </span>
                    <span className="whitespace-nowrap text-[0.55rem] font-semibold text-cream-2 min-[380px]:text-[clamp(0.58rem,0.9vw,0.72rem)]">{copy.started}</span>
                  </p>
                  <p className="text-center">
                    <span className="block font-display text-[1.4rem] leading-none text-mint min-[380px]:text-[1.6rem] sm:text-[clamp(1.6rem,3.2vw,2.4rem)]">
                      <Count value={audience?.totals.finishes ?? null} />
                    </span>
                    <span className="whitespace-nowrap text-[0.55rem] font-semibold text-cream-2 min-[380px]:text-[clamp(0.58rem,0.9vw,0.72rem)]">{copy.finished}</span>
                  </p>
                </div>
              </Monitor>
            </div>
            <Monitor label="PVW 2" load={load} blink={1.7}>
              <p className="font-display text-[clamp(0.62rem,1.1vw,0.8rem)] uppercase tracking-[0.16em] text-cream-3">{copy.visitors}</p>
              <p className="font-display text-[1.9rem] leading-[0.95] text-cream min-[380px]:text-[2.2rem] sm:text-[clamp(2.2rem,4.6vw,3.4rem)]">
                <Count value={audience?.totals.visitors ?? null} />
              </p>
              <p className="text-[clamp(0.62rem,1vw,0.78rem)] font-semibold leading-tight text-cream-2">{copy.visitorsNote}</p>
            </Monitor>
          </div>
          <div className="hidden flex-col justify-between gap-4 self-stretch lg:flex">
            <Plaques items={wall} fresh={freshPlaque} className="pt-1" />
            <Host text={text} expression={expression} look={look} onPoke={talk} phone={false} />
          </div>
        </div>
        <Host text={text} expression={expression} look={look} onPoke={talk} phone>
          <Plaques items={wall} fresh={freshPlaque} className="hidden w-44 shrink-0 self-start pt-3 sm:flex" />
        </Host>
        <Desk load={load} />
      </div>
      <div className="h-4" aria-hidden />
    </section>
  );
}

export function AudienceRoom({ names }: { names: GameNames }) {
  const copy = useCopy(AUDIENCE_COPY);
  const { load, retry } = useAudience();
  const audience = load.state === "ready" ? load.audience : null;
  return (
    <div className="mx-auto max-w-6xl">
      <ControlRoom load={load} onRetry={retry} names={names} />
      <section aria-labelledby="audience-daily" className="mt-10">
        <h2 id="audience-daily" className="mb-3 font-display text-2xl uppercase text-cream [text-shadow:3px_3px_0_var(--color-ink)] sm:text-3xl">
          {copy.daily}
        </h2>
        <DailyMonitor days={audience?.days ?? null} state={load.state} />
      </section>
      <div className="mt-10">
        <Lineup games={audience?.games ?? null} names={names} state={load.state} />
      </div>
      <div className={`mt-10 grid gap-8 ${audience ? "md:grid-cols-[1fr_1.1fr]" : "mx-auto max-w-2xl"}`}>
        <Milestones items={audience ? milestones(audience.days) : []} next={audience ? nextMilestone(audience.totals) : null} isFresh={(m) => (audience ? isRecent(m, audience.days) : false)} />
        <HowWeCount cutover={audience?.cutover ?? null} />
      </div>
    </div>
  );
}
