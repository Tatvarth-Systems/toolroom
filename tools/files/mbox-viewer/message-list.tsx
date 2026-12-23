"use client";

import { useEffect, useRef, useState } from "react";
import { Paperclip } from "lucide-react";

import { cn } from "@/lib/utils";

import type { MboxRow } from "./logic";

const ROW = 58;
const OVERSCAN = 8;

/** Writes a day in short. */
const dayText = (time: number): string =>
  new Date(time).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** Lists messages. Only the rows on the screen exist, so that a mailbox with 100,000 messages stays quick. */
export const MessageList = ({
  rows,
  current,
  onOpen,
}: {
  rows: readonly MboxRow[];
  current?: MboxRow;
  onOpen: (row: MboxRow) => void;
}) => {
  const box = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  const [height, setHeight] = useState(480);
  useEffect(() => {
    if (box.current) box.current.scrollTop = 0;
  }, [rows]);
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setHeight(node.clientHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const first = Math.max(0, Math.floor(top / ROW) - OVERSCAN);
  const last = Math.min(
    rows.length,
    Math.ceil((top + height) / ROW) + OVERSCAN,
  );
  return (
    <div
      ref={box}
      onScroll={(event) => setTop(event.currentTarget.scrollTop)}
      className="max-h-120 overflow-y-auto rounded-lg border border-border"
    >
      <ul
        aria-label="Messages"
        className="relative"
        style={{ height: rows.length * ROW }}
      >
        {rows.slice(first, last).map((row, index) => (
          <li
            key={row.id}
            aria-posinset={first + index + 1}
            aria-setsize={rows.length}
            className="absolute inset-x-0 border-b border-border"
            style={{ top: (first + index) * ROW, height: ROW }}
          >
            <button
              type="button"
              aria-current={current?.id === row.id}
              onClick={() => onOpen(row)}
              className={cn(
                "flex size-full cursor-pointer flex-col justify-center px-3 text-left text-sm hover:bg-surface-muted focus-visible:-outline-offset-2",
                current?.id === row.id && "bg-accent-soft",
              )}
            >
              <span className="flex w-full items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate font-medium">
                  {row.from || "Unknown sender"}
                </span>
                {row.attachments > 0 && (
                  <Paperclip
                    role="img"
                    aria-label="Has attachments"
                    className="size-3.5 shrink-0 self-center text-muted"
                  />
                )}
                <span className="shrink-0 text-xs text-muted tabular-nums">
                  {row.date === undefined ? "No date" : dayText(row.date)}
                </span>
              </span>
              <span className="w-full truncate text-muted">
                {row.subject || "No subject"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
