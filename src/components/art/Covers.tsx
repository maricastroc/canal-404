import dynamic from "next/dynamic";
import { Figure } from "@/characters/canon/Figure";
import { solve } from "@/characters/canon/skeleton";
import { LAB_SCENES } from "@/characters/sprites/badIdeasLab";
import { STREET_SCENES } from "@/characters/sprites/deadEndStreet";
import { LUNCH_KIDS, LUNCH_OUTFIT, LUNCH_SCENES, type LunchScene } from "@/characters/sprites/foodFight";
import { localized } from "@/i18n/copy";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/locales";
import { P } from "@/lib/palette";
import { arcPoint, Fork, House, Sparkle4 } from "./DeadEndStreetArt";
import { LabFigure } from "./LabFigure";
import { StreetFigure } from "./StreetFigure";

const OffAirVacationCoverArt = dynamic(() => import("./OffAirVacationArt").then((m) => m.OffAirVacationCoverArt));
const OperationRecessCoverArt = dynamic(() => import("./OperationRecessArt").then((m) => m.OperationRecessCoverArt));
const PajamaWarCoverArt = dynamic(() => import("./PajamaWarCover").then((m) => m.PajamaWarCoverArt));
const PastBedtimeCoverArt = dynamic(() => import("./PastBedtimeArt").then((m) => m.PastBedtimeCoverArt));
const TalentShowCoverArt = dynamic(() => import("./TalentShowArt").then((m) => m.TalentShowCoverArt));
const DownhillDerbyCoverArt = dynamic(() => import("./DownhillDerbyArt").then((m) => m.DownhillDerbyCoverArt));

const ink = { stroke: P.ink, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function Burst({ cx, cy, color, count = 16, r = 360 }: { cx: number; cy: number; color: string; count?: number; r?: number }) {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        const b = a + Math.PI / count;
        return (
          <path
            key={i}
            d={`M${cx} ${cy} L${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)} L${(cx + Math.cos(b) * r).toFixed(1)} ${(cy + Math.sin(b) * r).toFixed(1)} Z`}
            fill={color}
          />
        );
      })}
    </g>
  );
}

const COVER_ALT = localized({
  "pt-BR": {
    "dead-end-street": "Capa de Rua Sem Saída: Déco e Lina num carrinho com um estilingue lançando um tênis em direção a um gnomo de jardim em cima de uma pilha de vasos",
    "bad-ideas-lab": "Capa de Laboratório de Péssimas Ideias: Lina atrás da bancada, com um frasco borbulhando, engrenagens e uma lâmpada acesa",
    "food-fight": "Capa de Guerra de Lanche: na cantina, Déco se prepara para arremessar um sanduíche enquanto a Mila, assustada, segura um pudim",
    "operation-recess": "Capa de Operação: Recreio: no corredor da escola, Bruno ergue a espada de papelão contra um monitor que apita bloqueando o caminho para a diretoria",
    "pajama-war": "Capa de Guerra do Pijama: Déco arremessa um travesseiro no Bruno, que se protege sentado na cama, enquanto a Mila prepara o contra-ataque com outro travesseiro",
    "off-air-vacation": "Capa de Férias Fora do Ar: Déco chega ao Resort 404 com mala e mapa e encara o Sr. Bigodes, sério demais atrás do balcão da recepção, enquanto o relógio da fachada está parado às 4:04 e a TV ao lado só mostra chuvisco",
    "downhill-derby": "Capa de Ladeira Abaixo: Déco salta no carrinho de madeira, bem de perto, à frente da Lina e seu ventilador, da Mila na banheira de guarda-chuva e do Bruno, preocupado, numa ladeira do bairro com a antena do Canal 404 ao fundo",
    "past-bedtime": "Capa de Madrugada: de madrugada, o Bruno passa na ponta dos pés pela sala escura, logo depois do facho da lanterna da Vó, rumo ao videocassete piscando 12:00, enquanto a Pipoca dorme e o Pixel vigia de cima da TV",
    "talent-show": "Capa de Ao Vivo no 404: no palco do Canal 404, sob o letreiro luminoso do 404, o Déco toca um balde virado debaixo do holofote, com a Lina no teclado, a Mila no gravador e o Bruno no chocalho, enquanto o júri levanta as placas de nota, uma delas com um 10, e a plateia assiste lá da frente",
  },
  en: {
    "dead-end-street": "Dead End Street cover: Déco and Lina in a cart with a slingshot, launching a sneaker at a garden gnome on top of a stack of flowerpots",
    "bad-ideas-lab": "Bad Ideas Lab cover: Lina behind the workbench, with a bubbling flask, gears and a lit light bulb",
    "food-fight": "Food Fight cover: in the cafeteria, Déco gets ready to throw a sandwich while a startled Mila holds a pudding",
    "operation-recess": "Operation: Recess cover: in the school hallway, Bruno raises his cardboard sword at a whistle-blowing hall monitor who blocks the way to the principal's office",
    "pajama-war": "Pajama War cover: Déco throws a pillow at Bruno, who shields himself sitting in bed, while Mila winds up a counterattack with another pillow",
    "off-air-vacation": "Off-Air Vacation cover: Déco arrives at Resort 404 with a suitcase and a map and faces Mr. Bigodes, far too serious behind the front desk, while the clock on the building is stuck at 4:04 and the TV next to it only shows static",
    "downhill-derby": "Downhill Derby cover: a close-up of Déco catching air in his wooden cart ahead of Lina and her fan, Mila in her bathtub with an umbrella and a worried Bruno, down a neighborhood hill with the Canal 404 antenna behind",
    "past-bedtime": "Past Bedtime cover: in the middle of the night, Bruno tiptoes across the dark living room just past the beam of Grandma's flashlight, heading for the VCR blinking 12:00, while Pipoca sleeps and Pixel keeps watch from on top of the TV",
    "talent-show": "Live on 404 cover: on the Canal 404 stage, under the lit 404 sign, Déco drums on an upside-down bucket in the spotlight, with Lina on keys, Mila on the tape recorder and Bruno on the shaker, while the jury raises their score paddles, one of them a 10, and the audience watches from the front",
  },
});

