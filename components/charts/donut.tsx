"use client";

import { cn } from "@/lib/utils";

export interface Slice {
  key: string;
  label: string;
  value: number;
  color: string;
}

const OUTER = 96;
const INNER = 62;
const ROUND = 8;
const GAP = 3;

/** One slice, inset by half its stroke. The stroke has the slice's own colour and round joins, which softens the corners. */
function slicePath(from: number, to: number) {
  const outer = OUTER - ROUND / 2;
  const inner = INNER + ROUND / 2;
  const pad = (GAP + ROUND) / 2;
  const point = (r: number, t: number) => `${(r * Math.cos(t)).toFixed(3)} ${(r * Math.sin(t)).toFixed(3)}`;
  // A very thin slice keeps a sliver of angle rather than folding over itself.
  const edge = (r: number) => Math.min(pad / r, (to - from) / 2 - 0.01);
  const large = (r: number) => (to - from - 2 * edge(r) > Math.PI ? 1 : 0);
  return `M${point(outer, from + edge(outer))}A${outer} ${outer} 0 ${large(outer)} 1 ${point(outer, to - edge(outer))}L${point(inner, to - edge(inner))}A${inner} ${inner} 0 ${large(inner)} 0 ${point(inner, from + edge(inner))}Z`;
}

/**
 * A donut with its key, drawn for the navy panel (bg-blue-700). Selecting a slice, or its row in the key,
 * puts its figure in the middle; show the matching records beside it. At most one per screen.
 */
export function Donut({ label, slices, selected, onSelect }: { label: string; slices: Slice[]; selected: number; onSelect: (index: number) => void }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const filled = slices.filter((s) => s.value > 0);
  const angle = (n: number) => (n / total) * 2 * Math.PI - Math.PI / 2;
  const startOf = (index: number) => slices.slice(0, index).reduce((sum, s) => sum + s.value, 0);
  const active = slices[selected];

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-7">
      <div className="relative w-56 shrink-0">
        {/* The key carries the same values and the keyboard path, so the drawing is hidden from assistive tech. */}
        <svg viewBox="-104 -104 208 208" aria-hidden className="block w-full overflow-visible">
          {filled.length <= 1 ? (
            <circle r={(OUTER + INNER) / 2} fill="none" strokeWidth={OUTER - INNER} stroke={filled[0]?.color ?? "rgb(255 255 255 / 0.12)"} />
          ) : (
            slices.map((s, i) => {
              if (!s.value) return null;
              const from = angle(startOf(i));
              const to = angle(startOf(i) + s.value);
              const mid = (from + to) / 2;
              return (
                <path
                  key={s.key}
                  d={slicePath(from, to)}
                  fill={s.color}
                  stroke={s.color}
                  strokeWidth={ROUND}
                  strokeLinejoin="round"
                  onClick={() => onSelect(i)}
                  className="cursor-pointer transition-transform duration-200 hover:brightness-110"
                  style={{ transform: i === selected ? `translate(${(Math.cos(mid) * 7).toFixed(2)}px, ${(Math.sin(mid) * 7).toFixed(2)}px)` : undefined }}
                />
              );
            })
          )}
        </svg>
        <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5">
          <span className="text-display font-semibold text-white">{active.value}</span>
          <span className="text-body text-blue-200">{active.label}</span>
        </div>
      </div>
      <div role="group" aria-label={label} className="flex w-full min-w-0 flex-1 flex-col gap-1">
        {slices.map((s, i) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={i === selected}
            onClick={() => onSelect(i)}
            className={cn(
              "flex h-10 items-center gap-2.5 rounded-lg px-3 text-left text-sm transition-colors focus-visible:outline-white",
              i === selected ? "bg-white/15 text-white" : "text-blue-100 hover:bg-white/10",
            )}
          >
            <span aria-hidden className="size-2.5 shrink-0 rounded-mark" style={{ background: s.color }} />
            <span className="flex-1 whitespace-nowrap">{s.label}</span>
            <span className="text-lg font-semibold text-white tabular-nums">{s.value}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
