"use client";

import { useMemo } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";

import { Button } from "@/components/ui/button";

import { describeMedia } from "../_kit/describe";
import { FilmStrip } from "../_kit/timeline";
import { useAutoJob } from "../_kit/use-auto-job";
import { isOpen, type MediaEntry } from "../_kit/use-media";

/** Shows a small picture from the start of a clip. */
const Thumb = ({ file }: { file: File }) => {
  const { output } = useAutoJob(
    "thumbnails",
    useMemo(() => ({ file, count: 1, height: 96 }), [file]),
  );
  return output && <FilmStrip pictures={output} />;
};

/** Lists clips in their order, with buttons to move them. */
export const ClipList = ({
  entries,
  disabled,
  onMove,
  onRemove,
}: {
  entries: readonly MediaEntry[];
  disabled: boolean;
  onMove: (id: number, by: -1 | 1) => void;
  onRemove: (id: number) => void;
}) => (
  <ol className="max-h-112 divide-y divide-border overflow-y-auto rounded-lg border border-border">
    {entries.map((entry, index) => {
      const { id, file, info, error } = entry;
      return (
        <li key={id} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
          <span className="w-5 shrink-0 text-right text-sm text-muted tabular-nums">
            {index + 1}
          </span>
          <div className="h-12 w-16 shrink-0 overflow-hidden rounded bg-surface-muted">
            {isOpen(entry) && <Thumb file={file} />}
          </div>
          <div className="min-w-40 flex-1 space-y-0.5">
            <p className="text-sm font-medium break-all">{file.name}</p>
            {error ? (
              <p className="text-xs text-danger">{error}</p>
            ) : (
              <p className="text-xs text-muted tabular-nums">
                {info ? describeMedia(info, file.size) : "Opening…"}
              </p>
            )}
          </div>
          <div className="ml-auto flex shrink-0">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Move ${file.name} up`}
              disabled={disabled || index === 0}
              onClick={() => onMove(id, -1)}
            >
              <ArrowUp aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Move ${file.name} down`}
              disabled={disabled || index === entries.length - 1}
              onClick={() => onMove(id, 1)}
            >
              <ArrowDown aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${file.name}`}
              disabled={disabled}
              onClick={() => onRemove(id)}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
        </li>
      );
    })}
  </ol>
);