type CoverProps = { decorative?: boolean; locale?: Locale };

function Frame({ children, bg, label, decorative }: { children: React.ReactNode; bg: string; label: string; decorative?: boolean }) {
  return (
    <svg
      viewBox="0 0 320 240"
      className="block h-full w-full"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="320" height="240" fill={bg} />
      {children}
    </svg>
  );
}

const ARC = { from: { x: 201, y: 102 }, via: { x: 246, y: -16 }, to: { x: 282, y: 120 } };

const arcAt = (t: number) => arcPoint(ARC.from, ARC.via, ARC.to, t);

function arcSpan(t0: number, t1: number) {
  const a = arcAt(t0);
  const b = arcAt(t1);
  const mix = (k: "x" | "y") => (1 - t0) * (1 - t1) * ARC.from[k] + ((1 - t0) * t1 + t0 * (1 - t1)) * ARC.via[k] + t0 * t1 * ARC.to[k];
  return `M${a.x} ${a.y} Q${mix("x").toFixed(2)} ${mix("y").toFixed(2)} ${b.x} ${b.y}`;
}

const COVER_KIDS = { rim: 171, unit: 0.72, deco: 57, lina: 129, ground: 171 + 72 * 0.72 };
const COVER_LINE = 3 * COVER_KIDS.unit;
const COVER_DETAIL = 2.4 * COVER_KIDS.unit;

function Pot({ cx, bottom, w, h, fill, rim }: { cx: number; bottom: number; w: number; h: number; fill: string; rim: string }) {
  const top = bottom - h;
  const lip = h * 0.32;
  return (
    <g stroke={P.ink} strokeWidth={COVER_LINE} strokeLinejoin="round">
      <path d={`M${cx - w / 2 + 3} ${top + lip} L${cx + w / 2 - 3} ${top + lip} L${cx + w / 2 - 6} ${bottom} L${cx - w / 2 + 6} ${bottom} Z`} fill={fill} />
      <path d={`M${cx + w / 2 - 9} ${top + lip} L${cx + w / 2 - 3} ${top + lip} L${cx + w / 2 - 6} ${bottom} L${cx + w / 2 - 12} ${bottom} Z`} fill={P.ink} opacity={0.18} stroke="none" />
      <rect x={cx - w / 2} y={top} width={w} height={lip} rx={3} fill={rim} />
    </g>
  );
}

