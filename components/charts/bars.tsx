"use client";

import Link from "next/link";
import { Legend } from "@/components/charts/split-bar";
import { TipLayer, TipRow, useTip } from "@/components/charts/tip";

export interface Series {
  key: string;
  label: string;
  color: string;
}

interface BarDatum {
  label: string;
  /** One value per series, keyed by Series.key. */
  values: Record<string, number>;
  href?: string;
}

interface ChartProps {
  /** Says what is counted, for screen readers: "findings". */
  noun: string;
  /** One or two series. With more, use a table. */
  series: Series[];
  data: BarDatum[];
}

const totalOf = (d: BarDatum, series: Series[]) => series.reduce((sum, s) => sum + (d.values[s.key] ?? 0), 0);
const spoken = (d: BarDatum, series: Series[], noun: string) => `${d.label}: ${totalOf(d, series)} ${noun}, ${series.map((s) => `${d.values[s.key] ?? 0} ${s.label.toLowerCase()}`).join(", ")}`;

function TipBody({ datum, series }: { datum: BarDatum; series: Series[] }) {
  return (
    <>
      <div className="mb-1 font-medium">{datum.label}</div>
      {series.map((s) => (
        <TipRow key={s.key} color={s.color} value={datum.values[s.key] ?? 0} label={s.label} />
      ))}
    </>
  );
}

/** Categories from most to least. Sort the data first; show at most eight and say how many there are in total. */
export function RankedBars({ noun, series, data }: ChartProps) {
  const { boxRef, tip, show, hide } = useTip();
  const max = Math.max(1, ...data.map((d) => totalOf(d, series)));
  return (
    <div className="flex flex-col gap-3">
      {series.length > 1 && <Legend items={series} />}
      <div ref={boxRef} className="relative -mx-1 flex flex-col gap-1" onPointerLeave={hide}>
        {data.map((d) => {
          const total = totalOf(d, series);
          const shown = series.filter((s) => (d.values[s.key] ?? 0) > 0);
          const events = {
            "aria-label": spoken(d, series, noun),
            onPointerEnter: (e: React.PointerEvent) => show(e.currentTarget.querySelector("[data-bar]") ?? e.currentTarget, <TipBody datum={d} series={series} />),
            onFocus: (e: React.FocusEvent) => show(e.currentTarget, <TipBody datum={d} series={series} />),
            onBlur: hide,
            className: "grid h-9 grid-cols-[minmax(0,9rem)_1fr] items-center gap-3 rounded-md px-1 transition-colors hover:bg-gray-50 sm:grid-cols-[minmax(0,13rem)_1fr]",
          };
          const content = (
            <>
              <span className="truncate text-body text-gray-700" title={d.label}>
                {d.label}
              </span>
              <span className="flex items-center gap-2">
                <span data-bar className="flex h-3 gap-0.5 overflow-hidden rounded-r-xs" style={{ width: `${(total / max) * 88}%` }}>
                  {shown.map((s) => (
                    <span key={s.key} style={{ flex: `${d.values[s.key]} 0 0`, background: s.color }} />
                  ))}
                </span>
                <span className="text-xs font-medium tabular-nums">{total}</span>
              </span>
            </>
          );
          return d.href ? (
            <Link key={d.label} href={d.href} {...events}>
              {content}
            </Link>
          ) : (
            <div key={d.label} role="img" {...events}>
              {content}
            </div>
          );
        })}
        <TipLayer tip={tip} />
      </div>
    </div>
  );
}

/** Counts over time, one column per period, oldest on the left. Include periods with zero so gaps are honest. */
export function Columns({ noun, series, data, height = 160 }: ChartProps & { height?: number }) {
  const { boxRef, tip, show, hide } = useTip();
  const max = Math.max(1, ...data.map((d) => totalOf(d, series)));
  return (
    <div className="flex flex-col gap-3">
      {series.length > 1 && <Legend items={series} />}
      <div ref={boxRef} className="relative" onPointerLeave={hide}>
        <div className="flex items-end border-b border-gray-300" style={{ height }}>
          {data.map((d) => {
            const total = totalOf(d, series);
            return (
              <div
                key={d.label}
                role="img"
                tabIndex={0}
                aria-label={spoken(d, series, noun)}
                onPointerEnter={(e) => show(e.currentTarget.querySelector("[data-bar]") ?? e.currentTarget, <TipBody datum={d} series={series} />)}
                onFocus={(e) => show(e.currentTarget.querySelector("[data-bar]") ?? e.currentTarget, <TipBody datum={d} series={series} />)}
                onBlur={hide}
                className="flex h-full flex-1 flex-col items-center justify-end rounded-t-sm transition-colors hover:bg-gray-50"
              >
                <span className="mb-1 text-axis text-gray-600 tabular-nums">{total}</span>
                <span data-bar className="flex w-6 max-w-[70%] flex-col gap-0.5 overflow-hidden rounded-t-xs" style={{ height: `${(total / max) * 82}%` }}>
                  {[...series].reverse().map((s) => ((d.values[s.key] ?? 0) > 0 ? <span key={s.key} style={{ flex: `${d.values[s.key]} 0 0`, background: s.color }} /> : null))}
                </span>
              </div>
            );
          })}
        </div>
        <div aria-hidden className="flex pt-2">
          {data.map((d) => (
            <span key={d.label} className="flex-1 truncate text-center text-axis text-gray-500">
              {d.label}
            </span>
          ))}
        </div>
        <TipLayer tip={tip} />
      </div>
    </div>
  );
}
