/**
 * Category tints. Neutrals and the orange accent carry the UI; a tone tints a
 * category's icon tile, glyph or dot so categories stay distinguishable.
 * Full class strings live here so Tailwind can see them.
 */
export const toneClasses = {
  orange: "text-orange-600 dark:text-orange-400",
  amber: "text-amber-600 dark:text-amber-400",
  lime: "text-lime-700 dark:text-lime-400",
  emerald: "text-emerald-600 dark:text-emerald-400",
  teal: "text-teal-600 dark:text-teal-400",
  cyan: "text-cyan-600 dark:text-cyan-400",
  sky: "text-sky-600 dark:text-sky-400",
  indigo: "text-indigo-600 dark:text-indigo-400",
  violet: "text-violet-600 dark:text-violet-400",
  fuchsia: "text-fuchsia-600 dark:text-fuchsia-400",
  rose: "text-rose-600 dark:text-rose-400",
  stone: "text-stone-600 dark:text-stone-400",
} as const;

/** Tone colours for small text such as a category label; darker than the glyph tints so they pass WCAG AA. */
export const toneTextClasses = {
  orange: "text-orange-700 dark:text-orange-400",
  amber: "text-amber-700 dark:text-amber-400",
  lime: "text-lime-800 dark:text-lime-400",
  emerald: "text-emerald-700 dark:text-emerald-400",
  teal: "text-teal-700 dark:text-teal-400",
  cyan: "text-cyan-700 dark:text-cyan-400",
  sky: "text-sky-700 dark:text-sky-400",
  indigo: "text-indigo-700 dark:text-indigo-400",
  violet: "text-violet-700 dark:text-violet-400",
  fuchsia: "text-fuchsia-700 dark:text-fuchsia-400",
  rose: "text-rose-700 dark:text-rose-400",
  stone: "text-stone-700 dark:text-stone-400",
} as const satisfies Record<keyof typeof toneClasses, string>;

/** Soft tinted fills for icon tiles, so each category reads as its own colour at a glance. */
export const toneSoftClasses = {
  orange: "bg-orange-50 dark:bg-orange-950/50",
  amber: "bg-amber-50 dark:bg-amber-950/50",
  lime: "bg-lime-50 dark:bg-lime-950/50",
  emerald: "bg-emerald-50 dark:bg-emerald-950/50",
  teal: "bg-teal-50 dark:bg-teal-950/50",
  cyan: "bg-cyan-50 dark:bg-cyan-950/50",
  sky: "bg-sky-50 dark:bg-sky-950/50",
  indigo: "bg-indigo-50 dark:bg-indigo-950/50",
  violet: "bg-violet-50 dark:bg-violet-950/50",
  fuchsia: "bg-fuchsia-50 dark:bg-fuchsia-950/50",
  rose: "bg-rose-50 dark:bg-rose-950/50",
  stone: "bg-stone-100 dark:bg-stone-900",
} as const satisfies Record<keyof typeof toneClasses, string>;

/** Background fills for the small category dots in search results and chips. */
export const toneDotClasses = {
  orange: "bg-orange-500",
  amber: "bg-amber-500",
  lime: "bg-lime-500",
  emerald: "bg-emerald-500",
  teal: "bg-teal-500",
  cyan: "bg-cyan-500",
  sky: "bg-sky-500",
  indigo: "bg-indigo-500",
  violet: "bg-violet-500",
  fuchsia: "bg-fuchsia-500",
  rose: "bg-rose-500",
  stone: "bg-stone-500",
} as const satisfies Record<keyof typeof toneClasses, string>;

export type Tone = keyof typeof toneClasses;
