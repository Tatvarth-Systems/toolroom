/**
 * Muted tints used to tell categories apart at a glance (icon chips only).
 * Full class strings live here so Tailwind can see them.
 */
export const toneClasses = {
  orange: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  lime: "bg-lime-500/10 text-lime-700 dark:text-lime-300",
  emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  teal: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
  sky: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  indigo: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  violet: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  fuchsia: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300",
  rose: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  stone: "bg-stone-500/10 text-stone-700 dark:text-stone-300",
} as const;

export type Tone = keyof typeof toneClasses;
