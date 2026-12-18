"use client";

import type { ComponentProps } from "react";
import { Check } from "lucide-react";
import { Checkbox as Primitive } from "radix-ui";
import { cn } from "@/lib/utils";

export function Checkbox({ className, ...props }: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-xs border border-gray-400 bg-white transition-colors disabled:opacity-50 data-[state=checked]:border-blue-700 data-[state=checked]:bg-blue-700 data-[state=checked]:text-white",
        className,
      )}
      {...props}
    >
      <Primitive.Indicator>
        <Check className="size-3" />
      </Primitive.Indicator>
    </Primitive.Root>
  );
}
