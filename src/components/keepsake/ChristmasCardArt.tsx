import type { CSSProperties, Ref } from "react";
import { Logo } from "@/components/art/Logo";
import { Puff, Racer, type RiderId } from "@/components/art/DownhillDerbyArt";
import { DownhillDerbyLogoArt } from "@/components/art/GameTitleLogos";
import { localized } from "@/i18n/copy";
import { ordinal } from "@/i18n/format";
import { localePath, type Locale } from "@/i18n/locales";
import { P } from "@/lib/palette";
import { SITE_URL } from "@/lib/site";

export type CardTier = "gift" | "small" | "sock";

export const CARD_SIZE = { width: 1080, height: 1920 } as const;

const ART = "/assets/downhill-derby/christmas";
const BULBS = ["#e2453c", "#ffc83d", "#63d6c1", "#5cb9f0", "#f06ba8"];
const RED = "#e2453c";
const W = CARD_SIZE.width;
const H = CARD_SIZE.height;
const display = { fontFamily: "var(--font-luckiest)" };
const hand = { fontFamily: "var(--font-patrick)" };
const round = { fontFamily: "var(--font-baloo)", fontWeight: 800 };
const line = { stroke: P.ink, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const COPY = localized({
  "pt-BR": {
    special: "ESPECIAL DE NATAL",
    stamp: "CONQUISTA DESBLOQUEADA",
    title: ["TRENÓ", "SEM FREIO"],
    tier: { gift: "PRESENTÃO!", small: "LEMBRANCINHA!", sock: "MEIA DE NOVO!" },
    to: (name: string | null) => `Para: ${name ?? "você!"}`,
    place: (place: string, time: string) => `${place} LUGAR · ${time}`,
    invite: ["Desça a Rua Enfeitada e", "ganhe o seu cartão:"],
  },
  en: {
    special: "CHRISTMAS SPECIAL",
    stamp: "ACHIEVEMENT UNLOCKED",
    title: ["NO-BRAKES", "SLEIGH"],
    tier: { gift: "BIG PRESENT!", small: "LITTLE GIFT!", sock: "SOCKS AGAIN!" },
    to: (name: string | null) => `To: ${name ?? "you!"}`,
    place: (place: string, time: string) => `${place.toUpperCase()} PLACE · ${time}`,
    invite: ["Race down Twinkle Street", "and get your own card:"],
  },
});

export function tierOf(place: number): CardTier {
  return place === 1 ? "gift" : place <= 3 ? "small" : "sock";
}

function fit(base: number, text: string, width: number, em = 0.52) {
  return Math.round(Math.min(base, width / (text.length * em)));
}

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function Rays() {
  const n = 28;
  const r = 2200;
  const cx = 560;
  const cy = 880;
  return (
    <g opacity={0.55}>
      {Array.from({ length: n / 2 }, (_, k) => {
        const a0 = ((2 * k) / n) * Math.PI * 2;
        const a1 = ((2 * k + 1) / n) * Math.PI * 2;
        return <path key={k} d={`M${cx} ${cy} L${r1(cx + r * Math.cos(a0))} ${r1(cy + r * Math.sin(a0))} L${r1(cx + r * Math.cos(a1))} ${r1(cy + r * Math.sin(a1))} Z`} fill="#3a2d6b" />;
      })}
    </g>
  );
}

function Sparkle({ x, y, r, fill = P.cream, rotate = 0, opacity = 1, index }: { x: number; y: number; r: number; fill?: string; rotate?: number; opacity?: number; index: number }) {
  const k = r * 0.28;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} opacity={opacity}>
      <g className="card-spark" style={{ "--i": index } as CSSProperties}>
        <path d={`M0 ${-r} Q${k} ${-k} ${r} 0 Q${k} ${k} 0 ${r} Q${-k} ${k} ${-r} 0 Q${-k} ${-k} 0 ${-r} Z`} fill={fill} />
      </g>
    </g>
  );
}

