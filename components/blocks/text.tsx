import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, UserRound } from "lucide-react";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export type Tone = "red" | "amber" | "green" | "blue" | "gray";

const DOT: Record<Tone, string> = {
  red: "bg-red-600",
  amber: "bg-amber-600",
  green: "bg-green-600",
  blue: "bg-blue-500",
  gray: "bg-gray-300",
};

/**
 * Status as a dot and a word. Not a filled pill: a column of pills turns a table into confetti and hides the
 * one row that matters. Use gray unless the state needs action (red, amber) or is finished (green).
 */
export function Status({ tone = "gray", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5 text-xs text-gray-700", className)}>
      <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", DOT[tone])} />
      <span className="truncate">{children}</span>
    </span>
  );
}

/** A date in a register column: mono and tabular, so a column of dates reads like a ledger. */
export function DateText({ iso, className }: { iso?: string; className?: string }) {
  return <span className={cn("font-mono text-xs whitespace-nowrap tabular-nums", className)}>{formatDate(iso)}</span>;
}

/** The count after a label in tabs and toggles. It takes the label's colour. */
export function Count({ value }: { value: number }) {
  return <span className="font-mono text-xs font-normal tabular-nums">{value}</span>;
}

/** A person is always an icon and a full name, never bare initials. */
export function Person({ name }: { name?: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 text-xs">
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-600">
        <UserRound className="size-3" />
      </span>
      <span className={cn("truncate", !name && "text-gray-500")}>{name ?? "Unassigned"}</span>
    </span>
  );
}

/** "View all" in a card header. */
export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 rounded-xs text-xs whitespace-nowrap text-gray-500 transition-colors hover:text-gray-900">
      {children} <ArrowRight className="size-3.5" />
    </Link>
  );
}
