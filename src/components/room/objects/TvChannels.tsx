import dynamic from "next/dynamic";
import { COVERS } from "@/components/art/Covers";
import { GAME_LOGOS } from "@/components/art/GameLogos";
import { Mascot404 } from "@/components/mascot/Mascot404";
import { getGame, PLAYABLE, playableIn, type GameMeta } from "@/games/registry";
import { useCopy, useLocale } from "@/i18n/client";
import { localized, type Localized } from "@/i18n/copy";
import type { Locale } from "@/i18n/locales";
import { P } from "@/lib/palette";
import { seasonalLevel } from "@/lib/seasons";
import { MissionScreen } from "../MissionOnAir";
import { useTapeProgram } from "../tapes/programs";
import { TAPES, isTape, type TapeId } from "./tapes";

export type ChannelId = string;

export type Channel = {
  id: ChannelId;
  number: string;
  name: string;
  game?: GameMeta;
  cta?: { href: string; label: string; context: string; play?: boolean; pill?: boolean };
  hint?: string;
};

const COPY = localized({
  "pt-BR": {
    playNow: "Jogar agora",
    bars: "Fora do ar: barras coloridas",
    cartoon: "Desenho: 404 e o Controle Perdido",
    cartoonCta: "Personagens",
    cartoonContext: "conhecer a turma do CANAL 404",
    cartoonHint: "Meu desenho! Clica pra conhecer a turma.",
    lost: "Transmissão perdida",
    mission: "Missão 404 do Dia",
    streetHint: "Comercial da Rua Sem Saída. Clica em JOGAR AGORA pra jogar!",
    streetLogo: [
      { text: "RUA", size: 54 },
      { text: "SEM SAÍDA", size: 32 },
    ],
    noSignal: "SEM SINAL",
    cartoonEpisode: "EP. 12 — O CONTROLE PERDIDO",
    lostTitle: "TRANSMISSÃO PERDIDA",
    lostStamp: "31/12/2007 — 23:59",
    lostMessage: "Se você está vendo isso, o canal nunca saiu do ar.",
  },
  en: {
    playNow: "Play now",
    bars: "Off the air: color bars",
    cartoon: "Cartoon: 404 and the Lost Remote",
    cartoonCta: "Characters",
    cartoonContext: "meet the CANAL 404 crew",
    cartoonHint: "My cartoon! Click to meet the crew.",
    lost: "Lost broadcast",
    mission: "Mission 404 of the Day",
    streetHint: "A Dead End Street commercial. Click PLAY NOW to play!",
    streetLogo: [
      { text: "DEAD END", size: 44 },
      { text: "STREET", size: 32 },
    ],
    noSignal: "NO SIGNAL",
    cartoonEpisode: "EP. 12 — THE LOST REMOTE",
    lostTitle: "LOST BROADCAST",
    lostStamp: "12/31/2007 — 11:59 PM",
    lostMessage: "If you're seeing this, the channel never went off the air.",
  },
});

function buildChannels(locale: Locale): Record<ChannelId, Channel> {
  const copy = COPY[locale];
  const games: Channel[] = playableIn(locale).map((game, i) => ({
    id: game.slug,
    number: String(i + 1).padStart(2, "0"),
    name: game.title,
    game,
    cta: { href: `/play/${game.slug}`, label: copy.playNow, context: game.title, play: true },
  }));
  const special: Channel[] = [
    { id: "bars", number: String(games.length + 1).padStart(2, "0"), name: copy.bars },
    {
      id: "cartoon",
      number: String(games.length + 2).padStart(2, "0"),
      name: copy.cartoon,
      cta: { href: "/characters", label: copy.cartoonCta, context: copy.cartoonContext },
      hint: copy.cartoonHint,
    },
    { id: "lost", number: "00", name: copy.lost },
    { id: "mission", number: String(games.length + 3).padStart(2, "0"), name: copy.mission },
  ];
  const tapes: Channel[] = TAPES[locale].map((tape) => ({
    id: tape.id,
    number: "AV",
    name: tape.name,
    ...(tape.id === "tape-street"
      ? {
          cta: { href: "/play/dead-end-street", label: copy.playNow, context: getGame("dead-end-street", locale)?.title ?? "", play: true, pill: true },
          hint: copy.streetHint,
        }
      : {}),
  }));
  return Object.fromEntries([...games, ...special, ...tapes].map((c) => [c.id, c]));
}