function Sky() {
  const rand = rng(404);
  const dots = Array.from({ length: 80 }, () => ({ x: rand() * W, y: 40 + rand() * 900, r: 1.5 + rand() * 3.5, o: 0.3 + rand() * 0.6 }));
  return (
    <g>
      {dots.map((d, i) => (
        <circle key={i} cx={r1(d.x)} cy={r1(d.y)} r={r1(d.r)} fill={P.cream} opacity={Math.round(d.o * 100) / 100} />
      ))}
      <Sparkle x={118} y={470} r={24} fill={P.sunPale} rotate={8} index={0} />
      <Sparkle x={966} y={520} r={28} fill={P.sunPale} rotate={-6} index={2} />
      <Sparkle x={930} y={390} r={12} opacity={0.8} index={1} />
      <Sparkle x={70} y={640} r={14} opacity={0.8} index={3} />
    </g>
  );
}

function sagPoint(x0: number, y0: number, x1: number, y1: number, sag: number, t: number) {
  const dy = y1 - y0 + sag * 4 * (1 - 2 * t);
  return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t + sag * 4 * t * (1 - t), a: (Math.atan2(dy, x1 - x0) * 180) / Math.PI };
}

function Lights({ x0, y0, x1, y1, sag, n, size = 1, offset = 0, first = 0 }: { x0: number; y0: number; x1: number; y1: number; sag: number; n: number; size?: number; offset?: number; first?: number }) {
  const d = Array.from({ length: 41 }, (_, i) => sagPoint(x0, y0, x1, y1, sag, i / 40))
    .map((p, i) => `${i ? "L" : "M"}${r1(p.x)} ${r1(p.y)}`)
    .join(" ");
  return (
    <g>
      <path d={d} fill="none" stroke={P.ink} strokeWidth={6 * size} />
      {Array.from({ length: n }, (_, i) => {
        const p = sagPoint(x0, y0, x1, y1, sag, (i + 0.5) / n);
        const c = BULBS[(i + offset) % BULBS.length];
        return (
          <g key={i} transform={`translate(${r1(p.x)} ${r1(p.y)}) rotate(${r1(p.a + (i % 2 ? 8 : -8))}) scale(${size})`}>
            <g className="card-bulb" style={{ "--i": first + i } as CSSProperties}>
              <circle className="card-glow" cx={0} cy={36} r={40} fill={c} opacity={0.26} style={{ "--i": first + i } as CSSProperties} />
              <rect x={-9} y={2} width={18} height={14} rx={3} fill="#9aa3b8" {...line} strokeWidth={4} />
              <path d="M0 14 C 17 18, 19 44, 0 56 C -19 44, -17 18, 0 14 Z" fill={c} {...line} strokeWidth={5} />
              <path d="M-6 26 Q -8 36 -4 44" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.75} />
            </g>
          </g>
        );
      })}
    </g>
  );
}

function Art({ name, x, y, w, h, flip = false }: { name: string; x: number; y: number; w: number; h: number; flip?: boolean }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)})${flip ? " scale(-1 1)" : ""}`}>
      <image href={`${ART}/${name}.svg`} x={-w / 2} y={-h} width={w} height={h} />
    </g>
  );
}

const ROAD = { x0: -40, y0: 995, x1: 1120, y1: 1140 };

function roadY(x: number, d = 0) {
  return ROAD.y0 + ((ROAD.y1 - ROAD.y0) * (x - ROAD.x0)) / (ROAD.x1 - ROAD.x0) + d;
}

function Street() {
  const band = (top: number, bottom: number) => `M${ROAD.x0} ${roadY(ROAD.x0, top)} L${ROAD.x1} ${roadY(ROAD.x1, top)} L${ROAD.x1} ${roadY(ROAD.x1, bottom)} L${ROAD.x0} ${roadY(ROAD.x0, bottom)} Z`;
  return (
    <g>
      <path d={band(-34, 0)} fill="#8e86ad" {...line} strokeWidth={6} />
      <path d={band(0, 150)} fill="#4a4560" {...line} strokeWidth={6} />
      <path d={`M${ROAD.x0} ${roadY(ROAD.x0, 10)} L${ROAD.x1} ${roadY(ROAD.x1, 10)}`} stroke="#5b5577" strokeWidth={14} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = -10 + i * 140;
        return <path key={i} d={`M${x} ${r1(roadY(x, 80))} L${x + 70} ${r1(roadY(x + 70, 80))}`} stroke={P.sun} strokeWidth={12} strokeLinecap="round" />;
      })}
      {[120, 380, 640, 900].map((x, i) => (
        <ellipse key={x} cx={x} cy={r1(roadY(x, 40))} rx={70} ry={10} fill={BULBS[i]} opacity={0.18} />
      ))}
      <path d={`M${ROAD.x0} ${roadY(ROAD.x0, 150)} L${ROAD.x1} ${roadY(ROAD.x1, 150)} L${ROAD.x1} ${H} L${ROAD.x0} ${H} Z`} fill="#241c43" {...line} strokeWidth={6} />
    </g>
  );
}

function GiftBox({ x, y, s, rotate = 0, box = RED, ribbon = P.sun }: { x: number; y: number; s: number; rotate?: number; box?: string; ribbon?: string }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${rotate}) scale(${s})`}>
      <path d="M-46 -2 L46 -2 L42 64 L-42 64 Z" fill={box} {...line} strokeWidth={6} />
      <path d="M18 2 L40 2 L37 60 L22 60 Z" fill={P.ink} opacity={0.14} />
      <rect x={-9} y={-2} width={18} height={66} fill={ribbon} {...line} strokeWidth={5} />
      <rect x={-54} y={-26} width={108} height={28} rx={5} fill={box} {...line} strokeWidth={6} />
      <rect x={-9} y={-26} width={18} height={28} fill={ribbon} {...line} strokeWidth={5} />
      <path d="M0 -26 C -30 -60, -58 -36, -30 -28 Z M0 -26 C 30 -60, 58 -36, 30 -28 Z" fill={ribbon} {...line} strokeWidth={5} />
      <circle cx={0} cy={-27} r={8} fill={ribbon} {...line} strokeWidth={4} />
      <path d="M-40 -18 L-22 -18" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
    </g>
  );
}

