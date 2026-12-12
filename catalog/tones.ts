/**
 * Category tints. The UI is monochrome; a tone only tints an icon glyph or a
 * small dot, so categories stay distinguishable without coloured blocks.
 * Full class strings live here so Tailwind can see them.
 */
export const toneClasses = {
  orange: "text-orange-600 dark:text-orange-400",
  amber: "text-amber-600 dark:text-amber-400",
  lime: "text-lime-700 dark:text-lime-400",
  emerald: "text-emerald-600 dark:text-emerald-400",
  teal: "text-teal-600 dark:text-teal-400",
  sky: "text-sky-600 dark:text-sky-400",
  indigo: "text-indigo-600 dark:text-indigo-400",
  violet: "text-violet-600 dark:text-violet-400",
  fuchsia: "text-fuchsia-600 dark:text-fuchsia-400",
  rose: "text-rose-600 dark:text-rose-400",
  stone: "text-stone-600 dark:text-stone-400",
} as const;

/** Background fills for the small category dots in search results and chips. */
export const toneDotClasses = {
  orange: "bg-orange-500",
  amber: "bg-amber-500",
  lime: "bg-lime-500",
  emerald: "bg-emerald-500",
  teal: "bg-teal-500",
  sky: "bg-sky-500",
  indigo: "bg-indigo-500",
  violet: "bg-violet-500",
  fuchsia: "bg-fuchsia-500",
  rose: "bg-rose-500",
  stone: "bg-stone-500",
} as const satisfies Record<keyof typeof toneClasses, string>;

export type Tone = keyof typeof toneClasses;