export const CHANNELS: Localized<Record<ChannelId, Channel>> = { "pt-BR": buildChannels("pt-BR"), en: buildChannels("en") };

export const CHANNEL_ORDER: ChannelId[] = [...PLAYABLE.map((game) => game.slug), "bars", "cartoon"];

export const MISSION_CHANNEL: ChannelId = "mission";

export function channelOrder(withMission: boolean): ChannelId[] {
  return withMission ? [...CHANNEL_ORDER, MISSION_CHANNEL] : CHANNEL_ORDER;
}

export function isRegularChannel(id: ChannelId, order: readonly ChannelId[] = CHANNEL_ORDER) {
  return order.includes(id);
}

const display = { fontFamily: "var(--font-luckiest)" };

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 18 Q-2 4 12 4 Q16 -8 30 -4 Q40 -12 50 0 Q64 0 62 14 Q66 24 54 24 L6 24 Q-4 24 0 18 Z"
      fill={P.white}
      stroke={P.ink}
      strokeWidth="3"
      strokeLinejoin="round"
    />
  );
}

function StreetScreen() {
  const [top, bottom] = useCopy(COPY).streetLogo;
  return (
    <svg viewBox="0 0 294 246" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="294" height="246" fill="#82d3f7" />
      <circle cx="244" cy="44" r="20" fill={P.sun} stroke={P.ink} strokeWidth="3" />
      <g style={{ animation: "float 6s ease-in-out infinite" }}>
        <Cloud x={24} y={34} s={0.9} />
        <Cloud x={150} y={20} s={0.7} />
      </g>
      <path d="M0 150 L30 120 L60 150 L60 120 L92 96 L124 120 L124 150 L160 128 L196 150 L230 112 L266 140 L294 128 L294 170 L0 170 Z" fill="#c9a6e8" stroke={P.ink} strokeWidth="3" strokeLinejoin="round" />
      <rect x="72" y="122" width="12" height="12" fill={P.sun} stroke={P.ink} strokeWidth="2" />
      <rect x="236" y="130" width="12" height="12" fill={P.sun} stroke={P.ink} strokeWidth="2" />
      <rect y="168" width="294" height="78" fill={P.lime} />
      {Array.from({ length: 13 }, (_, i) => i * 24 - 4).map((x) => (
        <path key={x} d={`M${x} 196 L${x} 154 L${x + 10} 146 L${x + 20} 154 L${x + 20} 196 Z`} fill={P.tangerine} stroke={P.ink} strokeWidth="2.5" strokeLinejoin="round" />
      ))}
      <path d="M0 166 L294 166 M0 186 L294 186" stroke={P.ink} strokeWidth="3" />
      <rect y="196" width="294" height="50" fill="#d8a066" />
      <path d="M0 196 L294 196" stroke={P.ink} strokeWidth="3" />
      <g style={{ animation: "screen-shoe 3.6s cubic-bezier(.3,.1,.6,1) infinite" }}>
        <g transform="translate(-30 160)">
          <path d="M0 0 Q2 -10 12 -10 L20 -10 Q24 -2 34 -2 Q42 0 40 8 L0 8 Z" fill={P.tomato} stroke={P.ink} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M2 8 L40 8" stroke={P.white} strokeWidth="3" />
        </g>
      </g>
      <g transform="rotate(-8 150 90)" style={display}>
        <text x="150" y="88" textAnchor="middle" fontSize={top.size} fill={P.sun} stroke={P.ink} strokeWidth="8" paintOrder="stroke" strokeLinejoin="round">
          {top.text}
        </text>
        <text x="152" y="124" textAnchor="middle" fontSize={bottom.size} fill={P.white} stroke={P.ink} strokeWidth="7" paintOrder="stroke" strokeLinejoin="round">
          {bottom.text}
        </text>
      </g>
    </svg>
  );
}

