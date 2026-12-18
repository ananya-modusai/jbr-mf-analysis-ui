import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Our own token names have to be registered here. Without this, tailwind-merge reads `text-body` as a
 * colour and silently drops it whenever a text colour follows.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["axis", "body", "figure", "display"],
      radius: ["mark"],
      shadow: ["tooltip", "popover", "panel"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
