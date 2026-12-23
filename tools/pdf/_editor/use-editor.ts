"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { OpenPdf } from "../_kit/types";
import {
  ASCENT,
  DESCENT,
  type Look,
  type Mark,
  type Point,
} from "../_marks/marks";
import {
  boundsOf,
  clamp,
  limitMove,
  moveMark,
  repeatItem,
  setText,
  type Item,
} from "./items";
import type { PageLine } from "./page-lines";
import { useItems } from "./use-items";
import { useLeaveWarning } from "./use-leave-warning";

/** What the pointer does on a page. */
export type Tool =
  | { kind: "select" }
  | { kind: "text" }
  /** Changes a line that is there already. */
  | { kind: "retype" }
  /** Drawn by dragging from one corner to the other. */
  | { kind: "box" | "oval" | "highlight" | "cover" | "line" | "arrow" }
  /** Marks words, or an area, that will be taken out of the file. */
  | { kind: "redact-text" | "redact-area" }
  | { kind: "pen" }
  /** Puts something ready-made where the visitor clicks. */
  | {
      kind: "place";
      id: string;
      label: string;
      mark: Mark;
      /** Lets a text be changed after it was put down. */
      text?: string;
    };

export const SELECT: Tool = { kind: "select" };

/** Looks that new things get, kept from the last one of their kind. */
export type Looks = {
  text: Look;
  shape: { stroke?: string; fill?: string; thickness: number };
  line: { stroke: string; thickness: number };
  pen: { stroke: string; thickness: number };
  marker: string;
};

const FIRST_LOOKS: Looks = {
  text: { font: "sans", size: 12, color: "#000000" },
  shape: { stroke: "#dc2626", thickness: 1.5 },
  line: { stroke: "#dc2626", thickness: 1.5 },
  pen: { stroke: "#1d4ed8", thickness: 2 },
  marker: "#fde047",
};

let nextId = 1;

/** Gives a number that no other item has. */
const makeId = (): number => nextId++;

/** Loads the reader of page colors in the browser only. */
const loadSampler = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Only in the browser"))
    : import("./sample-colors");

