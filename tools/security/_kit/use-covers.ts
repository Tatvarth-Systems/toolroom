"use client";

import { useRef, useState } from "react";

import type { Cover } from "./cover";
import { openPhoto, type Photo, type SaveType } from "./photo";
import { usePastedImage } from "./use-pasted-image";

/** Holds an opened picture, the areas covered on it and the steps to undo. */
export const useCovers = () => {
  const [photo, setPhoto] = useState<Photo>();
  const [covers, setCovers] = useState<Cover[]>([]);
  const [past, setPast] = useState<Cover[][]>([]);
  const [selected, setSelected] = useState<number>();
  const [saveType, setSaveType] = useState<SaveType>("jpg");
  const [error, setError] = useState("");
  const nextId = useRef(0);
  /** Counts pictures, so a slow one can't replace a newer one. */
  const turn = useRef(0);

  /** Opens a picture and starts afresh. */
  const open = async (file: File) => {
    const mine = ++turn.current;
    setError("");
    try {
      const next = await openPhoto(file);
      if (mine !== turn.current) return;
      setPhoto(next);
      setSaveType(next.isPhoto ? "jpg" : "png");
      setCovers([]);
      setPast([]);
      setSelected(undefined);
    } catch (problem) {
      if (mine === turn.current)
        setError(problem instanceof Error ? problem.message : String(problem));
    }
  };
  usePastedImage((file) => void open(file));

  /** Keeps the current state for Undo. */
  const remember = () => setPast((states) => [...states, covers]);

  /** Replaces the covers in a way that can be undone. */
  const change = (next: Cover[]) => {
    remember();
    setCovers(next);
  };

  /** Gives a cover its number. */
  const create = (cover: Omit<Cover, "id">): Cover => ({
    ...cover,
    id: nextId.current++,
  });

  return {
    photo,
    covers,
    selected,
    saveType,
    error,
    canUndo: past.length > 0,
    open,
    remember,
    change,
    create,
    setCovers,
    setSelected,
    setSaveType,
    setError,
    /** Adds a cover and selects it. */
    add: (cover: Omit<Cover, "id">) => {
      const added = create(cover);
      change([...covers, added]);
      setSelected(added.id);
    },
    /** Goes back one step. */
    undo: () => {
      setCovers(past.at(-1) ?? []);
      setPast(past.slice(0, -1));
      setSelected(undefined);
    },
    /** Removes the selected cover. */
    removeSelected: () => {
      change(covers.filter(({ id }) => id !== selected));
      setSelected(undefined);
    },
    /** Closes the picture. */
    close: () => {
      turn.current++;
      setPhoto(undefined);
      setError("");
    },
  };
};

export type CoversState = ReturnType<typeof useCovers>;
