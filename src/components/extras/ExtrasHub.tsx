"use client";

import { useState } from "react";
import { BaubleBadge, KeyholeBadge, LockedBadge, StarBadge } from "@/components/art/Badges";
import { ChristmasCardLink } from "@/components/keepsake/ChristmasCardLink";
import { ImagesIcon, KeyIcon, LockIcon, PauseIcon, PlayIcon, RadioIcon, TrophyIcon } from "@/components/art/Icons";
import { PlayerCard } from "@/components/competition/PlayerCard";
import { MissionAchievements } from "@/components/missions/MissionAchievements";
import { InkButton } from "@/components/ui/Primitives";
import { useLocale } from "@/i18n/client";
import { localized } from "@/i18n/copy";
import { getAudio } from "@/lib/audio/engine";
import { useMusicState, useSound } from "@/lib/audio/hooks";
import { TRACKS, trackText } from "@/lib/audio/tracks";
import { isTrackUnlocked } from "@/lib/audio/unlocks";
import { syncCloudCopy } from "@/lib/competition/cloud-copy";
import { ACHIEVEMENTS, SECRETS, achievementText, secretText } from "@/lib/progress/definitions";
import { useHydrated, useProgress } from "@/lib/progress/hooks";
import { resetProgress, setSetting, unlockAchievement } from "@/lib/progress/store";
import { PosterCard } from "./PosterCard";
import { POSTERS } from "./posters";

const SECTIONS = [
  { id: "posters", Icon: ImagesIcon, tone: "bg-tangerine" },
  { id: "tracks", Icon: RadioIcon, tone: "bg-sky" },
  { id: "achievements", Icon: TrophyIcon, tone: "bg-sun" },
  { id: "secrets", Icon: KeyIcon, tone: "bg-plum-300" },
] as const;

const COPY = localized({
  "pt-BR": {
    sections: { posters: "Pôsteres para baixar", tracks: "Trilhas sonoras", achievements: "Conquistas", secrets: "Segredos" },
    sectionsNav: "Seções dos extras",
    secretsFound: "Segredos encontrados",
    achievements: "Conquistas",
    membership: "Carteirinha do placar",
    postersUnlocked: (count: number, total: number) => `${count}/${total} liberados`,
    posters: "Pôsteres para baixar",
    tracksUnlocked: (count: number, total: number) => `${count}/${total} liberadas`,
    tracks: "Trilhas sonoras",
    trackNumber: (number: string) => `Faixa ${number}`,
    trackHidden: ", ainda escondida",
    stopTrack: (title: string) => `Parar ${title}`,
    playTrack: (title: string) => `Tocar ${title}`,
    stop: "Parar",
    play: "Tocar",
    trackLocked: "Bloqueada",
    tracksNote: "O sintetizador do Canal 404 toca cada música na hora, nota por nota. As faixas liberadas também tocam no rádio da sala.",
    achievementDone: "Conquistada.",
    achievementPending: "Ainda não conquistada.",
    roomSecrets: "Segredos da sala",
    hiddenSecret: "Segredo escondido",
    secretFound: "Encontrado.",
    secretPending: "Ainda não encontrado.",
    manage: "Gerenciar progresso",
    resetWarning: "Isso apaga os segredos, as conquistas, os recordes e as aventuras salvas neste navegador, e também a cópia guardada no placar, se você tiver carteirinha. Tem certeza?",
    resetConfirm: "Sim, apagar tudo",
    cancel: "Cancelar",
    reset: "Apagar meu progresso",
  },
  en: {
    sections: { posters: "Posters to download", tracks: "Soundtracks", achievements: "Achievements", secrets: "Secrets" },
    sectionsNav: "Extras sections",
    secretsFound: "Secrets found",
    achievements: "Achievements",
    membership: "Scoreboard membership card",
    postersUnlocked: (count: number, total: number) => `${count}/${total} unlocked`,
    posters: "Posters to download",
    tracksUnlocked: (count: number, total: number) => `${count}/${total} unlocked`,
    tracks: "Soundtracks",
    trackNumber: (number: string) => `Track ${number}`,
    trackHidden: ", still hidden",
    stopTrack: (title: string) => `Stop ${title}`,
    playTrack: (title: string) => `Play ${title}`,
    stop: "Stop",
    play: "Play",
    trackLocked: "Locked",
    tracksNote: "The Canal 404 synthesizer plays every song on the spot, note by note. Unlocked tracks also play on the radio in the room.",
    achievementDone: "Unlocked.",
    achievementPending: "Not unlocked yet.",
    roomSecrets: "Room secrets",
    hiddenSecret: "Hidden secret",
    secretFound: "Found.",
    secretPending: "Not found yet.",
    manage: "Manage progress",
    resetWarning: "This erases the secrets, achievements, records and saved adventures in this browser, and the copy kept on the board too, if you have a membership card. Are you sure?",
    resetConfirm: "Yes, erase everything",
    cancel: "Cancel",
    reset: "Erase my progress",
  },
});