/** Holds everything about editing pages: what was added, what is chosen and what the pointer does. */
export const useEditor = (pdf: OpenPdf, looksAtStart?: Partial<Looks>) => {
  const { sizes } = pdf;
  const { items, change, undo, redo, canUndo, canRedo } = useItems();
  const [chosen, setChosen] = useState<number>();
  const [editing, setEditing] = useState<number>();
  const [tool, setTool] = useState<Tool>(SELECT);
  const [page, setPage] = useState(0);
  const [looks, setLooks] = useState<Looks>({
    ...FIRST_LOOKS,
    ...looksAtStart,
  });
  const selected = items.find(({ id }) => id === chosen);

  /** Adds an item, chooses it and goes back to choosing. */
  const add = useCallback(
    (item: Omit<Item, "id">, { keepTool = false } = {}): number => {
      const id = makeId();
      change((list) => [...list, { ...item, id }]);
      if (!keepTool) {
        setChosen(id);
        setTool(SELECT);
      }
      return id;
    },
    [change],
  );

  /** Adds several items as one step. */
  const addAll = useCallback(
    (list: readonly Omit<Item, "id">[]) => {
      if (list.length)
        change((old) => [
          ...old,
          ...list.map((item) => ({ ...item, id: makeId() })),
        ]);
    },
    [change],
  );

  /** Changes one item. Changes in the same group are undone together. */
  const update = useCallback(
    (id: number, how: (item: Item) => Item, group?: string) =>
      change(
        (list) => list.map((item) => (item.id === id ? how(item) : item)),
        group && `${group} ${id}`,
      ),
    [change],
  );

  /** Takes an item off its page. */
  const remove = useCallback(
    (id: number) => {
      change((list) => list.filter((item) => item.id !== id));
      setChosen(undefined);
      setEditing(undefined);
    },
    [change],
  );

  /** Takes everything off all pages. */
  const clear = useCallback(() => {
    change(() => []);
    setChosen(undefined);
    setEditing(undefined);
  }, [change]);

  /** Moves an item, but never off its page. */
  const nudge = useCallback(
    (item: Item, across: number, down: number, group: string) =>
      update(
        item.id,
        () => ({
          ...item,
          mark: moveMark(
            item.mark,
            ...limitMove(boundsOf(item.mark), sizes[item.page], across, down),
          ),
        }),
        group,
      ),
    [update, sizes],
  );

  /** Puts a copy next to an item. */
  const duplicate = useCallback(
    (item: Item) => add({ ...item, mark: moveMark(item.mark, 12, 12) }),
    [add],
  );

  /** Puts a copy on every other page. */
  const repeat = useCallback(
    (item: Item) =>
      change((list) => [...list, ...repeatItem(item, sizes, makeId)]),
    [change, sizes],
  );

  /** Starts a new text at a point. */
  const addText = useCallback(
    (at: number, [x, y]: Point) => {
      const { size } = looks.text;
      const id = add({
        page: at,
        label: "Text",
        text: {
          value: "",
          width: Math.max(size * 4, sizes[at].width - x - size),
        },
        mark: {
          kind: "text",
          ...looks.text,
          lines: [""],
          x,
          y: y + size * (ASCENT - (ASCENT + DESCENT) / 2),
        },
      });
      setEditing(id);
    },
    [add, looks.text, sizes],
  );

  /** Covers a line that is on the page and puts a text that can be changed in its place. */
  const retype = useCallback(
    async (at: number, line: PageLine) => {
      const { sampleColors } = await loadSampler();
      const { paper, ink } = await sampleColors(pdf.document, at, line);
      const { font, bold, italic, size, baseline } = line;
      const id = add({
        page: at,
        label: "Replaced text",
        text: {
          value: line.text,
          width: Math.max(line.width * 1.2, sizes[at].width - line.x - size),
        },
        mark: {
          kind: "text",
          font,
          bold,
          italic,
          size: Math.round(size * 10) / 10,
          color: ink,
          lines: [line.text],
          x: line.x,
          y: baseline,
          cover: {
            x: line.x - 1,
            y: line.y,
            width: line.width + 2,
            height: line.height,
            color: paper,
          },
        },
      });
      setEditing(id);
    },
    [add, pdf.document, sizes],
  );

  /** Puts the ready-made thing of the current tool on a page, with its middle at a point. */
  const place = useCallback(
    (at: number, [x, y]: Point) => {
      if (tool.kind !== "place") return;
      const { mark, label, text } = tool;
      const box = boundsOf(mark);
      const size = sizes[at];
      const left = clamp(x - box.width / 2, 0, size.width - box.width);
      const top = clamp(y - box.height / 2, 0, size.height - box.height);
      add({
        page: at,
        label,
        mark: moveMark(mark, left - box.x, top - box.y),
        ...(text !== undefined && {
          text: { value: text, width: size.width },
        }),
      });
    },
    [tool, add, sizes],
  );

  /** Ends typing. A text without letters is taken away again. */
  const endEditing = useCallback(() => {
    const item = items.find(({ id }) => id === editing);
    setEditing(undefined);
    if (item?.text && !item.text.value.trim() && item.mark.kind === "text") {
      // A line that was emptied on purpose stays covered.
      if (item.mark.cover) return;
      remove(item.id);
    }
  }, [items, editing, remove]);

  /** Changes a look: that of the chosen item, and the one new things get. */
  const setLook = useCallback(
    (item: Item | undefined, how: Partial<Look>) => {
      setLooks((current) => ({
        ...current,
        text: { ...current.text, ...how },
      }));
      if (item)
        update(
          item.id,
          (old) =>
            old.mark.kind === "text"
              ? setText({ ...old, mark: { ...old.mark, ...how } }, {})
              : old,
          `look ${Object.keys(how).join()}`,
        );
    },
    [update],
  );

  const latest = useRef({ undo, redo });
  useEffect(() => {
    latest.current = { undo, redo };
  }, [undo, redo]);
  useEffect(() => {
    /** Undoes and redoes with the usual keys, unless the visitor is typing. */
    const press = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      if ((event.target as HTMLElement).closest?.("input, textarea, select"))
        return;
      const key = event.key.toLowerCase();
      if (key !== "z" && key !== "y") return;
      event.preventDefault();
      if (key === "y" || event.shiftKey) latest.current.redo();
      else latest.current.undo();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);

  useLeaveWarning(items.length > 0);

  return useMemo(
    () => ({
      pdf,
      items,
      selected,
      choose: setChosen,
      editing,
      setEditing,
      endEditing,
      tool,
      setTool,
      page,
      setPage,
      looks,
      setLooks,
      setLook,
      add,
      addAll,
      update,
      remove,
      clear,
      nudge,
      duplicate,
      repeat,
      addText,
      retype,
      place,
      undo,
      redo,
      canUndo,
      canRedo,
    }),
    [
      pdf,
      items,
      selected,
      editing,
      endEditing,
      tool,
      page,
      looks,
      setLook,
      add,
      addAll,
      update,
      remove,
      clear,
      nudge,
      duplicate,
      repeat,
      addText,
      retype,
      place,
      undo,
      redo,
      canUndo,
      canRedo,
    ],
  );
};

export type Editor = ReturnType<typeof useEditor>;
