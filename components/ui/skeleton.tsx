import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Loading placeholder. Give it the size of what will replace it, so nothing jumps when the data arrives. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return <div aria-hidden className={cn("animate-pulse rounded-md bg-gray-100", className)} {...props} />;
}
