"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { runJob } from "./run-job";
import type { SampleKind } from "./sample";
import type { OpenPdf } from "./types";
import type { ViewerDocument } from "./viewer";

/** A file on its way to being usable. */
export type Entry = {
  id: number;
  file: File;
  isSample: boolean;
} & (
  | { state: "opening" }
  | { state: "locked"; wrong: boolean }
  | { state: "failed"; message: string }
  /** The author limited what may be done, and the visitor hasn't confirmed yet. */
  | { state: "restricted"; pdf: OpenPdf }
  | { state: "open"; pdf: OpenPdf }
);

let nextId = 1;

/** Loads the viewer in the browser only, so the server bundle never carries pdf.js. */
const loadViewer = () => (import.meta.env.SSR ? null : import("./viewer"));

/** Frees the memory and the worker of a file that is no longer shown. */
const release = (document: ViewerDocument | undefined) =>
  void document?.loadingTask.destroy();

/** Returns the opened document of an entry, if there is one. */
const documentOf = (entry: Entry): ViewerDocument | undefined =>
  "pdf" in entry ? entry.pdf.document : undefined;

/** Makes sample files on the device. */
export const makeSampleFiles = async (kind: SampleKind): Promise<File[]> =>
  (await runJob("sample", { kind })).map(
    ({ name, data }) => new File([data], name, { type: "application/pdf" }),
  );

/** Keeps the PDFs a tool works on, from choosing a file to a password and a damaged file. */
export const usePdfs = ({
  multiple = false,
  sample = multiple ? "pair" : "report",
}: { multiple?: boolean; sample?: SampleKind } = {}) => {
  const [entries, setEntries] = useState<readonly Entry[]>([]);
  const [error, setError] = useState("");
  const latest = useRef(entries);
  useEffect(() => {
    latest.current = entries;
  }, [entries]);
  useEffect(
    () => () => latest.current.forEach((entry) => release(documentOf(entry))),
    [],
  );

  /** Opens one file and puts the outcome in its place in the list. */
  const open = useCallback(
    async (
      { id, file, isSample }: Pick<Entry, "id" | "file" | "isSample">,
      password?: string,
    ) => {
      /** Replaces the entry, unless the visitor removed it in the meantime. */
      const settle = (next: Entry) =>
        setEntries((current) => {
          if (current.some((entry) => entry.id === id))
            return current.map((entry) => (entry.id === id ? next : entry));
          release(documentOf(next));
          return current;
        });
      const base = { id, file, isSample };
      try {
        const viewer = await loadViewer();
        if (!viewer) return;
        const opened = await viewer.openForViewing(file, password);
        if (opened.state !== "open") return settle({ ...base, ...opened });
        const { document, sizes, signed, restricted } = opened;
        settle({
          ...base,
          state: restricted ? "restricted" : "open",
          pdf: {
            ...base,
            name: file.name,
            password,
            document,
            sizes,
            signed,
            restricted,
          },
        });
      } catch {
        settle({
          ...base,
          state: "failed",
          message:
            "The PDF viewer couldn't be loaded. Check your connection and try again.",
        });
      }
    },
    [],
  );

  /** Adds files, or replaces the one there is when the tool takes a single file. */
  const add = useCallback(
    (files: readonly File[], isSample = false) => {
      const chosen = multiple ? files : files.slice(0, 1);
      const added = chosen.map((file): Entry => ({
        id: nextId++,
        file,
        isSample,
        state: "opening",
      }));
      setError("");
      setEntries((current) => {
        if (multiple) return [...current, ...added];
        current.forEach((entry) => release(documentOf(entry)));
        return added;
      });
      added.forEach((entry) => void open(entry));
    },
    [multiple, open],
  );

  /** Tries a password on a locked file. */
  const unlock = useCallback(
    (id: number, password: string) => {
      const entry = latest.current.find((item) => item.id === id);
      if (!entry) return;
      const { file, isSample } = entry;
      setEntries((current) =>
        current.map((item) =>
          item.id === id ? { id, file, isSample, state: "opening" } : item,
        ),
      );
      void open(entry, password);
    },
    [open],
  );

  /** Notes that the visitor may change a file whose author set limits. */
  const allow = useCallback(
    (id: number) =>
      setEntries((current) =>
        current.map((entry) =>
          entry.id === id && entry.state === "restricted"
            ? { ...entry, state: "open" }
            : entry,
        ),
      ),
    [],
  );

  /** Takes a file off the list. */
  const remove = useCallback(
    (id: number) =>
      setEntries((current) =>
        current.filter((entry) => {
          if (entry.id === id) release(documentOf(entry));
          return entry.id !== id;
        }),
      ),
    [],
  );

  /** Moves a file to another place in the list. */
  const move = useCallback(
    (id: number, to: number) =>
      setEntries((current) => {
        const entry = current.find((item) => item.id === id);
        if (!entry || to < 0 || to >= current.length) return current;
        const rest = current.filter((item) => item.id !== id);
        return [...rest.slice(0, to), entry, ...rest.slice(to)];
      }),
    [],
  );

  /** Puts the files in another order, given as their ids. */
  const reorder = useCallback(
    (ids: readonly number[]) =>
      setEntries((current) =>
        ids.flatMap((id) => current.find((entry) => entry.id === id) ?? []),
      ),
    [],
  );

  /** Empties the list. */
  const clear = useCallback(() => {
    setError("");
    setEntries((current) => {
      current.forEach((entry) => release(documentOf(entry)));
      return [];
    });
  }, []);

  /** Makes a sample file on the device and opens it. */
  const openSample = useCallback(async () => {
    try {
      add(await makeSampleFiles(sample), true);
    } catch {
      setError("The sample couldn't be made. Reload the page and try again.");
    }
  }, [add, sample]);

  return {
    entries,
    error,
    add,
    unlock,
    allow,
    remove,
    move,
    reorder,
    clear,
    openSample,
  };
};

export type PdfsState = ReturnType<typeof usePdfs>;
