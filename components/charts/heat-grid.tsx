"use client";

import Link from "next/link";
import { CONTEXT, MAGNITUDE } from "@/components/charts/palette";
import { TipLayer, useTip } from "@/components/charts/tip";
import { cn } from "@/lib/utils";

export interface HeatColumn {
  key: string;
  label: string;
  /** Reads after the number: "open reviews". */
  noun: string;
  href: string;
  /** Counts that are context and not work: set apart and shaded in grey. */
  context?: boolean;
}

/** Two categories against each other. Shade compares rows within one column, so columns can differ in scale. */
export function HeatGrid({ rows, columns, value }: { rows: { id: string; label: string }[]; columns: HeatColumn[]; value: (row: string, column: string) => number }) {
  const { boxRef, tip, show, hide } = useTip();
  const max = Object.fromEntries(columns.map((c) => [c.key, Math.max(0, ...rows.map((r) => value(r.id, c.key)))]));
  const hasContext = columns.some((c) => c.context);

  return (
    <div ref={boxRef} className="relative min-w-[460px]" onPointerLeave={hide}>
      <table className="w-full table-fixed border-separate border-spacing-1">
        <thead>
          <tr>
            <th className="w-32" />
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn("pb-1 text-center text-xs font-normal text-gray-600", c.context && "pl-2")}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <th scope="row" className="truncate pr-2 text-left text-body font-normal text-gray-700">
                {r.label}
              </th>
              {columns.map((c) => {
                const n = value(r.id, c.key);
                const ramp = c.context ? CONTEXT : MAGNITUDE;
                const step = n > 0 ? Math.ceil((n / max[c.key]) * ramp.length) - 1 : -1;
                const body = (
                  <>
                    <span className="font-semibold tabular-nums">{n}</span>{" "}
                    <span className="text-gray-300">
                      {c.noun} · {r.label}
                    </span>
                  </>
                );
                return (
                  <td key={c.key} className={cn("p-0", c.context && "pl-2")}>
                    <Link
                      href={c.href}
                      aria-label={`${r.label}: ${n} ${c.noun}`}
                      onPointerEnter={(e) => show(e.currentTarget, body)}
                      onFocus={(e) => show(e.currentTarget, body)}
                      onBlur={hide}
                      className={cn(
                        "flex h-10 items-center justify-center rounded-md text-body font-medium tabular-nums transition-shadow hover:ring-2 hover:ring-gray-900/10",
                        step < 0 ? "bg-gray-50 text-gray-500" : step === ramp.length - 1 ? "text-white" : "text-gray-900",
                      )}
                      style={step < 0 ? undefined : { background: ramp[step] }}
                    >
                      {n}
                    </Link>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-2 flex items-center gap-2 px-1 text-xs text-gray-500">
        <span>Fewer</span>
        <span aria-hidden className="flex gap-0.5">
          {MAGNITUDE.map((color) => (
            <span key={color} className="h-2.5 w-5" style={{ background: color }} />
          ))}
        </span>
        <span>More</span>
        <span className="ml-auto text-right">Shading compares rows within each column{hasContext && "; grey is context, not open work"}</span>
      </div>
      <TipLayer tip={tip} />
    </div>
  );
}