function CoverGnome({ x, y, s }: { x: number; y: number; s: number }) {
  const w = COVER_LINE / s;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={P.ink} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-15 0 Q-16 -5 -12 -6 L-12 -9 L-3 -9 L-3 0 Z M15 0 Q16 -5 12 -6 L12 -9 L3 -9 L3 0 Z" fill={P.woodDeep} />
      <path d="M-16 -6 Q-17 -33 0 -34 Q17 -33 16 -6 Z" fill={P.skyDeep} />
      <path d="M9 -31 Q16 -24 15 -7 L8 -7 Q12 -20 9 -31 Z" fill={P.ink} opacity={0.18} stroke="none" />
      <path d="M-16.4 -15 L16.4 -15" />
      <rect x={-3.5} y={-18.5} width={7} height={7} rx={1} fill={P.sun} strokeWidth={w * 0.7} />
      {[-1, 1].map((k) => (
        <g key={k}>
          <path d={`M${k * 12} -28 L${k * 21} -21 L${k * 16} -14`} fill="none" strokeWidth={w * 2.6} />
          <path d={`M${k * 12} -28 L${k * 21} -21 L${k * 16} -14`} fill="none" stroke={P.skyDeep} strokeWidth={w * 1.2} />
          <circle cx={k * 15.5} cy={-14} r={3.4} fill={P.skinLight} strokeWidth={w * 0.8} />
        </g>
      ))}
      <circle cx="0" cy="-48" r="11.5" fill={P.skinLight} />
      <path d="M-13 -48 Q-18.5 -36 -14 -27 Q-10 -21 -5 -24.5 Q0 -18 5 -24.5 Q10 -21 14 -27 Q18.5 -36 13 -48 Q7 -41 0 -41 Q-7 -41 -13 -48 Z" fill={P.white} />
      <path d="M-8 -30 Q-4 -27 0 -29 M3 -29 Q6 -27 9 -31" fill="none" stroke={P.cream3} strokeWidth={w * 0.7} />
      <path d="M-4.5 -36.5 Q1.5 -30.5 7 -37.5 Q1.5 -34.5 -4.5 -36.5 Z" fill={P.ink} strokeWidth={w * 0.6} />
      <path d="M0 -42 Q-6 -45.5 -9.5 -40 Q-5 -37 0 -40 Q5 -37 9.5 -40 Q6 -45.5 0 -42 Z" fill={P.white} strokeWidth={w * 0.8} />
      <circle cx="0" cy="-45" r="4.4" fill={P.blush} strokeWidth={w * 0.8} />
      <path d="M-9.5 -51 Q-7 -53 -4.5 -51" fill="none" strokeWidth={w * 0.8} />
      <circle cx="6.8" cy="-51.3" r="1.8" fill={P.ink} stroke="none" />
      <path d="M4 -55 Q7 -56.8 10 -55.2" fill="none" strokeWidth={w * 0.7} />
      <path d="M-15 -56 Q-9 -82 5 -94 Q9 -74 15 -56 Q0 -62 -15 -56 Z" fill={P.tomato} />
      <path d="M5 -94 Q9 -74 15 -56 Q11 -58.6 7.4 -59.4 Q7.6 -76 5 -94 Z" fill={P.ink} opacity={0.18} stroke="none" />
      <path d="M-10 -61 Q-6.5 -76 0 -84" fill="none" stroke={P.blush} strokeWidth={w * 0.8} />
    </g>
  );
}

