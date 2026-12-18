"use client";

import type { LucideIcon } from "lucide-react";
import { Count } from "@/components/blocks/text";
import { cn } from "@/lib/utils";

export interface TabItem<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: LucideIcon;
}

interface TabsProps<T extends string> {
  label: string;
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** Moves with the arrow keys, as screen reader users expect of tabs and radio groups. */
function moveFocus(e: React.KeyboardEvent<HTMLElement>) {
  const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (!step) return;
  const buttons = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("button")];
  const next = buttons[(buttons.indexOf(document.activeElement as HTMLButtonElement) + step + buttons.length) % buttons.length];
  next?.focus();
  next?.click();
  e.preventDefault();
}

/** Underline tabs: switch between different sets of content. Skip them when there is only one. */
export function Tabs<T extends string>({ label, items, value, onChange }: TabsProps<T>) {
  return (
    <div role="tablist" aria-label={label} onKeyDown={moveFocus} className="flex gap-6 overflow-x-auto overflow-y-hidden">
      {items.map(({ value: v, label: text, count, icon: Icon }) => {
        const active = v === value;
        return (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(v)}
            className={cn(
              "flex h-11 shrink-0 items-center gap-2 border-b-2 text-sm font-medium transition-colors focus-visible:-outline-offset-2",
              active ? "border-blue-700 text-gray-900" : "border-transparent text-gray-500 hover:text-gray-900",
            )}
          >
            {Icon && <Icon className="size-4 text-gray-500" />}
            {text}
            {count !== undefined && <Count value={count} />}
          </button>
        );
      })}
    </div>
  );
}

/** Segmented toggle: filter or re-view the same content. Two to five short options. */
export function Segmented<T extends string>({ label, items, value, onChange }: TabsProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={moveFocus} className="flex h-9 w-fit max-w-full overflow-x-auto rounded-lg bg-gray-100 p-1">
      {items.map(({ value: v, label: text, count }) => {
        const active = v === value;
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(v)}
            className={cn(
              "flex items-center gap-1.5 rounded-sm px-3 text-body font-medium whitespace-nowrap transition-colors focus-visible:-outline-offset-2",
              active ? "bg-white text-gray-900" : "text-gray-600 hover:text-gray-900",
            )}
          >
            {text}
            {count !== undefined && <Count value={count} />}
          </button>
        );
      })}
    </div>
  );
}
