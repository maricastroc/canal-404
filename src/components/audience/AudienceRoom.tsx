"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Mascot404, type MascotExpression } from "@/components/mascot/Mascot404";
import { CatArt } from "@/components/room/objects/Decor";
import { TvKnob, TvSet } from "@/components/room/objects/TvSet";
import { SpeechBubble } from "@/components/ui/SpeechBubble";
import { useCopy, useLocale } from "@/i18n/client";
import { useSound } from "@/lib/audio/hooks";
import { formatNumber } from "@/i18n/format";
import { milestones, readAudience, type Audience } from "@/lib/metrics/audience";
import { ColorBars, MONITOR_SCREEN, Static, StudioMonitorArt, VuMeterArt } from "./art";
import { AUDIENCE_COPY } from "./copy";
import { DailyMonitor } from "./DailyMonitor";
import { clockLabel, useCountUp } from "./hooks";
import { Lineup, type GameNames } from "./Lineup";
import { HowWeCount, Milestones } from "./Notes";

type Load = { state: "loading" } | { state: "ready"; audience: Audience } | { state: "down" };

const TIMEOUT_MS = 10_000;
const EXPRESSIONS: MascotExpression[] = ["happy", "wink", "happy"];

function useAudience() {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
    fetch("/api/metrics", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((data: unknown) => {
        if (cancelled) return;
        const audience = readAudience(data);
        setLoad(audience ? { state: "ready", audience } : { state: "down" });
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [attempt]);
  const retry = () => {
    setLoad({ state: "loading" });
    setAttempt((n) => n + 1);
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
  const today = audience ? audience.days[audience.days.length - 1]?.visitors ?? 0 : null;
  return (
    <div className="relative mx-auto aspect-[480/400] w-full">
      <TvSet glow={load.state === "ready"} />
      <button
        type="button"
        onClick={onKnob}
        disabled={load.state !== "ready"}
        aria-label={copy.knob[channel === "total" ? "visitors" : "today"]}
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
            <p className="font-display text-[clamp(0.72rem,1.7vw,1rem)] uppercase tracking-[0.18em]">{channel === "total" ? copy.visitors : copy.today}</p>
            <p className="font-display text-[clamp(3.4rem,10.5vw,7rem)] leading-[0.9] [text-shadow:3px_4px_0_rgb(29_24_48/0.18)]">
              <Count value={channel === "total" ? audience.totals.visitors : today} />
            </p>
            <p className="mt-1 text-[clamp(0.75rem,1.6vw,0.95rem)] font-semibold leading-tight">{channel === "total" ? copy.visitorsNote : copy.todayNote}</p>
            <span className="mt-2 rounded-md border-2 border-ink bg-paper px-2 py-0.5 font-display text-[10px] uppercase tracking-wider">{copy.estimate}</span>
          </div>
        )}
        {audience && <SwitchOn key={`on-${flash}`} />}
      </Screen>
    </div>
  );
}

function Monitor({ label, load, children }: { label: string; load: Load; children: ReactNode }) {
  return (
    <div className="relative aspect-[300/250] w-full">
      <StudioMonitorArt label={label} live={load.state !== "down"} />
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

function Desk({ load }: { load: Load }) {
  const copy = useCopy(AUDIENCE_COPY);
  const locale = useLocale();
  const audience = load.state === "ready" ? load.audience : null;
  const conversion = audience?.totals.conversion ?? null;
  const percent = useCountUp(conversion === null ? null : Math.round(conversion * 100));
  const clock = audience ? clockLabel(audience.updatedAt, locale) : null;
  return (
    <div className="relative z-10 -mt-2 rounded-t-[20px] border-[4px] border-ink bg-wood px-3 pb-4 pt-3 shadow-[inset_0_6px_0_#c98352,inset_0_-10px_0_#7c4527] sm:px-6">
      <div className="grid items-center gap-3 md:grid-cols-[1.3fr_1fr] md:gap-6">
        <div className="flex items-center gap-3">
          <div className="w-[48%] max-w-[15rem] shrink-0">
            <VuMeterArt value={conversion ?? 0} label={copy.conversion.toUpperCase()} />
          </div>
          <div className="min-w-0 text-cream">
            <p className="font-display text-[clamp(2rem,5vw,3.2rem)] leading-none [text-shadow:3px_3px_0_var(--color-ink)]">
              {percent === null ? "—" : <span aria-hidden>{`${percent}%`}</span>}
              {conversion !== null && <span className="sr-only">{`${Math.round(conversion * 100)}%`}</span>}
            </p>
            <p className="mt-1 text-sm font-semibold leading-snug sm:text-base">{copy.conversionNote}</p>
            {audience && <p className="mt-0.5 text-xs font-semibold text-cream-2">{copy.conversionOf(formatNumber(audience.totals.players, locale), formatNumber(audience.totals.visitors, locale))}</p>}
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
        {["bg-tomato", "bg-sun", "bg-lime", "bg-sky", "bg-bubblegum", "bg-plum-300", "bg-mint", "bg-tangerine", "bg-cream"].map((tone, i) => (
          <span key={tone} className={`size-5 rounded-md border-[3px] border-ink ${tone} ${i === 0 ? "animate-[glow-pulse_1.8s_ease-in-out_infinite] shadow-[0_0_10px_#ef4f43]" : "opacity-80"}`} />
        ))}
        <span className="ml-auto h-3 w-40 rounded-full border-[3px] border-ink bg-[#55301e]" />
      </div>
    </div>
  );
}

function Host({ load, line, onPoke, phone }: { load: Load; line: number; onPoke: () => void; phone: boolean }) {
  const copy = useCopy(AUDIENCE_COPY);
  const text = load.state === "down" ? copy.troubleLine : load.state === "loading" ? copy.loadingLine : copy.lines[line % copy.lines.length];
  const expression: MascotExpression = load.state === "down" ? "static" : load.state === "loading" ? "neutral" : EXPRESSIONS[line % EXPRESSIONS.length];
  if (phone) {
    return (
      <div className="relative mt-2 flex items-end gap-2 sm:hidden">
        <button type="button" onClick={onPoke} aria-label={copy.mascot} className="w-24 shrink-0 cursor-pointer rounded-xl">
          <Mascot404 pose="peek" expression={expression} className="w-full" />
        </button>
        <SpeechBubble tail="left" className="mb-6 font-hand text-base leading-snug">
          <span aria-live="polite">{text}</span>
        </SpeechBubble>
      </div>
    );
  }
  return (
    <div className="relative hidden flex-col items-center sm:flex">
      <SpeechBubble tail="bottom" className="mb-6 font-hand text-lg leading-snug">
        <span aria-live="polite">{text}</span>
      </SpeechBubble>
      <button type="button" onClick={onPoke} aria-label={copy.mascot} className="w-[88%] cursor-pointer rounded-xl">
        <Mascot404 pose="full" expression={expression} className="w-full" />
      </button>
    </div>
  );
}

function ControlRoom({ load, onRetry }: { load: Load; onRetry: () => void }) {
  const copy = useCopy(AUDIENCE_COPY);
  const { play } = useSound();
  const [channel, setChannel] = useState<"total" | "today">("total");
  const [knob, setKnob] = useState(40);
  const [flash, setFlash] = useState(0);
  const [awake, setAwake] = useState(false);
  const [line, setLine] = useState(0);
  const audience = load.state === "ready" ? load.audience : null;

  useEffect(() => {
    if (!awake) return;
    const timer = window.setTimeout(() => setAwake(false), 2400);
    return () => window.clearTimeout(timer);
  }, [awake]);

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
      <div className="absolute inset-x-0 bottom-0 h-24 border-t-[4px] border-ink bg-[#a2603a] [background-image:repeating-linear-gradient(90deg,rgb(0_0_0/0.12)_0_3px,transparent_3px_90px)]" aria-hidden />
      <div className="relative px-3 pt-12 sm:px-8 sm:pt-14">
        <div className="grid items-end gap-x-6 gap-y-3 sm:grid-cols-[1.35fr_1fr_0.62fr]">
          <BigTv load={load} channel={channel} flash={flash} knob={knob} onKnob={turn} onRetry={() => {
              play("tvOn");
              onRetry();
            }} />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-1 sm:gap-3">
            <div className="relative">
              <button type="button" onClick={poke} aria-label={copy.cat} className="absolute -top-[30%] left-[18%] z-10 w-[58%] cursor-pointer rounded-xl">
                <CatArt mood={awake ? "awake" : "sleep"} bed={false} />
              </button>
              <Monitor label="PVW 1" load={load}>
                <p className="font-display text-[clamp(0.62rem,1.1vw,0.8rem)] uppercase tracking-[0.16em] text-sky">{copy.players}</p>
                <p className="font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.95] text-cream">
                  <Count value={audience?.totals.players ?? null} />
                </p>
                <p className="text-[clamp(0.62rem,1vw,0.78rem)] font-semibold leading-tight text-cream-2">{copy.playersNote}</p>
              </Monitor>
            </div>
            <Monitor label="PVW 2" load={load}>
              <p className="font-display text-[clamp(0.62rem,1.1vw,0.8rem)] uppercase tracking-[0.16em] text-sun">{copy.matches}</p>
              <div className="flex items-end gap-3">
                <p className="text-center">
                  <span className="block font-display text-[clamp(1.6rem,3.4vw,2.5rem)] leading-none text-cream">
                    <Count value={audience?.totals.starts ?? null} />
                  </span>
                  <span className="text-[clamp(0.58rem,0.9vw,0.72rem)] font-semibold text-cream-2">{copy.started}</span>
                </p>
                <p className="text-center">
                  <span className="block font-display text-[clamp(1.6rem,3.4vw,2.5rem)] leading-none text-mint">
                    <Count value={audience?.totals.finishes ?? null} />
                  </span>
                  <span className="text-[clamp(0.58rem,0.9vw,0.72rem)] font-semibold text-cream-2">{copy.finished}</span>
                </p>
              </div>
            </Monitor>
          </div>
          <Host load={load} line={line} onPoke={talk} phone={false} />
        </div>
        <Host load={load} line={line} onPoke={talk} phone />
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
      <ControlRoom load={load} onRetry={retry} />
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
        <Milestones items={audience ? milestones(audience.days) : []} />
        <HowWeCount cutover={audience?.cutover ?? null} />
      </div>
    </div>
  );
}