export function DeadEndStreetCover({ decorative, locale = DEFAULT_LOCALE }: CoverProps) {
  const shoe = arcAt(0.55);
  const lead = arcAt(0.56);
  const heading = Math.round((Math.atan2(lead.y - shoe.y, lead.x - shoe.x) * 180) / Math.PI);
  const trail = arcSpan(0.035, 0.44);
  return (
    <Frame decorative={decorative} bg="#82d3f7" label={COVER_ALT[locale]["dead-end-street"]}>
      <g transform="translate(160 240) scale(1.07) translate(-160 -240)">
        <rect x="-20" y="-20" width="360" height="280" fill="#82d3f7" />
        <rect x="-20" y="96" width="360" height="70" fill={P.skyPale} opacity={0.55} />
        <g transform="translate(50 54) scale(0.9) translate(-46 -40)">
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            const f = (n: number) => n.toFixed(1);
            return <path key={i} d={`M${f(46 + Math.cos(a) * 28)} ${f(40 + Math.sin(a) * 28)} L${f(46 + Math.cos(a) * 36)} ${f(40 + Math.sin(a) * 36)}`} stroke={P.sunDeep} strokeWidth={4} strokeLinecap="round" />;
          })}
          <circle cx="46" cy="40" r="20" fill={P.sun} {...ink} strokeWidth={COVER_LINE / 0.9} />
          <path d="M34 48 Q46 58 58 46" fill="none" stroke={P.sunDeep} strokeWidth={4} strokeLinecap="round" />
        </g>
        <g transform="translate(92 -2)">
          <path d="M30 60 Q28 44 46 44 Q52 30 68 36 Q80 26 92 40 Q108 40 104 58 Z" fill={P.white} {...ink} strokeWidth={COVER_LINE} />
        </g>
        <g transform="translate(62 50) scale(0.6)">
          <path d="M30 60 Q28 44 46 44 Q52 30 68 36 Q80 26 92 40 Q108 40 104 58 Z" fill={P.white} {...ink} strokeWidth={COVER_LINE / 0.6} />
        </g>
        <g transform="translate(10 0) scale(-1 1)">
          <House x={-28} w={66} h={42} peak={32} base={164} sw={COVER_LINE} wall={P.plum300} roof={P.tomatoDeep} />
        </g>
        <House x={208} w={50} h={34} peak={24} base={164} sw={COVER_LINE} wall={P.sunPale} roof={P.skyDeep} />
        <g>
          {Array.from({ length: 17 }, (_, i) => i * 20 - 6).map((x) => (
            <g key={x}>
              <path d={`M${x} 192 L${x} 158 L${x + 8} 149 L${x + 16} 158 L${x + 16} 192 Z`} fill={P.cream} stroke={P.ink} strokeWidth={COVER_LINE} strokeLinejoin="round" />
              <path d={`M${x + 9} 150 L${x + 16} 158 L${x + 16} 192 L${x + 9} 192 Z`} fill={P.cream2} />
              <path d={`M${x + 16} 158 L${x + 16} 192`} stroke={P.ink} strokeWidth={COVER_LINE} strokeLinecap="round" />
            </g>
          ))}
          <path d="M-4 168 L324 168 L324 175 L-4 175 Z M-4 182 L324 182 L324 189 L-4 189 Z" fill={P.wood} stroke={P.ink} strokeWidth={COVER_LINE} strokeLinejoin="round" />
          <path d="M-4 173 L324 173 M-4 187 L324 187" stroke={P.woodDeep} strokeWidth={2} />
        </g>
        <rect y="192" width="320" height="14" fill={P.lime} />
        <path d="M0 192 L320 192" stroke={P.ink} strokeWidth={COVER_LINE} />
        <rect y="192" width="320" height="5" fill={P.ink} opacity={0.14} />
        <path d="M0 206 L320 206" stroke={P.ink} strokeWidth={COVER_LINE} />
        <rect y="206" width="320" height="34" fill="#d8a066" />
        <path d="M20 224 L40 224 M120 232 L146 232 M230 222 L256 222 M280 234 L304 234" stroke="#b97f45" strokeWidth={3} strokeLinecap="round" />
        <g stroke={P.leafDeep} strokeWidth={COVER_LINE} strokeLinecap="round" fill="none">
          <path d="M8 204 L6 197 M12 204 L14 196 M16 204 L20 198" />
          <path d="M232 204 L230 198 M236 204 L238 197 M240 204 L244 199" />
        </g>
        <ellipse cx="284" cy="203" rx="27" ry="5" fill={P.ink} opacity={0.22} />
        <Pot cx={284} bottom={202} w={40} h={20} fill={P.tangerineDeep} rim={P.tangerine} />
        <Pot cx={284} bottom={182} w={34} h={16} fill={P.sunDeep} rim={P.sun} />
        <ellipse cx="284" cy="167" rx="15" ry="2.6" fill={P.ink} opacity={0.25} />
        <CoverGnome x={284} y={167} s={0.9} />
        <Sparkle4 x={298} y={40} r={7} fill={P.sunPale} sw={COVER_LINE} />
        <Sparkle4 x={112} y={30} r={5} fill={P.white} sw={COVER_LINE} />
        <path d={trail} fill="none" stroke={P.ink} strokeWidth={3 + COVER_LINE * 2} strokeLinecap="round" strokeDasharray="7 9" />
        <path d={trail} fill="none" stroke={P.white} strokeWidth={3} strokeLinecap="round" strokeDasharray="7 9" />
        <g transform={`translate(${shoe.x.toFixed(1)} ${shoe.y.toFixed(1)}) rotate(${heading})`}>
          <path d="M-34 -13 L-24 -13 M-38 -4 L-26 -4 M-32 5 L-24 5" stroke={P.ink} strokeWidth={COVER_LINE} strokeLinecap="round" />
          <path d="M-17 -14 L-3 -14 L3 -4 Q13 -3 19 -1 Q24 1 23 7 L-17 7 Z" fill={P.tomato} {...ink} strokeWidth={COVER_LINE} />
          <path d="M-3 -14 L3 -4 L-6 -3 Z" fill={P.tomatoDeep} {...ink} strokeWidth={COVER_DETAIL} />
          <path d="M-17 -14 L-17 7" stroke={P.ink} strokeWidth={COVER_LINE} strokeLinecap="round" />
          <path d="M-19 7 L24 7 L24 12 L-19 12 Z" fill={P.white} {...ink} strokeWidth={COVER_LINE} />
        </g>
        <g transform="translate(8 0)">
          <ellipse cx="114" cy="232" rx="108" ry="6" fill={P.ink} opacity={0.22} />
          <defs>
            <clipPath id="des-cover-in-wagon">
              <rect x={-20} y={-20} width={360} height={COVER_KIDS.rim + 22} />
            </clipPath>
            <clipPath id="des-cover-on-rim">
              <rect x={-20} y={-20} width={360} height={COVER_KIDS.rim + 30} />
            </clipPath>
          </defs>
          <g clipPath="url(#des-cover-in-wagon)">
            <StreetFigure scene={STREET_SCENES.coverDeco} x={COVER_KIDS.deco} y={COVER_KIDS.ground} unit={COVER_KIDS.unit} />
            <StreetFigure scene={STREET_SCENES.coverLina} x={COVER_KIDS.lina} y={COVER_KIDS.ground} unit={COVER_KIDS.unit} />
          </g>
          <g>
            <path d="M30 176 Q4 176 8 206" fill="none" stroke={P.ink} strokeWidth={4.5 + COVER_LINE * 2} strokeLinecap="round" />
            <path d="M30 176 Q4 176 8 206" fill="none" stroke={P.wood} strokeWidth={4.5} strokeLinecap="round" />
            <path d="M22 171 L208 171 L198 212 L32 212 Z" fill={P.tomato} {...ink} strokeWidth={COVER_LINE} />
            <path d="M22 171 L208 171 L207 180 L23 180 Z" fill={P.tomatoDeep} {...ink} strokeWidth={COVER_LINE} />
            <path d="M30 198 L200 198" stroke={P.tomatoDeep} strokeWidth={4} strokeLinecap="round" />
            <path d="M34 187 L90 187" stroke={P.blush} strokeWidth={3.5} strokeLinecap="round" opacity={0.8} />
            <circle cx="62" cy="218" r="15" fill={P.ink} />
            <circle cx="62" cy="218" r="9" fill={P.steelDeep} />
            <circle cx="62" cy="218" r="4" fill={P.steel} />
            <circle cx="168" cy="218" r="15" fill={P.ink} />
            <circle cx="168" cy="218" r="9" fill={P.steelDeep} />
            <circle cx="168" cy="218" r="4" fill={P.steel} />
            <path d="M54 211 Q58 207 64 208" stroke={P.white} strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.7} />
            <path d="M160 211 Q164 207 170 208" stroke={P.white} strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.7} />
          </g>
          <g clipPath="url(#des-cover-on-rim)">
            <StreetFigure scene={STREET_SCENES.coverDeco} x={COVER_KIDS.deco} y={COVER_KIDS.ground} unit={COVER_KIDS.unit} only={["arms"]} />
            <StreetFigure scene={STREET_SCENES.coverLina} x={COVER_KIDS.lina} y={COVER_KIDS.ground} unit={COVER_KIDS.unit} only={["arms"]} />
          </g>
          <Fork x={192} y={176} s={1.7} pouch={{ x: 2, y: -28 }} tension={0} line={COVER_LINE} />
        </g>
        <Sparkle4 x={100} y={50} r={7} fill={P.sunPale} sw={COVER_LINE} />
      </g>
    </Frame>
  );
}

