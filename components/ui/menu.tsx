"use client";

import { MoreHorizontal } from "lucide-react";
import { DropdownMenu as Primitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface MenuAction {
  label: string;
  onSelect: () => void;
  /** Puts the item last, in red, after a divider. */
  danger?: boolean;
  disabled?: boolean;
}

/** The "more actions" menu on a row or a panel header. `label` names the record it acts on. */
export function ActionMenu({ label, actions }: { label: string; actions: MenuAction[] }) {
  const ordered = [...actions.filter((a) => !a.danger), ...actions.filter((a) => a.danger)];
  return (
    <Primitive.Root>
      <Primitive.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label={`More actions for ${label}`}>
          <MoreHorizontal />
        </Button>
      </Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          align="end"
          sideOffset={4}
          className="z-50 w-48 rounded-md border border-gray-200 bg-white p-1 shadow-popover data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          {ordered.map((action, i) => (
            <div key={action.label}>
              {action.danger && i > 0 && !ordered[i - 1].danger && <Primitive.Separator className="-mx-1 my-1 h-px bg-gray-200" />}
              <Primitive.Item
                disabled={action.disabled}
                onSelect={action.onSelect}
                className={cn(
                  "flex h-8 cursor-default items-center rounded-sm px-2 text-body outline-hidden select-none data-disabled:opacity-50 data-highlighted:bg-gray-100",
                  action.danger ? "text-red-700" : "text-gray-900",
                )}
              >
                {action.label}
              </Primitive.Item>
            </div>
          ))}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
