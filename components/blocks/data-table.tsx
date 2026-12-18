"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import { EmptyState } from "@/components/blocks/feedback";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface Column<Row> {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  /** Makes the column sortable. Return the raw value, such as the ISO date, not the formatted text. */
  sortBy?: (row: Row) => string | number;
  /** A CSS width. Leave exactly one column without a width, so it takes the remaining space. */
  width?: string;
  /** Numbers align right. */
  align?: "left" | "right";
}

interface DataTableProps<Row> {
  /** Names the table for screen readers. */
  label: string;
  columns: Column<Row>[];
  rows: Row[];
  rowId: (row: Row) => string;
  /** Plural noun for the footer: "vendors". */
  noun: string;
  empty: { title: string; hint?: string; action?: ReactNode };
  /** Below this width the table scrolls sideways inside its card instead of squashing. */
  minWidth?: number;
  pageSize?: number;
  initialSort?: { key: string; desc?: boolean };
  selectedId?: string;
  /** Wraps the table in its own bordered card. Turn off when it already sits inside a Card. */
  framed?: boolean;
}

/** The one table. 36px header, 56px rows, hairline dividers, no zebra stripes and no vertical lines. */
export function DataTable<Row>({
  label,
  columns,
  rows,
  rowId,
  noun,
  empty,
  minWidth = 880,
  pageSize = 10,
  initialSort,
  selectedId,
  framed = true,
}: DataTableProps<Row>) {
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(0);

  const sortBy = columns.find((c) => c.key === sort?.key)?.sortBy;
  const sorted = sortBy
    ? [...rows].sort((a, b) => {
        const x = sortBy(a);
        const y = sortBy(b);
        const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
        return sort?.desc ? -order : order;
      })
    : rows;

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages - 1);
  const start = current * pageSize;
  const shown = sorted.slice(start, start + pageSize);

  if (!rows.length) {
    return (
      <div className={cn(framed && "rounded-xl border border-gray-200")}>
        <EmptyState {...empty} />
      </div>
    );
  }

  const edge = "px-3 first:pl-5 last:pr-5";
  return (
    <div className={cn("min-w-0 bg-white", framed && "overflow-hidden rounded-xl border border-gray-200")}>
      <div className="overflow-x-auto">
        <table aria-label={label} className="w-full table-fixed text-xs" style={{ minWidth }}>
          <colgroup>
            {columns.map((c) => (
              <col key={c.key} style={{ width: c.width }} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b border-gray-200">
              {columns.map((c) => {
                const active = sort?.key === c.key;
                const Icon = !active ? ChevronsUpDown : sort?.desc ? ArrowDown : ArrowUp;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={active ? (sort?.desc ? "descending" : "ascending") : undefined}
                    className={cn("h-9 font-normal whitespace-nowrap text-gray-500", edge, c.align === "right" ? "text-right" : "text-left")}
                  >
                    {c.sortBy ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSort({ key: c.key, desc: active ? !sort?.desc : false });
                          setPage(0);
                        }}
                        className={cn("inline-flex items-center gap-1 rounded-xs transition-colors hover:text-gray-900", active && "text-gray-900")}
                      >
                        {c.header}
                        <Icon className="size-3" />
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {shown.map((row) => {
              const id = rowId(row);
              return (
                <tr key={id} className={cn("h-14 transition-colors hover:bg-gray-50", id === selectedId && "bg-blue-50/60 hover:bg-blue-50/60")}>
                  {columns.map((c) => (
                    <td key={c.key} className={cn("py-2 align-middle", edge, c.align === "right" && "text-right tabular-nums")}>
                      {c.cell(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-gray-200 px-5 py-2 text-xs text-gray-500">
          <span className="tabular-nums">
            {start + 1} to {start + shown.length} of {sorted.length} {noun}
          </span>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}>
              <ChevronLeft />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Next page" disabled={current === pages - 1} onClick={() => setPage(current + 1)}>
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** First cell of a record: the name opens it, one quiet line underneath says what it is. */
export function TitleCell({ title, sub, onOpen }: { title: string; sub?: ReactNode; onOpen: () => void }) {
  return (
    <div className="min-w-0">
      <button
        type="button"
        data-opens-panel
        onClick={onOpen}
        title={title}
        className="block max-w-full truncate rounded-xs text-left text-body font-medium text-gray-900 transition-colors hover:text-blue-700 hover:underline"
      >
        {title}
      </button>
      {sub && <div className="truncate text-xs text-gray-500">{sub}</div>}
    </div>
  );
}
