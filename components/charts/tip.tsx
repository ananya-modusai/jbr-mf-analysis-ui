"use client";

import { useRef, useState, type ReactNode } from "react";

interface Tip {
  x: number;
  y: number;
  body: ReactNode;
}

/** One tooltip per chart, positioned inside the chart's own relative box. */
export function useTip() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip>();
  const show = (target: Element, body: ReactNode) => {
    const box = boxRef.current?.getBoundingClientRect();
    if (!box) return;
    const rect = target.getBoundingClientRect();
    setTip({ x: rect.left - box.left + rect.width / 2, y: rect.top - box.top, body });
  };
  return { boxRef, tip, show, hide: () => setTip(undefined) };
}

export function TipLayer({ tip }: { tip?: Tip }) {
  if (!tip) return null;
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-lg bg-gray-900 px-3 py-2 text-xs whitespace-nowrap text-white shadow-tooltip"
      style={{ left: tip.x, top: tip.y - 8 }}
    >
      {tip.body}
    </div>
  );
}

/** The value leads and the name follows, keyed by a short stroke of the mark's colour. */
export function TipRow({ color, value, label }: { color: string; value: number | string; label: string }) {
  return (
    <div className="flex items-center gap-2 leading-5">
      <span className="h-0.5 w-3 rounded-full" style={{ background: color }} />
      <span className="font-semibold tabular-nums">{value}</span>
      <span className="text-gray-300">{label}</span>
    </div>
  );
}