const PajamaScreen = dynamic(() => import("./PajamaScreen").then((m) => m.PajamaScreen));

function ChannelLogo({ game, className = "top-[7%] w-[62%]" }: { game: GameMeta; className?: string }) {
  const Logo = GAME_LOGOS[game.slug];
  if (!Logo) return null;
  return (
    <>
      <div className="absolute inset-x-0 top-0 h-[46%] bg-gradient-to-b from-plum-950/55 to-transparent" />
      <div className={`absolute left-1/2 -translate-x-1/2 drop-shadow-[0_3px_0_rgba(29,24,48,0.6)] ${className}`}>
        <Logo className="w-full" />
      </div>
    </>
  );
}

function GameScreen({ game }: { game: GameMeta }) {
  const Cover = COVERS[game.slug];
  const locale = useLocale();
  return (
    <div className="absolute inset-0 bg-plum-900">
      {Cover && (
        <div className="absolute inset-0 will-change-transform" style={{ animation: "cover-drift 18s ease-in-out infinite alternate" }}>
          <Cover decorative locale={locale} />
        </div>
      )}
      <ChannelLogo game={game} />
    </div>
  );
}

const XMAS = "/assets/downhill-derby/christmas";

const XMAS_SCENE = [
  { src: "bg-cidade-luzes", x: 0, y: 92, w: 294, h: 77 },
  { src: "bg-telhados-luzes", x: 0, y: 136, w: 294, h: 44 },
  { src: "casa-pisca", x: -14, y: 123, w: 100, h: 79 },
  { src: "casa-chamine", x: 196, y: 110, w: 104, h: 93 },
  { src: "casa-exagerada", x: 86, y: 108, w: 118, h: 95 },
  { src: "arvore-pinheiro", x: 246, y: 156, w: 52, h: 53 },
  { src: "boneco-neve", x: -4, y: 166, w: 58, h: 49 },
] as const;

const SNOW = Array.from({ length: 34 }, (_, i) => ({ x: (i * 53) % 294, y: (i * 37) % 246, r: 0.8 + ((i * 7) % 5) * 0.3 }));

function ChristmasScreen({ game }: { game: GameMeta }) {
  return (
    <div className="absolute inset-0 bg-[#1d1838]">
      <div className="absolute inset-0 will-change-transform" style={{ animation: "cover-drift 18s ease-in-out infinite alternate" }}>
        <svg viewBox="0 0 294 246" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="xmas-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1d1838" />
              <stop offset="1" stopColor="#4b3c86" />
            </linearGradient>
          </defs>
          <rect width="294" height="246" fill="url(#xmas-sky)" />
          {XMAS_SCENE.map((item) => (
            <image key={item.src} href={`${XMAS}/${item.src}.svg`} x={item.x} y={item.y} width={item.w} height={item.h} preserveAspectRatio="xMidYMax meet" />
          ))}
          <rect y="200" width="294" height="46" fill="#eef1fb" />
          <rect y="214" width="294" height="32" fill="#4a4560" />
          <path d="M0 229h294" stroke="#f7d94c" strokeWidth="2.5" strokeDasharray="14 10" />
        </svg>
      </div>
      <div className="absolute inset-x-0 -top-full h-[200%]" style={{ animation: "snow-fall 9s linear infinite" }}>
        <svg viewBox="0 0 294 492" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
          {[0, 246].flatMap((dy) => SNOW.map((f, i) => <circle key={`${dy}-${i}`} cx={f.x} cy={f.y + dy} r={f.r} fill="#fff" opacity="0.85" />))}
        </svg>
      </div>
      <ChannelLogo game={game} className="top-[19%] w-[58%]" />
    </div>
  );
}