function SectionTitle({ id, children, count }: { id: string; children: React.ReactNode; count?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
      <h2 id={id} className="scroll-mt-24 text-balance font-display text-[clamp(1.9rem,6vw,2.25rem)] uppercase leading-none tracking-wide text-cream [text-shadow:3px_4px_0_var(--color-ink)]">
        {children}
      </h2>
      {count && (
        <p className="tag-label rounded-lg border-[3px] border-ink bg-sun px-3 py-1 text-sm text-ink shadow-[var(--shadow-ink-sm)]">
          {count}
        </p>
      )}
    </div>
  );
}

export function ExtrasHub() {
  const progress = useProgress();
  const hydrated = useHydrated();
  const music = useMusicState();
  const { play, hover } = useSound();
  const locale = useLocale();
  const copy = COPY[locale];
  const [confirming, setConfirming] = useState(false);
  const p = progress;
  const secretsFound = hydrated ? Object.keys(p.secrets).length : 0;
  const achievementsDone = hydrated ? Object.keys(p.achievements).length : 0;

  const toggleTrack = (id: string) => {
    const engine = getAudio();
    if (music.playing && music.trackId === id) {
      engine.stopMusic();
      play("toggleOff");
      return;
    }
    play("toggleOn");
    engine.startMusic(id);
    setSetting("track", id);
    unlockAchievement("radio-on");
  };

  return (
    <div className="mx-auto max-w-6xl">
      <nav aria-label={copy.sectionsNav} className="paper border-[3px] border-ink p-4 shadow-[var(--shadow-ink-lg)] wobbly sm:p-6">
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && hover()}
                onClick={() => play("page")}
                className={`press flex h-full flex-col items-center gap-2 rounded-2xl border-[3px] border-ink bg-cream-2 p-3 text-center shadow-[var(--shadow-ink)] ${i % 2 ? "rotate-1" : "-rotate-1"}`}
              >
                <span className={`grid size-16 place-items-center rounded-2xl border-[3px] border-ink shadow-[var(--shadow-ink-sm)] ${s.tone}`}>
                  <s.Icon className="size-9 text-ink" />
                </span>
                <span className="font-display text-sm uppercase leading-tight tracking-wide text-balance text-ink">{copy.sections[s.id]}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            { label: copy.secretsFound, value: secretsFound, total: SECRETS.length, color: "bg-mint" },
            { label: copy.achievements, value: achievementsDone, total: ACHIEVEMENTS.length, color: "bg-sun" },
          ].map((m) => (
            <div key={m.label}>
              <div className="flex justify-between font-display text-sm uppercase tracking-wide text-ink">
                <span>{m.label}</span>
                <span className="tabular-nums">
                  {m.value}/{m.total}
                </span>
              </div>
              <div
                className="mt-1 h-5 overflow-hidden rounded-full border-[3px] border-ink bg-cream"
                role="progressbar"
                aria-label={m.label}
                aria-valuemin={0}
                aria-valuemax={m.total}
                aria-valuenow={m.value}
              >
                <div className={`h-full border-r-[3px] border-ink ${m.color}`} style={{ width: `${(m.value / m.total) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </nav>

      <section aria-labelledby="membership" className="mt-14">
        <SectionTitle id="membership">{copy.membership}</SectionTitle>
        <PlayerCard />
      </section>

      <section aria-labelledby="posters" className="mt-14">
        <SectionTitle id="posters" count={copy.postersUnlocked(POSTERS.filter((po) => hydrated && po.unlock.check(p)).length, POSTERS.length)}>
          {copy.posters}
        </SectionTitle>
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {POSTERS.map((poster, i) => (
            <li key={poster.id}>
              <PosterCard def={poster} unlocked={hydrated && poster.unlock.check(p)} index={i} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tracks" className="mt-14">
        <SectionTitle id="tracks" count={copy.tracksUnlocked(TRACKS.filter((t) => hydrated && isTrackUnlocked(t, p)).length, TRACKS.length)}>
          {copy.tracks}
        </SectionTitle>
        <ul className="paper divide-y-[3px] divide-dashed divide-ink/20 border-[3px] border-ink px-4 shadow-[var(--shadow-ink-lg)] wobbly-alt">
          {TRACKS.map((track, i) => {
            const unlocked = hydrated && isTrackUnlocked(track, p);
            const playing = music.playing && music.trackId === track.id;
            const number = String(i + 1).padStart(2, "0");
            const text = trackText(track.id, locale);
            return (
              <li key={track.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                <span
                  className={`grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-ink font-display text-lg ${unlocked ? "bg-plum-800 text-sun" : "border-dashed bg-plum-700 text-plum-300"}`}
                >
                  {unlocked ? number : <LockIcon className="size-6" />}
                </span>
                <div className="min-w-0 flex-1 basis-48">
                  {unlocked ? (
                    <>
                      <p className="font-display text-xl uppercase leading-tight text-ink">{text.title}</p>
                      <p className="copy-sm text-ink-soft">
                        <span className="tag-label text-plum-600">{track.station}</span> · {text.mood}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-display text-xl uppercase leading-tight text-ink">
                        {copy.trackNumber(number)} <span className="text-plum-600">· ???</span>
                        <span className="sr-only">{copy.trackHidden}</span>
                      </p>
                      <p className="copy-sm text-ink-soft">{track.unlock.type === "default" ? "" : text.unlock}</p>
                    </>
                  )}
                </div>
                {playing && (
                  <span aria-hidden className="flex h-8 items-end gap-1">
                    {[0.1, 0.4, 0.2, 0.6].map((d) => (
                      <span key={d} className="h-full w-1.5 origin-bottom rounded-sm bg-ink" style={{ animation: `eq 0.7s ease-in-out ${-d}s infinite` }} />
                    ))}
                  </span>
                )}
                <div className="ml-16 sm:ml-0">
                  {unlocked ? (
                    <InkButton
                      size="sm"
                      tone={playing ? "tomato" : "sun"}
                      aria-pressed={playing}
                      aria-label={playing ? copy.stopTrack(text.title) : copy.playTrack(text.title)}
                      onClick={() => toggleTrack(track.id)}
                    >
                      {playing ? <PauseIcon className="size-5 text-ink" /> : <PlayIcon className="size-5 text-ink" />}
                      {playing ? copy.stop : copy.play}
                    </InkButton>
                  ) : (
                    <span className="tag-label inline-block rounded-lg border-2 border-dashed border-ink/40 px-2.5 py-1.5 text-ink-soft">{copy.trackLocked}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="copy mt-3 text-cream-2">{copy.tracksNote}</p>
      </section>

      <section aria-labelledby="achievements" className="mt-14">
        <SectionTitle id="achievements" count={`${achievementsDone}/${ACHIEVEMENTS.length}`}>
          {copy.achievements}
        </SectionTitle>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((a) => {
            const done = hydrated && Boolean(p.achievements[a.id]);
            const text = achievementText(a.id, locale);
            return (
              <li
                key={a.id}
                className={`flex items-center gap-4 rounded-2xl border-[3px] border-ink p-4 shadow-[var(--shadow-ink)] ${done ? "paper" : "bg-plum-800 text-cream"}`}
              >
                <div className="w-14 shrink-0">{done ? a.badge === "bauble" ? <BaubleBadge className="w-full" /> : <StarBadge color={a.color} className="w-full" /> : <LockedBadge className="w-full" />}</div>
                <div className="min-w-0 flex-1">
                  <p className={`card-title ${done ? "text-ink" : "text-plum-300"}`}>{text.title}</p>
                  <p className={`copy-sm mt-1 ${done ? "text-ink-soft" : "text-cream-2"}`}>{done ? text.description : text.hint}</p>
                  <span className="sr-only">{done ? copy.achievementDone : copy.achievementPending}</span>
                  {done && a.id === "downhill-christmas" ? <ChristmasCardLink /> : null}
                </div>
              </li>
            );
          })}
        </ul>
        <MissionAchievements />
      </section>

      <section aria-labelledby="secrets" className="mt-14">
        <SectionTitle id="secrets" count={`${secretsFound}/${SECRETS.length}`}>
          {copy.roomSecrets}
        </SectionTitle>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {SECRETS.map((s, i) => {
            const found = hydrated && Boolean(p.secrets[s.id]);
            const text = secretText(s.id, locale);
            return (
              <li
                key={s.id}
                className={`flex items-center gap-4 border-[3px] border-ink p-4 shadow-[var(--shadow-ink)] wobbly-sm ${found ? "paper" : "bg-plum-950 text-cream"} ${i % 2 ? "rotate-[0.5deg]" : "-rotate-[0.5deg]"}`}
              >
                <div className="w-14 shrink-0">{found ? <KeyholeBadge className="w-full" /> : <LockedBadge className="w-full" />}</div>
                <div className="min-w-0">
                  <p className={`card-title ${found ? "text-ink" : "text-plum-300"}`}>
                    {found ? (
                      text.title
                    ) : (
                      <>
                        <span aria-hidden>? ? ? ? ?</span>
                        <span className="sr-only">{copy.hiddenSecret}</span>
                      </>
                    )}
                  </p>
                  <p className={`copy-sm mt-1 ${found ? "text-ink-soft" : "text-cream-2"}`}>{found ? text.description : text.hint}</p>
                  <span className="sr-only">{found ? copy.secretFound : copy.secretPending}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label={copy.manage} className="mt-14 flex flex-wrap items-center justify-center gap-3 text-center">
        {confirming ? (
          <>
            <p className="copy w-full text-cream-2">{copy.resetWarning}</p>
            <InkButton
              tone="tomato"
              size="sm"
              onClick={() => {
                resetProgress();
                void syncCloudCopy({ force: true });
                setConfirming(false);
                play("static");
              }}
            >
              {copy.resetConfirm}
            </InkButton>
            <InkButton tone="cream" size="sm" onClick={() => setConfirming(false)}>
              {copy.cancel}
            </InkButton>
          </>
        ) : (
          <InkButton tone="cream" size="sm" onClick={() => setConfirming(true)}>
            {copy.reset}
          </InkButton>
        )}
      </section>
    </div>
  );
}
