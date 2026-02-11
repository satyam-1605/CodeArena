import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines class names using clsx and tailwind-merge
 * This is the utility function used by shadcn/ui components
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
