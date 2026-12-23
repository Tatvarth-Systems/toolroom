"use client";

import { useCallback, useReducer } from "react";

import type { Item } from "./items";

type History = {
  items: readonly Item[];
  past: readonly (readonly Item[])[];
  future: readonly (readonly Item[])[];
  /** What the last change belonged to; changes of one drag are undone together. */
  group?: string;
};

type Action =
  | {
      type: "change";
      change: (items: readonly Item[]) => readonly Item[];
      group?: string;
    }
  | { type: "undo" }
  | { type: "redo" };

/** Most steps that can be undone. */
const STEPS = 200;

/** Works out the next state of the history. */
const step = (state: History, action: Action): History => {
  const { items, past, future } = state;
  if (action.type === "undo")
    return past.length
      ? {
          items: past[past.length - 1],
          past: past.slice(0, -1),
          future: [items, ...future],
        }
      : state;
  if (action.type === "redo")
    return future.length
      ? { items: future[0], past: [...past, items], future: future.slice(1) }
      : state;
  const next = action.change(items);
  if (next === items) return state;
  const isSameGroup = action.group && action.group === state.group;
  return {
    items: next,
    past: isSameGroup ? past : [...past.slice(-STEPS), items],
    future: [],
    group: action.group,
  };
};

/** Keeps what was put on the pages, with undo and redo. */
export const useItems = () => {
  const [{ items, past, future }, dispatch] = useReducer(step, {
    items: [],
    past: [],
    future: [],
  });
  /** Changes the list. Changes in the same group count as one step. */
  const change = useCallback(
    (how: (items: readonly Item[]) => readonly Item[], group?: string) =>
      dispatch({ type: "change", change: how, group }),
    [],
  );
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);
  return {
    items,
    change,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
};
