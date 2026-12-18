"use client";

import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, type SelectOption } from "@/components/ui/select";

/** One row of filters above a table. Every control in it is 36px tall. */
export function FilterBar({ children, onReset }: { children: ReactNode; onReset?: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {children}
      {onReset && (
        <Button variant="ghost" onClick={onReset} className="px-3">
          Reset
        </Button>
      )}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <div className="relative min-w-60 flex-1">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-500" />
      <Input type="search" aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="pl-9" />
    </div>
  );
}

const ALL = "all";

/** A dropdown whose first option means "no filter". It names itself, so it needs no separate label. */
export function FilterSelect({
  allLabel,
  value,
  onChange,
  options,
}: {
  /** "All teams" */
  allLabel: string;
  value?: string;
  onChange: (value?: string) => void;
  options: SelectOption[];
}) {
  return (
    <Select
      label={allLabel}
      value={value ?? ALL}
      onValueChange={(v) => onChange(v === ALL ? undefined : v)}
      options={[{ value: ALL, label: allLabel }, ...options]}
      className="w-44"
    />
  );
}
