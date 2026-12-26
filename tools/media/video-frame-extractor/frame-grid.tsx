"use client";

import { useEffect, useRef } from "react";
import { Download, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";

import { writeTime } from "../_kit/clock";
import type { Frame } from "./take";

/** Pictures shown at most; more of them would only slow the page down. */
const SHOWN = 60;

/** Draws a finished picture, opened from the new file itself. */
const Picture = ({ frame }: { frame: Frame }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { data, width, height, time } = frame;
  useEffect(() => {
    let live = true;
    /** Opens the file at a size that suits the page. */
    const show = async () => {
      const across = Math.min(width, 1200);
      const bitmap = await createImageBitmap(data, {
        resizeWidth: across,
        resizeHeight: Math.max(1, Math.round((across * height) / width)),
        resizeQuality: "medium",
      }).catch(() => undefined);
      const target = canvas.current;
      if (live && bitmap && target) {
        target.width = bitmap.width;
        target.height = bitmap.height;
        target.getContext("2d")?.drawImage(bitmap, 0, 0);
      }
      bitmap?.close();
    };
    void show();
    return () => {
      live = false;
    };
  }, [data, width, height]);
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={`Picture at ${writeTime(time, 2)}`}
      style={{ aspectRatio: `${width} / ${height}` }}
      className="max-h-96 w-full rounded-t-md bg-surface-muted object-contain"
    />
  );
};

/** Shows finished pictures with a button to save each. */
export const FrameGrid = ({
  frames,
  isSheet = false,
  onRemove,
}: {
  frames: readonly Frame[];
  /** One large picture instead of many small ones. */
  isSheet?: boolean;
  onRemove?: (frame: Frame) => void;
}) => (
  <div className="space-y-2">
    <ul
      className={
        isSheet
          ? undefined
          : "grid max-h-128 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4"
      }
    >
      {frames.slice(0, SHOWN).map((frame) => (
        <li
          key={frame.name}
          className="rounded-md border border-border bg-surface"
        >
          <Picture frame={frame} />
          <div className="flex items-center gap-1 px-2 py-1">
            <span className="min-w-0 flex-1 truncate text-xs text-muted tabular-nums">
              {isSheet
                ? `${frame.width} × ${frame.height} pixels`
                : writeTime(frame.time, 2)}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Download ${frame.name}`}
              onClick={() => downloadBlob(frame.data, frame.name)}
            >
              <Download aria-hidden="true" />
            </Button>
            {onRemove && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove the picture at ${writeTime(frame.time, 2)}`}
                onClick={() => onRemove(frame)}
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
    {frames.length > SHOWN && (
      <p className="text-sm text-muted">
        The first {SHOWN} are shown. All {frames.length} are in the ZIP.
      </p>
    )}
  </div>
);