function Gear({ cx, cy, r, teeth, fill, spin = 0 }: { cx: number; cy: number; r: number; teeth: number; fill: string; spin?: number }) {
  const outer = r;
  const inner = r * 0.8;
  const pts: string[] = [];
  for (let i = 0; i < teeth; i += 1) {
    const a = ((i / teeth) * 360 + spin) * (Math.PI / 180);
    const step = (Math.PI * 2) / teeth;
    const at = (ang: number, rad: number) => `${(cx + Math.cos(ang) * rad).toFixed(1)} ${(cy + Math.sin(ang) * rad).toFixed(1)}`;
    pts.push(at(a - step * 0.3, inner), at(a - step * 0.18, outer), at(a + step * 0.18, outer), at(a + step * 0.3, inner));
  }
  return (
    <g>
      <path d={`M${pts.join(" L")} Z`} fill={fill} {...ink} strokeWidth={3} />
      <circle cx={cx} cy={cy} r={inner * 0.72} fill="none" stroke={P.plum700} strokeWidth={3} opacity={0.6} />
      <circle cx={cx} cy={cy} r={r * 0.3} fill={P.sun} {...ink} strokeWidth={3} />
      <circle cx={cx} cy={cy} r={r * 0.1} fill={P.ink} />
    </g>
  );
}

const LAB_BUST = { x: 64, y: 32, size: 150, k: 76 / 124 };

function LabBust() {
  const { x, y, size, k } = LAB_BUST;
  const h = size * 1.2;
  return (
    <g transform={`rotate(-4 ${x + size / 2} ${y + h / 2})`}>
      <svg x={x} y={y} width={size} height={h} viewBox={`${-100 * k} ${-113 - 181 * k} ${200 * k} ${240 * k}`}>
        <LabFigure scene={LAB_SCENES.cover} x={0} y={0} unit={1} />
      </svg>
    </g>
  );
}