function Sock({ x, y, s, rotate = 0 }: { x: number; y: number; s: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d="M-26 -70 L22 -70 L22 22 C 22 40, 30 46, 46 50 C 66 56, 66 86, 40 86 L-6 86 C -26 86, -30 70, -28 56 Z" fill={RED} {...line} strokeWidth={6} />
      <path d="M-27 -30 L22 -30 M-28 8 L22 8" stroke="#fff" strokeWidth={10} />
      <path d="M-6 86 C -26 86 -30 70 -28 56 L 10 56 C 12 70 6 82 -6 86 Z" fill="#fff" {...line} strokeWidth={5} />
      <rect x={-34} y={-92} width={64} height={28} rx={8} fill="#fff" {...line} strokeWidth={6} />
      <path d="M2 -92 C 0 -110 18 -116 22 -102" fill="none" stroke={P.ink} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
}

function Flakes() {
  const rand = rng(77);
  return (
    <g>
      {Array.from({ length: 24 }, (_, i) => {
        const x = rand() * W;
        const y = 680 + rand() * 470;
        const r = 6 + rand() * 9;
        rand();
        return (
          <g key={i} transform={`translate(${r1(x)} ${r1(y)})`}>
            <circle r={r1(r)} fill="#ffffff" stroke={P.ink} strokeWidth={3} />
            <circle cx={r1(-r * 0.3)} cy={r1(-r * 0.3)} r={r1(r * 0.3)} fill="#e6f4ff" />
          </g>
        );
      })}
    </g>
  );
}

const FIT: Record<RiderId, { s: number; dy: number }> = { deco: { s: 1.72, dy: 0 }, lina: { s: 1.56, dy: 30 }, mila: { s: 1.56, dy: 36 }, bruno: { s: 1.6, dy: 34 } };

const POSE: Record<CardTier, { face: "happy" | "smug" | "panic"; arm: "up" | "flail"; angle: number }> = {
  gift: { face: "happy", arm: "up", angle: -10 },
  small: { face: "smug", arm: "up", angle: -8 },
  sock: { face: "panic", arm: "flail", angle: 6 },
};

function Scene({ who, tier }: { who: RiderId; tier: CardTier }) {
  const cx = 600;
  const cy = 985 + FIT[who].dy;
  const pose = POSE[tier];
  return (
    <g>
      <image href={`${ART}/bg-telhados-luzes.svg`} x={-180} y={770} width={1440} height={216} opacity={0.7} />
      <circle cx={170} cy={800} r={190} fill="url(#xc-warm)" />
      <circle cx={880} cy={860} r={200} fill="url(#xc-warm)" />
      <Art name="sobrado-neve" x={92} y={roadY(92, -30)} w={300} h={395} />
      <Art name="casa-exagerada" x={330} y={roadY(330, -28)} w={400} h={321} />
      <circle cx={612} cy={r1(roadY(612, -300))} r={80} fill="url(#xc-star)" />
      <Art name="arvore-pinheiro" x={612} y={roadY(612, -26)} w={300} h={303} />
      <Art name="casa-pisca" x={860} y={roadY(860, -26)} w={360} h={285} />
      <g transform={`translate(1010 ${r1(roadY(1010, -24))}) rotate(24)`}>
        <g className="card-santa">
          <image href={`${ART}/noel-a.svg`} x={-125} y={-246} width={250} height={246} />
        </g>
        <path d="M-70 -250 L-84 -282 M-40 -262 L-44 -296 M-100 -228 L-124 -248" stroke={P.cream} strokeWidth={7} strokeLinecap="round" />
      </g>
      <Lights x0={-20} y0={745} x1={250} y1={770} sag={70} n={5} size={0.62} first={13} />
      <Lights x0={470} y0={770} x1={760} y1={810} sag={70} n={5} size={0.62} offset={2} first={18} />
      <Art name="cerca-bengala" x={210} y={roadY(210, -22)} w={250} h={86} />
      <Street />
      <g transform={`translate(${cx - 300} ${r1(roadY(cx - 300, 6))}) rotate(7)`}>
        <path d="M-120 0 L80 0 L80 -86 Z" fill={RED} {...line} strokeWidth={6} />
        <path d="M6 -32 L30 -42 L30 0 L6 0 Z" fill={P.sun} {...line} strokeWidth={4} />
        <path d="M58 -78 C 40 -110, 18 -100, 34 -84 Z M58 -78 C 86 -104, 100 -86, 74 -80 Z" fill={P.sun} {...line} strokeWidth={4} />
      </g>
      <Puff x={cx - 420} y={roadY(cx - 420, 26)} r={30} />
      <Puff x={cx - 380} y={roadY(cx - 380, 30)} r={20} />
      <ellipse cx={cx} cy={r1(roadY(cx, 30))} rx={200} ry={20} fill={P.ink} opacity={0.28} />
      <circle cx={cx + 10} cy={cy - 120} r={260} fill="url(#xc-halo)" />
      <Racer who={who} x={cx} y={cy} s={FIT[who].s} angle={pose.angle} face={pose.face} arm={pose.arm} />
      {tier === "sock" ? <path d="M790 760 q 14 -30 4 -60 M830 790 q 26 -20 34 -54" stroke={P.cream} strokeWidth={8} fill="none" strokeLinecap="round" /> : null}
      <GiftBox x={250} y={755} s={0.78} rotate={-24} box={P.mint} ribbon={P.bubblegum} />
      <GiftBox x={930} y={770} s={0.62} rotate={28} box={P.sky} ribbon={P.sun} />
      <Flakes />
    </g>
  );
}

const TIER_COLOR: Record<CardTier, string> = { gift: RED, small: P.mintDeep, sock: P.plum600 };

function Reward({ tier, word, to, ribbonText }: { tier: CardTier; word: string; to: string; ribbonText: string }) {
  const w = 860;
  const h = 290;
  const shape = `M${-w / 2 + 70} ${-h / 2} L${w / 2 - 22} ${-h / 2} Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 22} L${w / 2} ${h / 2 - 22} Q${w / 2} ${h / 2} ${w / 2 - 22} ${h / 2} L${-w / 2 + 70} ${h / 2} L${-w / 2} ${h / 2 - 70} L${-w / 2} ${-h / 2 + 70} Z`;
  const rib = 560;
  const ribbon = `M${-rib / 2} -40 L${rib / 2} -40 L${rib / 2 - 26} 0 L${rib / 2} 40 L${-rib / 2} 40 L${-rib / 2 + 26} 0 Z`;
  return (
    <g transform="translate(540 1290) rotate(-2.5)">
      <path d={`M${-w / 2 + 46} 0 C ${-w / 2 - 30} -36, ${-w / 2 - 80} 44, ${-w / 2 - 150} 6`} fill="none" stroke={P.sun} strokeWidth={8} strokeLinecap="round" />
      <path d={shape} fill={P.ink} transform="translate(12 14)" />
      <path d={shape} fill={P.cream} {...line} strokeWidth={8} />
      <path d={shape} fill="none" stroke={P.cream3} strokeWidth={3} strokeDasharray="14 12" transform="scale(0.94)" />
      <circle cx={-w / 2 + 46} cy={0} r={17} fill={P.ink} />
      <circle cx={-w / 2 + 46} cy={0} r={10} fill={P.plum700} />
      <text x={-w / 2 + 104} y={-70} fontSize={fit(50, to, 560, 0.42)} fill={P.inkSoft} style={hand}>
        {to}
      </text>
      <text x={-w / 2 + 100} y={40} fontSize={fit(112, word, 600)} fill={TIER_COLOR[tier]} stroke={P.ink} strokeWidth={11} paintOrder="stroke" strokeLinejoin="round" style={display} letterSpacing={2}>
        {word}
      </text>
      <g transform={`translate(${-w / 2 + 104 + rib / 2} ${h / 2 + 4}) rotate(1.5)`}>
        <path d={ribbon} fill={P.ink} transform="translate(8 9)" />
        <path d={ribbon} fill={P.sun} {...line} strokeWidth={7} />
        <text x={0} y={17} textAnchor="middle" fontSize={fit(50, ribbonText, 480)} fill={P.ink} style={display} letterSpacing={2}>
          {ribbonText}
        </text>
      </g>
      {tier === "sock" ? (
        <Sock x={w / 2 - 66} y={-150} s={1.05} rotate={14} />
      ) : tier === "gift" ? (
        <>
          <circle cx={w / 2 - 70} cy={-176} r={130} fill="url(#xc-halo)" />
          <GiftBox x={w / 2 - 70} y={-186} s={1.25} rotate={9} />
          <Sparkle x={w / 2 - 190} y={-250} r={24} fill={P.sun} index={4} />
          <Sparkle x={w / 2 + 34} y={-268} r={16} fill={P.sunPale} index={5} />
        </>
      ) : (
        <>
          <GiftBox x={w / 2 - 70} y={-170} s={0.95} rotate={9} box={P.mint} ribbon={P.bubblegum} />
          <Sparkle x={w / 2 - 160} y={-232} r={16} fill={P.sunPale} index={4} />
        </>
      )}
    </g>
  );
}

function Title({ lines }: { lines: readonly string[] }) {
  const sizes = [fit(172, lines[0], 920, 0.56), fit(148, lines[1], 920, 0.56)];
  const ys = [522, 654];
  return (
    <g style={display} textAnchor="middle" letterSpacing={3}>
      {lines.map((text, i) => (
        <g key={text}>
          <text x={550} y={ys[i] + 12} fontSize={sizes[i]} fill={P.ink}>
            {text}
          </text>
          <text x={540} y={ys[i]} fontSize={sizes[i]} fill={i ? P.sun : P.cream} stroke={P.ink} strokeWidth={18} paintOrder="stroke" strokeLinejoin="round">
            {text}
          </text>
        </g>
      ))}
    </g>
  );
}

function Stamp({ text }: { text: string }) {
  const shape = "M-300 -36 L300 -36 L276 0 L300 36 L-300 36 L-276 0 Z";
  return (
    <g transform="translate(540 318) rotate(-3)">
      <path d={shape} fill={P.ink} transform="translate(8 9)" />
      <path d={shape} fill={P.tangerine} {...line} strokeWidth={6} />
      <text x={0} y={14} textAnchor="middle" fontSize={fit(38, text, 500, 0.6)} fill={P.ink} style={display} letterSpacing={3}>
        {text}
      </text>
    </g>
  );
}

function TopRow({ special }: { special: string }) {
  return (
    <g>
      <svg x={44} y={176} width={176} height={112} viewBox="0 0 360 230">
        <Logo slogan={false} />
      </svg>
      <g transform="translate(872 226) rotate(4)">
        <rect x={-150} y={-34} width={300} height={66} rx={16} fill={P.ink} transform="translate(7 8)" />
        <rect x={-150} y={-34} width={300} height={66} rx={16} fill={RED} {...line} strokeWidth={6} />
        <text x={0} y={12} textAnchor="middle" fontSize={fit(34, special, 270, 0.56)} fill={P.cream} style={display} letterSpacing={2}>
          {special}
        </text>
      </g>
    </g>
  );
}

function Footer({ locale, invite }: { locale: Locale; invite: readonly string[] }) {
  const host = `${SITE_URL.replace(/^https?:\/\//, "")}${localePath(locale, "/").replace(/\/$/, "")}`;
  return (
    <g>
      <svg x={52} y={1474} width={360} height={206} viewBox="-22 -8 404 232" overflow="visible">
        <DownhillDerbyLogoArt locale={locale} />
      </svg>
      <g transform="translate(456 1530)">
        {invite.map((text, i) => (
          <text key={text} x={0} y={i * 48} fontSize={44} fill={P.cream} style={hand}>
            {text}
          </text>
        ))}
        <rect x={0} y={78} width={570} height={86} rx={43} fill={P.ink} transform="translate(7 8)" />
        <rect x={0} y={78} width={570} height={86} rx={43} fill={P.sun} {...line} strokeWidth={6} />
        <text x={285} y={135} textAnchor="middle" fontSize={fit(37, host, 530, 0.5)} fill={P.ink} style={round}>
          {host}
        </text>
      </g>
    </g>
  );
}

function Ground() {
  const rand = rng(9);
  const bumps = Array.from({ length: 9 }, (_, i) => ({ x: i * 135 - 20, r: 70 + rand() * 40 }));
  const d = `M-20 1920 L-20 1830 ${bumps.map((b) => `Q${b.x + 67} ${r1(1830 - b.r * 0.7)} ${b.x + 135} 1830`).join(" ")} L1100 1920 Z`;
  return (
    <g>
      <path d={d} fill="#f3f0ff" {...line} strokeWidth={6} />
      <path d={d} fill="#c9c2ea" opacity={0.35} transform="translate(0 26)" />
      <Art name="cerca-bengala" x={160} y={1822} w={300} h={103} />
      <Art name="cerca-bengala" x={930} y={1826} w={300} h={103} flip />
      <GiftBox x={480} y={1790} s={0.55} rotate={-8} box={P.sky} ribbon={P.sun} />
      <GiftBox x={600} y={1800} s={0.48} rotate={10} box={RED} ribbon={P.mint} />
    </g>
  );
}

export type ChristmasCardData = { who: RiderId; place: number; time: string; name: string | null };

export function ChristmasCardArt({ card, locale, label, className, svgRef }: { card: ChristmasCardData; locale: Locale; label: string; className?: string; svgRef?: Ref<SVGSVGElement> }) {
  const copy = COPY[locale];
  const tier = tierOf(card.place);
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={label}>
      <defs>
        <linearGradient id="xc-night" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#140f26" />
          <stop offset="0.5" stopColor="#2b2150" />
          <stop offset="1" stopColor="#3f3170" />
        </linearGradient>
        <radialGradient id="xc-halo">
          <stop offset="0" stopColor={P.sunPale} stopOpacity={0.55} />
          <stop offset="0.6" stopColor={P.sunPale} stopOpacity={0.16} />
          <stop offset="1" stopColor={P.sunPale} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="xc-warm">
          <stop offset="0" stopColor="#ffb85c" stopOpacity={0.35} />
          <stop offset="1" stopColor="#ffb85c" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="xc-star">
          <stop offset="0" stopColor="#fff3b0" stopOpacity={0.9} />
          <stop offset="1" stopColor="#fff3b0" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="xc-vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.6" stopColor="#0b0818" stopOpacity={0} />
          <stop offset="1" stopColor="#0b0818" stopOpacity={0.55} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#xc-night)" />
      <Rays />
      <Sky />
      <Lights x0={-60} y0={34} x1={1140} y1={34} sag={110} n={13} />
      <TopRow special={copy.special} />
      <Stamp text={copy.stamp} />
      <Title lines={copy.title} />
      <Scene who={card.who} tier={tier} />
      <Ground />
      <rect width={W} height={H} fill="url(#xc-vignette)" />
      <Reward tier={tier} word={copy.tier[tier]} to={copy.to(card.name)} ribbonText={copy.place(ordinal(card.place, locale), card.time)} />
      <Footer locale={locale} invite={copy.invite} />
    </svg>
  );
}
