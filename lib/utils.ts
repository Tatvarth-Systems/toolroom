import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merges conditional class names and resolves conflicting Tailwind utilities in favor of the last one. */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