export function BadIdeasLabCover({ decorative, locale = DEFAULT_LOCALE }: CoverProps) {
  return (
    <Frame decorative={decorative} bg={P.plum700} label={COVER_ALT[locale]["bad-ideas-lab"]}>
      <Burst cx={160} cy={120} color={P.plum600} count={14} />
      <Gear cx={42} cy={52} r={30} teeth={10} fill={P.plum500} spin={8} />
      <Gear cx={86} cy={24} r={17} teeth={8} fill={P.plum300} spin={4} />
      <Gear cx={292} cy={186} r={32} teeth={10} fill={P.plum500} spin={12} />
      <g transform="translate(286 54) rotate(14)">
        <path d="M-27 -16 L-37 -21 M27 -16 L37 -21 M-24 4 L-35 8 M24 4 L35 8 M0 -38 L0 -48" stroke={P.tangerine} strokeWidth="4" strokeLinecap="round" />
        <path d="M0 -32 Q21 -32 21 -12 Q21 0 10 8 L10 16 L-10 16 L-10 8 Q-21 0 -21 -12 Q-21 -32 0 -32 Z" fill={P.sunPale} {...ink} strokeWidth={3.5} />
        <path d="M-12 -16 Q-12 -25 -4 -27" fill="none" stroke={P.white} strokeWidth="3" strokeLinecap="round" />
        <path d="M-5 -6 L0 -14 L5 -6" fill="none" {...ink} strokeWidth={2.6} />
        <rect x="-11" y="16" width="22" height="12" rx="3" fill={P.steel} {...ink} strokeWidth={3.5} />
        <path d="M-11 22 L11 22" stroke={P.ink} strokeWidth="2" />
      </g>
      <path d="M22 96 L42 92 L34 110 L50 108 L24 136 L30 116 L16 118 Z" fill={P.sun} {...ink} strokeWidth={3} />
      <g fill={P.lime} {...ink} strokeWidth={3}>
        <circle cx="238" cy="58" r="8" />
        <circle cx="226" cy="38" r="10" />
        <circle cx="242" cy="16" r="12" />
      </g>
      <g fill={P.white} opacity="0.75">
        <circle cx="235" cy="55" r="2.4" />
        <circle cx="222" cy="34" r="3" />
        <circle cx="238" cy="11" r="3.4" />
      </g>
      <LabBust />
      <g transform="translate(0 -2)">
        <path d="M222 120 L222 80 L242 80 L242 120 L262 186 Q264 200 248 200 L216 200 Q200 200 202 186 Z" fill={P.lime} {...ink} />
        <path d="M206 170 L258 170 L262 186 Q264 200 248 200 L216 200 Q200 200 202 186 Z" fill={P.limeDeep} />
        <path d="M222 120 L222 80 L242 80 L242 120 L262 186 Q264 200 248 200 L216 200 Q200 200 202 186 Z" fill="none" {...ink} />
        <rect x="218" y="74" width="28" height="8" rx="3" fill={P.lime} {...ink} strokeWidth={3} />
        <path d="M226 92 L226 118 Q218 146 212 168" fill="none" stroke={P.white} strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        <circle cx="238" cy="150" r="6" fill={P.white} opacity="0.7" />
        <circle cx="246" cy="132" r="4" fill={P.white} opacity="0.7" />
        <circle cx="234" cy="104" r="3" fill={P.white} opacity="0.7" />
      </g>
      <rect x="0" y="204" width="320" height="36" fill={P.woodDeep} />
      <rect x="-4" y="197" width="328" height="11" rx="3" fill={P.wood} {...ink} strokeWidth={3.5} />
      <path d="M6 201 L314 201" stroke="#d99566" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M0 208 L320 208" stroke={P.ink} strokeWidth="3" />
      <path d="M40 218 L40 240 M120 218 L120 240 M200 218 L200 240 M280 218 L280 240" stroke={P.woodDark} strokeWidth="3" />
      <g transform="translate(38 184) rotate(18)">
        <rect x="-30" y="-5" width="60" height="10" rx="4" fill={P.sun} {...ink} strokeWidth={3} />
        <path d="M-24 -2 L24 -2" stroke="#fff3c4" strokeWidth="2" strokeLinecap="round" />
        <path d="M-14 -4 L-18 4 M-4 -4 L-8 4 M6 -4 L2 4 M16 -4 L12 4" stroke="#e0a21f" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="-24" cy="0" r="2" fill={P.steel} {...ink} strokeWidth={1.5} />
        <circle cx="24" cy="0" r="2" fill={P.steel} {...ink} strokeWidth={1.5} />
      </g>
      <g transform="translate(25 165)">
        <circle r="9" fill="#8fd4f7" {...ink} strokeWidth={3} />
        <path d="M-5.6 1.8 Q-2.8 -4.6 3.6 -2.8 Q0 0 1.8 5.6 Q-3.6 5.6 -5.6 1.8 Z" fill={P.bubblegum} />
        <circle cx="-3.6" cy="-4" r="2" fill={P.white} />
      </g>
      <path d="M10 153 L5 148 M18 150 L16 143" stroke={P.ink} strokeWidth="2.5" strokeLinecap="round" />
    </Frame>
  );
}

