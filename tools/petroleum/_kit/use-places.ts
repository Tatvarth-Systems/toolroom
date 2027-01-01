"use client";

import { useEffect, useRef, useState } from "react";

import { PlaceProblem, type Place, type PlaceFile } from "./places";

/** Loads the file reader in the browser only, so the server bundle never carries the Excel and ZIP code. */
export const loadPlaceFiles = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Files are opened in the browser."))
    : import("./place-files");

type State = PlaceFile & { name: string; error: string; busy: boolean };

const EMPTY: State = {
  places: [],
  notes: [],
  name: "",
  error: "",
  busy: false,
};

/** Keeps the places of the files that were opened. Several files are put together. */
export const usePlaces = () => {
  const [state, setState] = useState<State>(EMPTY);
  const round = useRef(0);

  // Loads the reader ahead of time, because in the field the connection is often gone when it is needed.
  useEffect(() => void loadPlaceFiles().catch(() => undefined), []);

  /** Reads files on this device, in place of what was open before. */
  const open = async (files: readonly File[]) => {
    const current = ++round.current;
    setState({ ...EMPTY, busy: true });
    const places: Place[] = [];
    const notes: string[] = [];
    const errors: string[] = [];
    for (const file of files) {
      const prefix = files.length > 1 ? `${file.name}: ` : "";
      try {
        const [{ openPlaces }, bytes] = await Promise.all([
          loadPlaceFiles(),
          file.arrayBuffer(),
        ]);
        const read = openPlaces(file.name, new Uint8Array(bytes));
        for (const place of read.places) places.push(place);
        notes.push(...read.notes.map((note) => prefix + note));
        if (!read.places.length)
          errors.push(`${prefix}No places were found in this file.`);
      } catch (error) {
        errors.push(
          prefix +
            (error instanceof PlaceProblem
              ? error.message
              : "This file couldn't be read. Check that it is a map file or a sheet."),
        );
      }
    }
    // A newer file or Clear was chosen in the meantime.
    if (current !== round.current) return;
    setState({
      places,
      notes,
      name: files[0]?.name.replace(/\.[^.]+$/, "") ?? "",
      error: errors.join(" "),
      busy: false,
    });
  };

  /** Shows made-up places. */
  const show = (places: Place[], name: string) => {
    round.current += 1;
    setState({ ...EMPTY, places, name });
  };

  /** Forgets everything. */
  const clear = () => {
    round.current += 1;
    setState(EMPTY);
  };

  return { ...state, open, show, clear };
};

export type PlacesState = ReturnType<typeof usePlaces>;
