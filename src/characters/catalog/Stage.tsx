import type React from "react";
import { Figure } from "../canon/Figure";
import type { CharacterModel, Expression, FrameName, Pose } from "../canon/types";
import { FRAMES, GUIDES } from "../canon/units";

export type Look = { guides: boolean; overlay: boolean; silhouette: boolean; mask: boolean; outfit: string; expression: Expression };

export function Guides({ x, w, compact = false }: { x: number; w: number; compact?: boolean }) {
  return (
    <g>
      {GUIDES.map((g) => (
        <g key={g.y}>
          <line x1={x} x2={x + w} y1={g.y} y2={g.y} stroke={g.y === 0 ? "#1d1830" : "#e0337a"} strokeWidth={g.y === 0 ? 1.2 : 0.6} strokeDasharray={g.y === 0 ? undefined : "3 3"} opacity={g.y === 0 ? 0.8 : 0.55} />
          {!compact && (
            <text x={x + 2} y={g.y - 2} fontSize={6} fill="#e0337a" opacity={0.8}>
              {g.label}
            </text>
          )}
        </g>
      ))}
      {Array.from({ length: 9 }, (_, i) => -i * 25).map((y) => (
        <line key={y} x1={x} x2={x + 5} y1={y} y2={y} stroke="#1d1830" strokeWidth={0.6} opacity={0.5} />
      ))}
    </g>
  );
}

export function Stage({ model, pose, look, frame, height = 260, children, label }: { model: CharacterModel; pose: Pose; look: Look; frame?: FrameName; height?: number; children?: React.ReactNode; label?: string }) {
  const f = FRAMES[frame ?? pose.frame ?? "standard"];
  const width = (height * f.w) / f.h;
  return (
    <figure className="flex flex-col items-center gap-1" data-pose={pose.id}>
      <svg viewBox={`${f.x} ${f.y} ${f.w} ${f.h}`} width={width} height={height} className="rounded-md border border-plum-300/50 bg-white" role="img" aria-label={label ?? pose.label}>
        {f.y + f.h > 0 && <rect x={f.x} y={0} width={f.w} height={f.y + f.h} fill="#efe7d6" />}
        {look.guides && <Guides x={f.x} w={f.w} compact={height < 200} />}
        {pose.contact.kind === "seat" && <rect x={-46} y={pose.contact.y} width={58} height={-pose.contact.y} rx={2} fill="#c79a6b" stroke="#1d1830" strokeWidth={2} opacity={0.85} />}
        {children}
        <g style={look.silhouette ? { filter: "brightness(0)" } : undefined}>
          <Figure model={model} pose={pose} outfit={look.outfit} expression={look.expression} maskFace={look.mask} overlay={look.overlay && !look.silhouette} />
        </g>
      </svg>
      {label !== "" && <figcaption className="text-xs text-ink">{label ?? pose.label}</figcaption>}
    </figure>
  );
}