function Grapes({ x, y, rotate = 0 }: { x: number; y: number; rotate?: number }) {
  const g: [number, number][] = [[-7, -6], [7, -6], [0, 0], [-8, 7], [8, 7], [0, 13], [0, -12]];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d="M0 -18 Q2 -26 8 -28" fill="none" stroke={P.woodDeep} strokeWidth="4" strokeLinecap="round" />
      <path d="M2 -22 Q12 -28 14 -20 Q8 -16 2 -22 Z" fill={P.lime} {...ink} strokeWidth={2.5} />
      {g.map(([gx, gy]) => (
        <g key={`${gx}${gy}`}>
          <circle cx={gx} cy={gy} r="7" fill={P.plum500} {...ink} strokeWidth={3} />
          <circle cx={gx - 2.4} cy={gy - 2.4} r="1.8" fill={P.plum300} />
        </g>
      ))}
    </g>
  );
}

const FF_COVER = { deco: { x: 139, y: 276, unit: 1.1 }, mila: { x: 232, y: 262, unit: 0.85 } };

function CoverKid({ art, x, y, unit }: { art: LunchScene; x: number; y: number; unit: number }) {
  return <Figure model={LUNCH_KIDS[art.kid]} pose={art.pose} outfit={LUNCH_OUTFIT} expression={art.expression} x={x} y={y} height={200 * unit} />;
}

