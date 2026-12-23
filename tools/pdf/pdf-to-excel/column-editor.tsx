"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { PagePicture } from "../_kit/page-picture";
import { Pager } from "../_kit/pager";
import { addCut, placeCut, type Block } from "../_kit/tables";
import type { OpenPdf } from "../_kit/types";

/** Step of the arrow keys in points. */
const STEP = 2;

/** Shows a page with the table on it and the lines between its columns, which can be moved, added and removed. */
export const ColumnEditor = ({
  pdf,
  blocks,
  cuts,
  isChanged,
  onChange,
  onReset,
}: {
  pdf: OpenPdf;
  blocks: readonly Block[];
  cuts: readonly number[];
  /** Whether the lines are no longer where the tool put them. */
  isChanged: boolean;
  onChange: (cuts: number[]) => void;
  onReset: () => void;
}) => {
  const frame = useRef<HTMLDivElement>(null);
  const [part, setPart] = useState(0);
  const [chosen, setChosen] = useState<number>();
  const block = blocks[Math.min(part, blocks.length - 1)];
  const { width, height } = pdf.sizes[block.page];
  const left = Math.min(...block.lines.map((line) => line.left)) - 6;
  const right = Math.max(...block.lines.map((line) => line.right)) + 6;

  /** Removes a line, so that two columns become one. */
  const remove = (index: number) => {
    onChange(cuts.filter((_, at) => at !== index));
    setChosen(undefined);
  };

  /** Moves a line to where the pointer is. */
  const follow = (event: PointerEvent, index: number) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const area = frame.current!.getBoundingClientRect();
    onChange(
      placeCut(
        cuts,
        index,
        ((event.clientX - area.left) / area.width) * width,
        width,
      ),
    );
  };

  /** Moves a line with the arrow keys or removes it. */
  const press = (event: KeyboardEvent, index: number) => {
    const step = { ArrowLeft: -STEP, ArrowRight: STEP }[event.key];
    if (step !== undefined) {
      event.preventDefault();
      onChange(placeCut(cuts, index, cuts[index] + step, width));
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      remove(index);
    }
  };

  return (
    <div className="space-y-2">
      <PagePicture
        document={pdf.document}
        page={block.page}
        label={`Page ${block.page + 1}`}
        className="max-h-[42rem]"
      >
        <div ref={frame} className="absolute inset-0">
          <div
            aria-hidden="true"
            className="absolute rounded-sm bg-accent/5 ring-2 ring-accent/50"
            style={{
              left: `${(left / width) * 100}%`,
              width: `${((right - left) / width) * 100}%`,
              top: `${(block.top / height) * 100}%`,
              height: `${((block.bottom - block.top) / height) * 100}%`,
            }}
          />
          {cuts.map((cut, index) => (
            <div
              key={index}
              role="slider"
              tabIndex={0}
              aria-label={`Line between column ${index + 1} and ${index + 2}`}
              aria-valuemin={0}
              aria-valuemax={Math.round(width)}
              aria-valuenow={Math.round(cut)}
              onFocus={() => setChosen(index)}
              onPointerDown={(event) => {
                if (event.button !== 0 || !event.isPrimary) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                setChosen(index);
              }}
              onPointerMove={(event) => follow(event, index)}
              onKeyDown={(event) => press(event, index)}
              className="group absolute flex w-4 -translate-x-1/2 cursor-ew-resize touch-none justify-center outline-none"
              style={{
                left: `${(cut / width) * 100}%`,
                top: `calc(${(block.top / height) * 100}% - 8px)`,
                height: `calc(${((block.bottom - block.top) / height) * 100}% + 16px)`,
              }}
            >
              <span
                className={cn(
                  "h-full rounded-full transition-[width] group-focus-visible:ring-2 group-focus-visible:ring-ring",
                  chosen === index
                    ? "w-1 bg-orange-600"
                    : "w-0.5 bg-orange-500 group-hover:w-1",
                )}
              />
            </div>
          ))}
        </div>
      </PagePicture>
      <div className="flex flex-wrap items-center gap-1">
        <Pager
          kind="Part"
          index={Math.min(part, blocks.length - 1)}
          count={blocks.length}
          onChange={setPart}
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            const next = addCut(cuts, left, right);
            onChange(next);
            setChosen(next.findIndex((cut) => !cuts.includes(cut)));
          }}
        >
          <Plus aria-hidden="true" />
          Add a line
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={chosen === undefined || chosen >= cuts.length}
          onClick={() => remove(chosen!)}
        >
          <Minus aria-hidden="true" />
          Remove the marked line
        </Button>
        {isChanged && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw aria-hidden="true" />
            Undo changes
          </Button>
        )}
      </div>
    </div>
  );
};