function BarsScreen() {
  const copy = useCopy(COPY);
  const bars = ["#f2efe6", "#f7d94c", "#5fd8e6", "#68d36a", "#e05fd0", "#ea4a46", "#3f5bd8"];
  return (
    <div className="absolute inset-0">
      <svg viewBox="0 0 294 246" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
        {bars.map((c, i) => (
          <rect key={c} x={i * 42} y="0" width="42" height="170" fill={c} />
        ))}
        {bars
          .slice()
          .reverse()
          .map((c, i) => (
            <rect key={`b${c}`} x={i * 42} y="170" width="42" height="22" fill={c} opacity="0.85" />
          ))}
        <rect y="192" width="294" height="54" fill="#1b1b2b" />
        <rect x="40" y="200" width="44" height="40" fill="#f2efe6" />
        <rect x="126" y="200" width="44" height="40" fill={P.plum600} />
      </svg>
      <div className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 rotate-[-3deg] border-[3px] border-ink bg-ink px-3 py-1 font-display text-[max(10px,8.8cqw)] tracking-wide text-cream">
        {copy.noSignal}
      </div>
      <Mascot404 expression="static" className="absolute bottom-[4%] right-[6%] w-[22%]" />
    </div>
  );
}

function CartoonScreen() {
  const copy = useCopy(COPY);
  return (
    <div className="absolute inset-0 bg-[#ffe7a8]">
      <svg viewBox="0 0 294 246" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <rect width="294" height="246" fill="#ffe7a8" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={i * 48} y="0" width="24" height="190" fill="#ffd98a" />
        ))}
        <rect y="186" width="294" height="60" fill={P.bubblegum} />
        <path d="M0 186 L294 186" stroke={P.ink} strokeWidth="3" />
        <g style={{ animation: "screen-remote 2.4s ease-in-out infinite" }}>
          <rect x="196" y="120" width="22" height="48" rx="6" fill={P.inkSoft} stroke={P.ink} strokeWidth="3" />
          <circle cx="207" cy="132" r="4" fill={P.tomato} />
          <circle cx="202" cy="146" r="2.5" fill={P.cream} />
          <circle cx="212" cy="146" r="2.5" fill={P.cream} />
        </g>
        <rect x="0" y="212" width="294" height="34" fill={P.ink} opacity="0.85" />
      </svg>
      <div className="absolute bottom-[16%] left-[10%] w-[36%]" style={{ animation: "screen-run 0.5s ease-in-out infinite alternate" }}>
        <Mascot404 pose="full" expression="excited" className="w-full" />
      </div>
      <p className="absolute inset-x-0 bottom-[3%] text-center font-display text-[max(7px,5.8cqw)] tracking-wide text-sun">
        {copy.cartoonEpisode}
      </p>
    </div>
  );
}

function LostScreen() {
  const copy = useCopy(COPY);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[6%] bg-plum-950 px-[8%] text-center">
      <p
        className="font-display text-[max(10px,10.2cqw)] leading-none text-mint"
        style={{ animation: "glitch 2.2s steps(1) infinite" }}
      >
        {copy.lostTitle}
      </p>
      <p className="font-hand text-[max(8px,6.8cqw)] leading-tight text-cream">{copy.lostStamp}</p>
      <p className="font-hand text-[max(8px,7.1cqw)] leading-tight text-sun">
        {copy.lostMessage}
      </p>
    </div>
  );
}

function TapeScreen({ id }: { id: TapeId }) {
  const program = useTapeProgram(id);
  if (!program) return <BarsScreen />;
  const { Screen } = program;
  return <Screen />;
}

export function ChannelContent({ id }: { id: ChannelId }) {
  const channels = CHANNELS[useLocale()];
  switch (id) {
    case "dead-end-street":
      return <StreetScreen />;
    case "pajama-war":
      return (
        <>
          <PajamaScreen />
          <ChannelLogo game={channels[id].game!} />
        </>
      );
    case "bars":
      return <BarsScreen />;
    case "cartoon":
      return <CartoonScreen />;
    case "lost":
      return <LostScreen />;
    case "mission":
      return <MissionScreen />;
  }
  if (isTape(id)) return <TapeScreen id={id} />;
  const game = channels[id]?.game;
  if (game && seasonalLevel(game.levels) >= 0) return <ChristmasScreen game={game} />;
  return game ? <GameScreen game={game} /> : <BarsScreen />;
}
