"use client";

import { useHistory } from "@/lib/use-history";

import type { Item } from "./items";

/** Keeps what was put on the pages, with undo and redo. */
export const useItems = () => {
  const { value: items, ...history } = useHistory<readonly Item[]>([]);
  return { items, ...history };
};
