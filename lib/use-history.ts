"use client";

import { useCallback, useReducer } from "react";

type History<T> = {
  value: T;
  past: readonly T[];
  future: readonly T[];
  /** What the last change belonged to; changes of one drag are undone together. */
  group?: string;
};

type Action<T> =
  | { type: "change"; change: (value: T) => T; group?: string }
  | { type: "undo" }
  | { type: "redo" };

/** Most steps that can be undone. */
const STEPS = 200;

/** Works out the next state of the history. */
export const step = <T>(state: History<T>, action: Action<T>): History<T> => {
  const { value, past, future } = state;
  if (action.type === "undo")
    return past.length
      ? {
          value: past[past.length - 1],
          past: past.slice(0, -1),
          future: [value, ...future],
        }
      : state;
  if (action.type === "redo")
    return future.length
      ? { value: future[0], past: [...past, value], future: future.slice(1) }
      : state;
  const next = action.change(value);
  if (next === value) return state;
  const isSameGroup = action.group && action.group === state.group;
  return {
    value: next,
    past: isSameGroup ? past : [...past.slice(-STEPS), value],
    future: [],
    group: action.group,
  };
};

/** Keeps a value with undo and redo. */
export const useHistory = <T>(initial: T) => {
  const [{ value, past, future }, dispatch] = useReducer(step<T>, {
    value: initial,
    past: [],
    future: [],
  });
  /** Changes the value. Changes in the same group count as one step. */
  const change = useCallback(
    (how: (value: T) => T, group?: string) =>
      dispatch({ type: "change", change: how, group }),
    [],
  );
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);
  return {
    value,
    change,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
};
