"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";

/**
 * Where a record is read and worked on, without leaving the list. It floats over the page so the page never
 * shifts, and the list stays usable: opening another record swaps the content. Esc or a click elsewhere closes it.
 * Anything marked `data-opens-panel` (TitleCell already is) swaps instead of closing.
 */
export function SidePanel({
  open,
  onClose,
  title,
  meta,
  actions,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  /** One line under the title: type, status, reference. */
  meta?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()} modal={false}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          // Focus the panel itself, so a screen reader announces it and no button looks pre-selected.
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus();
          }}
          onInteractOutside={(e) => {
            if ((e.target as Element).closest("[data-opens-panel], [role=dialog], [role=menu]")) e.preventDefault();
          }}
          className="fixed inset-y-0 right-0 z-40 flex w-full max-w-[560px] flex-col border-l border-gray-200 bg-white shadow-panel outline-hidden data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-right-8"
        >
          <header className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-5">
            <div className="min-w-0">
              <Dialog.Title className="text-lg font-medium text-balance">{title}</Dialog.Title>
              {meta && <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">{meta}</div>}
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {actions}
              <Dialog.Close asChild>
                <Button variant="ghost" size="icon" aria-label="Close panel">
                  <X />
                </Button>
              </Dialog.Close>
            </div>
          </header>
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 py-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function PanelSection({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Key facts about a record: label above value, two columns. */
export function Facts({ items }: { items: { label: string; value: ReactNode; wide?: boolean }[] }) {
  return (
    <dl className="grid grid-cols-2 content-start gap-x-5 gap-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
      {items.map((item) => (
        <div key={item.label} className={item.wide ? "col-span-2" : undefined}>
          <dt className="text-xs text-gray-500">{item.label}</dt>
          <dd className="mt-1 text-body">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
