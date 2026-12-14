import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Our type scale (globals.css --text-*) is font size, not colour. Without this, «text-body-lg» removed «text-primary-foreground»
// and large buttons lost their text colour (found Dec 14).
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["hero", "display", "title-lg", "title", "body-lg", "body", "label", "caption"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
