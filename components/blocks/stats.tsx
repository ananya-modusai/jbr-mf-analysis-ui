import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SplitBar, type Part } from "@/components/charts/split-bar";

/**
 * The dashboard tile: one figure, the parts it is made of, and one line naming them. It opens the records
 * behind the figure. Pass `of` when the figure is a share of a whole, and the bar becomes a meter.
 */
export function StatusTile({ href, label, value, parts, of, line }: { href: string; label: string; value: number; parts: Part[]; of?: number; line: ReactNode }) {
  return (
    <Link href={href} className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-50">
      <span className="flex items-center justify-between gap-2 text-body text-gray-600">
        {label}
        <ArrowRight className="size-3.5 shrink-0 text-gray-400" />
      </span>
      <span className="text-figure font-semibold tabular-nums">{value.toLocaleString("en-IN")}</span>
      <span className="flex flex-col gap-2">
        <SplitBar label={label} parts={parts} of={of} />
        <span className="flex flex-wrap gap-x-3 text-xs text-gray-600">{line}</span>
      </span>
    </Link>
  );
}

/** Two to five plain figures above a list, in one hairline strip. No icons, no colour. */
export function StatStrip({ items }: { items: { label: string; value: string | number }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-gray-200 bg-gray-200 md:auto-cols-fr md:grid-flow-col md:grid-cols-none">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col gap-1 bg-white px-5 py-4">
          <dt className="truncate text-body text-gray-500">{item.label}</dt>
          <dd className="truncate text-2xl font-medium tabular-nums">{typeof item.value === "number" ? item.value.toLocaleString("en-IN") : item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
