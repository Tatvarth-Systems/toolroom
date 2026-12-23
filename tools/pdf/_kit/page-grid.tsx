"use client";

import {
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

import { Thumbnail } from "./thumbnail";
import type { ViewerDocument } from "./viewer";

/** One sheet of the grid. */
export type GridItem = {
  /** Stays the same while the sheet moves around. */
  key: string;
  /** Page index in the file; undefined for an empty page. */
  page?: number;
  turn?: number;
  /** The file it is from, when that isn't the one of the grid. */
  document?: ViewerDocument;
  /** Text under the sheet; the page number when left out. */
  label?: string;
  /** Data address of a picture to show instead of a page. */
  picture?: string;
};

/** Look of a sheet: marked to keep, marked to go, or plain. */
export type SheetTone = "plain" | "keep" | "drop";

const TONES: Record<SheetTone, string> = {
  plain: "border-border bg-surface-muted/50 hover:border-border-strong",
  keep: "border-accent bg-accent-soft",
  drop: "border-danger/60 bg-danger-soft [&_img]:opacity-40",
};

/** Describes a sheet to people who can't see it. */
const describe = (item: GridItem, index: number): string => {
  if (item.picture === undefined && item.page === undefined)
    return `Empty page, place ${index + 1}`;
  const what =
    item.page === undefined
      ? `${item.label ?? "Picture"}, place ${index + 1}`
      : `Page ${item.page + 1}`;
  return `${what}${item.turn ? `, turned ${item.turn} degrees` : ""}`;
};

/** What a sheet of the grid shows: a picture, a page or empty paper. */
const Sheet = ({
  item: { picture, page, turn = 0 },
  document,
}: {
  item: GridItem;
  document?: ViewerDocument;
}) => {
  if (picture !== undefined)
    return (
      <span className="flex aspect-square w-full items-center justify-center p-1.5">
        {picture ? (
          // eslint-disable-next-line @next/next/no-img-element -- a data address drawn on this device
          <img
            src={picture}
            alt=""
            draggable={false}
            style={{ rotate: `${turn}deg` }}
            className="max-h-full max-w-full shadow-sm transition-[rotate] motion-reduce:transition-none"
          />
        ) : (
          <span className="size-3/4 animate-pulse rounded-sm bg-border motion-reduce:animate-none" />
        )}
      </span>
    );
  if (page === undefined || !document)
    return (
      <span className="flex aspect-square w-full items-center justify-center p-1.5">
        <span className="flex aspect-[1/1.414] h-full items-center justify-center bg-white text-xs text-stone-500 ring-1 ring-black/10">
          Empty
        </span>
      </span>
    );
  return <Thumbnail document={document} page={page} turn={turn} />;
};

/** Grid of page pictures to choose from or to rearrange, by mouse, touch or keyboard. */
export const PageGrid = ({
  document,
  items,
  selected,
  onSelect,
  onMove,
  tone,
  mark,
  actions,
  label,
}: {
  /** The file that the pages are from; not needed for pictures. */
  document?: ViewerDocument;
  items: readonly GridItem[];
  selected: ReadonlySet<string>;
  onSelect: (selected: Set<string>) => void;
  /** Allows dragging: gets the sheets to move and the place in the list they should go in front of. */
  onMove?: (keys: ReadonlySet<string>, before: number) => void;
  tone?: (item: GridItem, index: number) => SheetTone;
  /** Shown in the corner instead of the tick on chosen sheets. */
  mark?: (item: GridItem, index: number) => ReactNode;
  /** Buttons under a sheet. */
  actions?: (item: GridItem, index: number) => ReactNode;
  label: string;
}) => {
  const grid = useRef<HTMLUListElement>(null);
  const anchor = useRef(0);
  const [active, setActive] = useState(0);
  const [dragged, setDragged] = useState<ReadonlySet<string>>();
  const [gap, setGap] = useState<number>();
  const current = Math.min(active, items.length - 1);

  /** Chooses one sheet, or with Shift all sheets since the last one. */
  const choose = (index: number, range: boolean) => {
    const next = new Set(selected);
    if (range) {
      const [from, to] = [anchor.current, index].sort((a, b) => a - b);
      const adding = !selected.has(items[index].key);
      for (const item of items.slice(from, to + 1))
        if (adding) next.add(item.key);
        else next.delete(item.key);
    } else if (!next.delete(items[index].key)) next.add(items[index].key);
    anchor.current = index;
    setActive(index);
    onSelect(next);
  };

  /** Moves the focus to another sheet. */
  const focus = (index: number) => {
    const target = Math.min(Math.max(0, index), items.length - 1);
    setActive(target);
    grid.current
      ?.querySelectorAll<HTMLButtonElement>("[data-sheet]")
      [target]?.focus();
  };

  /** Counts the columns that fit at the moment. */
  const columns = () => {
    const sheets = [...(grid.current?.children ?? [])] as HTMLElement[];
    const row = sheets.findIndex(
      (sheet) => sheet.offsetTop > sheets[0].offsetTop,
    );
    return row < 0 ? sheets.length : row;
  };

  /** Arrow keys walk through the sheets; with Alt they move the sheet itself. */
  const press = (event: KeyboardEvent, index: number) => {
    const step = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -columns(),
      ArrowDown: columns(),
      Home: -index,
      End: items.length - 1 - index,
    }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const target = Math.min(Math.max(0, index + step), items.length - 1);
    if (event.altKey && onMove && target !== index)
      onMove(new Set([items[index].key]), target > index ? target + 1 : target);
    if (event.altKey) setActive(target);
    else focus(target);
  };

  /** Starts dragging a sheet, together with the other chosen ones when it is chosen. */
  const lift = (event: DragEvent, key: string) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", key);
    setDragged(selected.has(key) ? selected : new Set([key]));
  };

  /** Follows a dragged sheet and shows where it would land. */
  const hover = (event: DragEvent<HTMLElement>, index: number) => {
    if (!dragged) return;
    event.preventDefault();
    const { left, width } = event.currentTarget.getBoundingClientRect();
    setGap(event.clientX > left + width / 2 ? index + 1 : index);
  };

  /** Ends dragging, and moves the sheets when they were dropped on the grid. */
  const release = (event: DragEvent) => {
    if (dragged && gap !== undefined && event.type === "drop") {
      event.preventDefault();
      onMove?.(dragged, gap);
    }
    setDragged(undefined);
    setGap(undefined);
  };

  return (
    <ul
      ref={grid}
      aria-label={label}
      onDrop={release}
      className="grid max-h-[36rem] grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-3 overflow-y-auto rounded-lg border border-border p-3"
    >
      {items.map((item, index) => {
        const chosen = selected.has(item.key);
        const look = tone?.(item, index) ?? (chosen ? "keep" : "plain");
        const corner = mark
          ? mark(item, index)
          : chosen && <Check className="size-3.5" aria-hidden="true" />;
        return (
          <li
            key={item.key}
            draggable={Boolean(onMove)}
            onDragStart={(event) => lift(event, item.key)}
            onDragOver={(event) => hover(event, index)}
            onDragEnd={release}
            className={cn(
              "relative [contain-intrinsic-size:auto_9rem] [content-visibility:auto]",
              onMove && "cursor-grab active:cursor-grabbing",
              dragged?.has(item.key) && "opacity-40",
            )}
          >
            {dragged &&
              (gap === index ||
                (gap === index + 1 && index === items.length - 1)) && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-y-0 z-10 w-1 rounded-full bg-accent",
                    gap === index ? "left-0" : "right-0",
                  )}
                />
              )}
            <button
              type="button"
              data-sheet=""
              tabIndex={index === current ? 0 : -1}
              aria-pressed={chosen}
              aria-label={describe(item, index)}
              onFocus={() => setActive(index)}
              onClick={(event: MouseEvent) => choose(index, event.shiftKey)}
              onKeyDown={(event) => press(event, index)}
              className={cn(
                "relative block w-full cursor-[inherit] rounded-md border text-center transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                !onMove && "cursor-pointer",
                TONES[look],
              )}
            >
              <Sheet item={item} document={item.document ?? document} />
              <span className="block truncate px-1 pb-1 text-xs text-muted tabular-nums">
                {item.label ??
                  (item.page === undefined ? "New" : item.page + 1)}
              </span>
              {corner && (
                <span
                  className={cn(
                    "absolute top-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-medium",
                    look === "drop"
                      ? "bg-danger text-white dark:text-black"
                      : "bg-accent text-accent-foreground",
                  )}
                >
                  {corner}
                </span>
              )}
            </button>
            {actions && (
              <div className="mt-1 flex justify-center gap-0.5">
                {actions(item, index)}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};
