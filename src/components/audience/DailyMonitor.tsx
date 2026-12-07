"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/art/Icons";
import { useCopy, useLocale } from "@/i18n/client";
import { useSound } from "@/lib/audio/hooks";
import { countOf, formatNumber } from "@/i18n/format";
import { useNarrowScreen } from "@/lib/device";
import type { AudienceDay } from "@/lib/metrics/audience";
import { AUDIENCE_COPY } from "./copy";
import { Static } from "./art";
import { dayLabel } from "./hooks";

const STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8];

function niceMax(max: number) {
  const raw = Math.max(4, max) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = (STEPS.find((s) => s * power >= raw) ?? 10) * power;
  return { top: step * 4, step };
}

const control =
  "press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border-[3px] border-ink px-3 font-display text-sm uppercase text-ink shadow-[var(--shadow-ink-sm)] disabled:cursor-not-allowed disabled:opacity-50";

export function DailyMonitor({ days, state }: { days: AudienceDay[] | null; state: "loading" | "ready" | "down" }) {
  const copy = useCopy(AUDIENCE_COPY);
  const locale = useLocale();
  const narrow = useNarrowScreen();
  const { play } = useSound();
  const size = narrow ? 14 : 31;
  const all = days ?? [];
  const [end, setEnd] = useState<number | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [table, setTable] = useState(false);
  const bars = useRef<(HTMLButtonElement | null)[]>([]);
  const readout = useId();
  const stop = Math.min(all.length, end ?? all.length);
  const start = Math.max(0, stop - size);
  const shown = all.slice(start, stop);
  const selected = shown.find((d) => d.day === picked) ?? shown[shown.length - 1];
  const peak = shown.reduce<AudienceDay | null>((best, d) => (d.players > 0 && (!best || d.players > best.players) ? d : best), null);
  const { top, step } = niceMax(Math.max(0, ...shown.map((d) => Math.max(d.visitors, d.starts, d.players))));
  const height = (n: number) => `${Math.max(1.5, (n / top) * 100)}%`;
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step);
  const zeroRun = shown.findIndex((d, i) => d.visitors === 0 && shown[i + 1]?.visitors === 0 && (i === 0 || shown[i - 1].visitors > 0));
  const fmt = (n: number) => formatNumber(n, locale);

  const page = (direction: -1 | 1) => {
    play("click");
    const next = Math.min(all.length, Math.max(Math.min(size, all.length), stop + direction * size));
    setEnd(next);
    setPicked(all[next - 1]?.day ?? null);
  };

  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.max(0, Math.min(shown.length - 1, Math.floor(((event.clientX - box.left) / box.width) * shown.length)));
    const day = shown[index]?.day;
    if (day && day !== selected?.day) setPicked(day);
  };

  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const target = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: shown.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    if (target < 0 && start > 0) {
      const next = Math.max(Math.min(size, all.length), stop - size);
      setEnd(next);
      setPicked(all[start - 1].day);
      return;
    }
    if (target >= shown.length && stop < all.length) {
      setEnd(Math.min(all.length, stop + size));
      setPicked(all[stop].day);
      return;
    }
    const clamped = Math.max(0, Math.min(shown.length - 1, target));
    setPicked(shown[clamped].day);
    bars.current[clamped]?.focus();
  };

  return (
    <div className="on-dark rounded-[30px] border-[4px] border-ink bg-plum-700 p-2.5 shadow-[var(--shadow-ink-lg)] sm:p-4">
      <div className="relative overflow-hidden rounded-[22px] border-[3px] border-ink bg-plum-950 px-3 pb-3 pt-3 sm:px-5 sm:pt-4">
        {state !== "ready" || !selected ? (
          <div className="relative grid h-[15rem] place-items-center sm:h-[18rem]">
            <Static className="opacity-40" />
            <p className="relative rounded-md border-[3px] border-ink bg-ink px-3 py-1.5 font-display uppercase tracking-wider text-cream">{state === "loading" ? copy.tuning : copy.noSignal}</p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
              <p id={readout} aria-live="polite" className="font-display text-[13px] uppercase tracking-wider text-cream sm:text-base">
                <span className="text-cream-3">{dayLabel(selected.day, locale, true)}</span> <span className="text-sun">{countOf(selected.players, copy.dayPlayers, locale)}</span> ·{" "}
                <span className="text-sky">{countOf(selected.starts, copy.dayMatches, locale)}</span> · <span className="text-cream-3">{countOf(selected.visitors, copy.dayVisitors, locale)}</span>
              </p>
              <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[11px] uppercase tracking-wider text-cream-2 ${table ? "invisible" : ""}`} aria-hidden>
                <span className="flex items-center gap-1.5">
                  <span className="size-3 rounded-[3px] border-2 border-ink bg-sun" />
                  {copy.legendPlayers}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-3 rounded-[3px] border-2 border-ink bg-sky" />
                  {copy.legendMatches}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-3 rounded-[3px] border-2 border-dashed border-cream/50 bg-cream/[0.06]" />
                  {copy.legendVisitors}
                </span>
              </p>
            </div>
            {table ? (
              <div className="mt-3 max-h-[19rem] overflow-auto rounded-lg border-2 border-cream/15">
                <table className="w-full min-w-[22rem] text-left text-sm text-cream">
                  <thead className="sticky top-0 bg-plum-900 font-display text-[11px] uppercase tracking-wider text-cream-2">
                    <tr>
                      <th scope="col" className="px-3 py-2">{copy.table.day}</th>
                      <th scope="col" className="px-3 py-2 text-right">{copy.table.players}</th>
                      <th scope="col" className="px-3 py-2 text-right">{copy.table.matches}</th>
                      <th scope="col" className="px-3 py-2 text-right">{copy.table.finished}</th>
                      <th scope="col" className="px-3 py-2 text-right">{copy.table.visitors}</th>
                    </tr>
                  </thead>
                  <tbody className="font-semibold tabular-nums">
                    {[...shown].reverse().map((d) => (
                      <tr key={d.day} className="border-t border-cream/10">
                        <th scope="row" className="px-3 py-1.5 font-semibold text-cream-2">{dayLabel(d.day, locale, true)}</th>
                        <td className="px-3 py-1.5 text-right">{fmt(d.players)}</td>
                        <td className="px-3 py-1.5 text-right">{fmt(d.starts)}</td>
                        <td className="px-3 py-1.5 text-right">{fmt(d.finishes)}</td>
                        <td className="px-3 py-1.5 text-right text-cream-2">{fmt(d.visitors)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <>
                <div className="relative mt-3 grid grid-cols-[2rem_1fr] gap-1.5 sm:grid-cols-[2.5rem_1fr]">
                  <div className="relative h-[11rem] sm:h-[14rem]" aria-hidden>
                    {ticks.map((t) => (
                      <span key={t} className="absolute right-0 translate-y-1/2 font-display text-[10px] text-cream-3 tabular-nums" style={{ bottom: `${(t / top) * 100}%` }}>
                        {fmt(t)}
                      </span>
                    ))}
                  </div>
                  <div className="relative h-[11rem] sm:h-[14rem]">
                    {ticks.slice(1).map((t) => (
                      <div key={t} className="absolute inset-x-0 h-px bg-cream/10" style={{ bottom: `${(t / top) * 100}%` }} aria-hidden />
                    ))}
                    <div className="absolute inset-x-0 bottom-0 h-[2px] bg-cream/30" aria-hidden />
                    <div
                      role="radiogroup"
                      aria-label={copy.chartLabel(dayLabel(shown[0].day, locale), dayLabel(shown[shown.length - 1].day, locale))}
                      onPointerDown={scrub}
                      onPointerMove={(event) => {
                        if (event.buttons > 0) scrub(event);
                      }}
                      className="absolute inset-0 flex touch-pan-y select-none items-end gap-[2px] sm:gap-[5px]"
                    >
                      {shown.map((d, i) => {
                        const active = d.day === selected.day;
                        return (
                          <button
                            key={d.day}
                            ref={(node) => {
                              bars.current[i] = node;
                            }}
                            type="button"
                            tabIndex={active ? 0 : -1}
                            role="radio"
                            aria-checked={active}
                            aria-label={`${dayLabel(d.day, locale, true)}: ${countOf(d.players, copy.dayPlayers, locale)}, ${countOf(d.starts, copy.dayMatches, locale)}, ${countOf(d.visitors, copy.dayVisitors, locale)}`}
                            onClick={() => {
                              play("click");
                              setPicked(d.day);
                            }}
                            onKeyDown={(event) => move(event, i)}
                            className={`relative flex h-full min-w-0 flex-1 cursor-pointer items-end justify-center rounded-t-md transition-colors hover:bg-cream/5 ${active ? "bg-cream/10 outline outline-2 -outline-offset-2 outline-cream/50" : ""}`}
                          >
                            {d.visitors === 0 && d.starts === 0 ? (
                              <span className="mb-[1px] h-[3px] w-[60%] rounded-full bg-cream/30" aria-hidden />
                            ) : (
                              <span className="relative flex h-full w-[96%] items-end justify-center sm:w-[88%]" aria-hidden>
                                {d.visitors > 0 && <span className="absolute inset-x-0 bottom-0 rounded-t-[4px] border-[1.5px] border-b-0 border-dashed border-cream/35 bg-cream/[0.05] sm:rounded-t-[5px] sm:border-2 sm:border-b-0" style={{ height: height(d.visitors) }} />}
                                <span className="relative flex h-full w-[92%] items-end justify-center gap-px sm:w-[84%] sm:gap-[2px]">
                                  {[
                                    { value: d.players, tone: "bg-sun" },
                                    { value: d.starts, tone: "bg-sky" },
                                  ].map(({ value, tone }) => (
                                    <span key={tone} className={`w-1/2 ${value > 0 ? `rounded-t-[3px] border-[1.5px] border-b-0 border-ink sm:rounded-t-[4px] sm:border-2 sm:border-b-0 ${tone}` : ""}`} style={{ height: value > 0 ? height(value) : 0 }} />
                                  ))}
                                </span>
                              </span>
                            )}
                            {(active || peak?.day === d.day) && (
                              <span
                                className={`pointer-events-none absolute -translate-y-[calc(100%+4px)] whitespace-nowrap rounded border-2 border-ink px-1 font-display text-[10px] uppercase leading-tight text-ink ${active ? "z-10 bg-cream" : "bg-sun"} ${i < 2 ? "left-0" : i > shown.length - 3 ? "right-0" : "left-1/2 -translate-x-1/2"}`}
                                style={{ top: `${100 - (Math.max(d.visitors, d.starts, d.players) / top) * 100}%` }}
                                aria-hidden
                              >
                                {active ? (peak?.day === d.day ? `${copy.peak} · ${fmt(d.players)}` : fmt(d.players)) : copy.peak}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {zeroRun >= 0 && (
                      <p className="pointer-events-none absolute bottom-4 font-hand text-lg leading-none text-cream-2" style={{ left: `${(zeroRun / shown.length) * 100 + 0.5}%` }} aria-hidden>
                        {copy.deadAir}
                      </p>
                    )}
                  </div>
                </div>
                <div className="ml-[2.375rem] mt-1.5 flex sm:ml-[2.875rem]" aria-hidden>
                  {shown.map((d, i) => (
                    <span key={d.day} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center font-display text-[10px] text-cream-3">
                      {(shown.length - 1 - i) % 7 === 0 ? dayLabel(d.day, locale) : ""}
                    </span>
                  ))}
                </div>
                <p className="mt-2 hidden text-center text-xs font-semibold text-cream-3 pointer-coarse:block" aria-hidden>
                  {copy.chartHint}
                </p>
                {peak && <p className="sr-only">{copy.peakSummary(dayLabel(peak.day, locale), fmt(peak.players))}</p>}
              </>
            )}
          </>
        )}
        <div className="pointer-events-none absolute inset-0 scanlines opacity-50" aria-hidden />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
        <span className="font-display text-sm uppercase tracking-[0.2em] text-plum-300" aria-hidden>
          404·Vision
        </span>
        {state === "ready" && selected && (
          <span className="ml-auto flex flex-wrap justify-end gap-2">
            {!table && all.length > size && (
              <>
                <button type="button" className={`${control} bg-cream`} onClick={() => page(-1)} disabled={start === 0} aria-label={copy.earlier}>
                  <ChevronLeftIcon className="size-5" />
                </button>
                <button type="button" className={`${control} bg-cream`} onClick={() => page(1)} disabled={stop >= all.length} aria-label={copy.later}>
                  <ChevronRightIcon className="size-5" />
                </button>
              </>
            )}
            <button type="button" className={`${control} bg-sun`} onClick={() => {
                play("click");
                setTable((t) => !t);
              }} aria-pressed={table}>
              {table ? copy.showChart : copy.showTable}
            </button>
          </span>
        )}
      </div>
    </div>
  );
}
