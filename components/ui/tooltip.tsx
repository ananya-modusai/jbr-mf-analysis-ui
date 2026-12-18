"use client";

import type { ReactNode } from "react";
import { Tooltip as Primitive } from "radix-ui";

/** Adds detail to something already labelled. Never the only place a fact appears. */
export function Tooltip({ content, side = "top", children }: { content: ReactNode; side?: "top" | "right" | "bottom" | "left"; children: ReactNode }) {
  return (
    <Primitive.Provider delayDuration={200}>
      <Primitive.Root>
        <Primitive.Trigger asChild>{children}</Primitive.Trigger>
        <Primitive.Portal>
          <Primitive.Content side={side} sideOffset={8} className="z-60 max-w-xs rounded-lg bg-gray-900 px-3 py-2 text-xs text-white shadow-tooltip">
            {content}
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </Primitive.Provider>
  );
}
