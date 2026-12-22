"use client";

import { useState } from "react";

import { parseDay, todayIso, type DayNumber } from "@/lib/dates";
import { useHydrated } from "@/lib/use-hydrated";

/** Returns today on the visitor's calendar; undefined on the server, which can't know it. */
export const useToday = (): DayNumber | undefined => {
  const hydrated = useHydrated();
  return hydrated ? parseDay(todayIso()) : undefined;
};

/** Keeps a date field that shows today until the visitor picks another date. */
export const useDateFromToday = () => {
  const hydrated = useHydrated();
  const [typed, setTyped] = useState<string>();
  const value = typed ?? (hydrated ? todayIso() : "");
  return {
    value,
    day: parseDay(value),
    setValue: setTyped,
    /** Goes back to today. */
    reset: () => setTyped(undefined),
  };
};
