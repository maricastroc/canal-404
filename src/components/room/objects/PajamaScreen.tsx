import { Head } from "@/components/art/PajamaWarArt";
import { Feather, Pillow } from "@/components/art/PajamaWarProps";
import { P } from "@/lib/palette";

const ART = "/assets/pajama-war";

function FestiveScreen() {
  return (
    <svg viewBox="0 0 294 246" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="294" height="246" fill="#e2b876" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={i * 42} width="21" height="110" fill="#efcb8e" opacity="0.6" />
      ))}
      <rect y="104" width="294" height="52" fill="#2f5a48" stroke={P.ink} strokeWidth="3" />
      <rect y="152" width="294" height="94" fill="#a5603c" />
      <path d="M0 152 L294 152" stroke={P.ink} strokeWidth="3.5" />
      <image href={`${ART}/xmas-tree.svg`} x="88" y="26" width="124" height="141" />
      <image href={`${ART}/xmas-star.svg`} x="139" y="20" width="22" height="24" />
      <g style={{ animation: "float 2.4s ease-in-out infinite" }}>
        <image href={`${ART}/gift-big.svg`} x="112" y="128" width="72" height="63" />
        <image href={`${ART}/bow-gold.svg`} x="124" y="110" width="48" height="30" />
      </g>
      <Feather x={186} y={64} rotate={-30} s={1.2} />
      <Head who="deco" x={14} y={76} size={88} face="angry" rotate={-6} />
      <Head who="mila" x={196} y={80} size={84} face="hurt" rotate={8} />
    </svg>
  );
}

export function PajamaScreen({ festive = false }: { festive?: boolean }) {
  if (festive) return <FestiveScreen />;
  return (
    <svg viewBox="0 0 294 246" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="294" height="246" fill="#5b3f9c" />
      <path d="M0 20 Q36 38 74 20 Q110 38 148 20 Q184 38 220 20 Q256 38 294 20" fill="none" stroke={P.ink} strokeWidth="2.5" />
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={12 + i * 25} cy={24 + Math.abs(Math.sin((i + 0.5) * 0.8)) * 9} r="4.5" fill={["#ffd36b", "#ff8fc4", "#8ff0d8"][i % 3]} stroke={P.ink} strokeWidth="1.5" />
      ))}
      <rect y="150" width="294" height="60" fill="#b8774a" />
      <path d="M0 150 L294 150" stroke={P.ink} strokeWidth="3.5" />
      <g style={{ animation: "float 2.4s ease-in-out infinite" }}>
        <Pillow x={148} y={96} w={52} rotate={-20} tint="#ffdcec" />
      </g>
      <Feather x={170} y={70} rotate={-30} s={1.2} />
      <Feather x={120} y={120} rotate={20} s={1.1} />
      <Head who="deco" x={20} y={66} size={92} face="angry" rotate={-6} />
      <Head who="mila" x={186} y={70} size={88} face="hurt" rotate={8} />
    </svg>
  );
}