function ffBuntingY(x: number) {
  const [x0, cx, x1, y0, cy, y1] = x < 160 ? [-4, 80, 160, 10, 30, 18] : [160, 240, 324, 18, 6, 22];
  let lo = 0;
  let hi = 1;
  for (let k = 0; k < 24; k++) {
    const t = (lo + hi) / 2;
    if ((1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1 < x) lo = t;
    else hi = t;
  }
  const t = (lo + hi) / 2;
  return Math.round(((1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1) * 10) / 10;
}

export function FoodFightCover({ decorative, locale = DEFAULT_LOCALE }: CoverProps) {
  const [gx, gy] = solve(LUNCH_KIDS.deco.body, LUNCH_SCENES.coverDeco.pose).arms.far.grip;
  const throwGrip = { x: FF_COVER.deco.x + gx * FF_COVER.deco.unit, y: FF_COVER.deco.y + (gy - 12) * FF_COVER.deco.unit };
  const flags = [P.tomato, P.sun, P.mint, P.plum500, P.bubblegum, P.sky];
  return (
    <Frame decorative={decorative} bg={P.tangerine} label={COVER_ALT[locale]["food-fight"]}>
      <defs>
        <pattern id="ff-cover-cloth" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill={P.white} />
          <rect width="10" height="10" fill={P.tomato} />
          <rect x="10" y="10" width="10" height="10" fill={P.tomato} />
        </pattern>
      </defs>
      <Burst cx={150} cy={118} color={P.sun} count={18} />
      <circle cx="150" cy="118" r="70" fill={P.sunPale} opacity="0.45" />
      <path d="M-4 10 Q80 30 160 18 Q240 6 324 22" fill="none" stroke={P.ink} strokeWidth="2.5" />
      {Array.from({ length: 11 }, (_, i) => {
        const x = 6 + i * 30;
        const l = ffBuntingY(x - 11);
        const r = ffBuntingY(x + 11);
        return <path key={x} d={`M${x - 11} ${l} L${x + 11} ${r} L${x} ${(l + r) / 2 + 20} Z`} fill={flags[i % flags.length]} {...ink} strokeWidth={2.5} />;
      })}
      <path d="M268 50 L244 52 M264 64 L240 62" stroke={P.ink} strokeWidth="3.5" strokeLinecap="round" />
      <Grapes x={212} y={46} rotate={-30} />
      <g transform="translate(36 132) rotate(-18)">
        <path d="M-10 -10 Q-22 -4 -20 6 M-6 -16 Q-20 -14 -24 -6" fill="none" stroke={P.ink} strokeWidth="3" strokeLinecap="round" />
      </g>
      <CoverKid art={LUNCH_SCENES.coverDeco} x={FF_COVER.deco.x} y={FF_COVER.deco.y} unit={FF_COVER.deco.unit} />
      <path d={`M${throwGrip.x - 22} ${throwGrip.y - 22} Q${throwGrip.x - 30} ${throwGrip.y - 4} ${throwGrip.x - 24} ${throwGrip.y + 14} M${throwGrip.x - 34} ${throwGrip.y - 14} Q${throwGrip.x - 40} ${throwGrip.y} ${throwGrip.x - 34} ${throwGrip.y + 10}`} fill="none" stroke={P.ink} strokeWidth="3.5" strokeLinecap="round" />
      <CoverKid art={LUNCH_SCENES.coverMila} x={FF_COVER.mila.x} y={FF_COVER.mila.y} unit={FF_COVER.mila.unit} />
      <rect x="-6" y="194" width="332" height="50" fill="url(#ff-cover-cloth)" />
      <rect x="-6" y="194" width="332" height="10" fill={P.ink} opacity="0.18" />
      <rect x="-6" y="188" width="332" height="10" rx="3" fill="#e8b46a" {...ink} strokeWidth={4} />
      <path d="M4 191 L316 191" stroke={P.sunPale} strokeWidth="2.5" strokeLinecap="round" />
      <g transform="translate(184 189) rotate(10)">
        <rect x="-11" y="-30" width="22" height="30" rx="2.5" fill={P.sky} {...ink} strokeWidth={3.5} />
        <circle cx="0" cy="-14" r="6" fill={P.tangerine} stroke={P.ink} strokeWidth="2.5" />
        <path d="M-4 -30 L-2 -42 L6 -44" fill="none" stroke={P.tomato} strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <g transform="translate(24 184)">
        <path d="M-12 4 Q-14 -10 0 -12 Q14 -10 12 4 Z" fill={P.tomato} {...ink} strokeWidth={3} />
        <path d="M0 -12 Q1 -18 5 -20" fill="none" stroke={P.woodDeep} strokeWidth="3" strokeLinecap="round" />
        <path d="M-6 -6 Q-4 -9 -1 -9" fill="none" stroke={P.white} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </Frame>
  );
}

export function OperationRecessCover({ decorative, locale = DEFAULT_LOCALE }: CoverProps) {
  return (
    <Frame decorative={decorative} bg="#f3e6c4" label={COVER_ALT[locale]["operation-recess"]}>
      <OperationRecessCoverArt locale={locale} />
    </Frame>
  );
}

export function PajamaWarCover({ decorative, locale = DEFAULT_LOCALE }: CoverProps) {
  return (
    <Frame decorative={decorative} bg="#5b3f9c" label={COVER_ALT[locale]["pajama-war"]}>
      <PajamaWarCoverArt locale={locale} />
    </Frame>
  );
}

export function OffAirVacationCover({ decorative, locale = DEFAULT_LOCALE }: CoverProps) {
  return (
    <Frame decorative={decorative} bg="#5cb9f0" label={COVER_ALT[locale]["off-air-vacation"]}>
      <OffAirVacationCoverArt />
    </Frame>
  );
}

export function DownhillDerbyCover({ decorative, locale = DEFAULT_LOCALE }: CoverProps) {
  return (
    <Frame decorative={decorative} bg="#8fd4f7" label={COVER_ALT[locale]["downhill-derby"]}>
      <DownhillDerbyCoverArt />
    </Frame>
  );
}

export function PastBedtimeCover({ decorative, locale = DEFAULT_LOCALE }: CoverProps) {
  return (
    <Frame decorative={decorative} bg="#241e45" label={COVER_ALT[locale]["past-bedtime"]}>
      <PastBedtimeCoverArt />
    </Frame>
  );
}

export function TalentShowCover({ decorative, locale = DEFAULT_LOCALE }: CoverProps) {
  return (
    <Frame decorative={decorative} bg={P.plum900} label={COVER_ALT[locale]["talent-show"]}>
      <TalentShowCoverArt />
    </Frame>
  );
}

export const COVERS: Record<string, (props: CoverProps) => React.JSX.Element> = {
  "dead-end-street": DeadEndStreetCover,
  "bad-ideas-lab": BadIdeasLabCover,
  "food-fight": FoodFightCover,
  "pajama-war": PajamaWarCover,
  "operation-recess": OperationRecessCover,
  "off-air-vacation": OffAirVacationCover,
  "downhill-derby": DownhillDerbyCover,
  "past-bedtime": PastBedtimeCover,
  "talent-show": TalentShowCover,
};

export function GameCover({ slug, decorative, locale }: { slug: string } & CoverProps) {
  const Cover = COVERS[slug];
  return Cover ? <Cover decorative={decorative} locale={locale} /> : null;
}
