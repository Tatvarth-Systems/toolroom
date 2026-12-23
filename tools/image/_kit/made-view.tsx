"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";
import { CHECKERBOARD } from "@/tools/design/_kit/css";

import { FORMAT_LABELS } from "./formats";
import type { Made } from "./make";
import { savePictures, toBlob } from "./save-pictures";
import type { JobState } from "./use-job";

/** Shows a finished picture. */
const MadePicture = ({ made }: { made: Made }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    /** Opens the new file itself, so that what is shown is what gets saved. */
    const show = async () => {
      const bitmap = await createImageBitmap(toBlob(made)).catch(
        () => undefined,
      );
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
  }, [made]);
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label="The new picture"
      className="max-h-80 max-w-full rounded border border-border"
      style={{ background: CHECKERBOARD }}
    />
  );
};

/** Shows the picture a job made, with its size and a button to save it. */
export const MadeView = ({
  state: { output: made, error },
  name,
  hint,
  children,
}: {
  state: JobState<Made>;
  /** File name without its ending. */
  name: string;
  /** Says what is missing while there is nothing to do. */
  hint?: string;
  /** More about the result, or further buttons. */
  children?: ReactNode;
}) => (
  <section
    aria-label="New picture"
    className="space-y-4 rounded-lg border border-border p-4"
  >
    {made && (
      <div className="flex flex-wrap items-center gap-5">
        <MadePicture made={made} />
        <div className="space-y-3">
          <p className="text-sm tabular-nums">
            <span className="font-medium">
              {made.width} × {made.height} pixels
            </span>
            <br />
            {FORMAT_LABELS[made.format]}, {formatBytes(made.data.length)}
          </p>
          <Button
            size="lg"
            onClick={() =>
              savePictures([{ ...made, name: `${name}.${made.format}` }], "")
            }
          >
            <Download aria-hidden="true" />
            Download
          </Button>
        </div>
      </div>
    )}
    {error && <StatusLine error={error} />}
    {!made && !error && (
      <p role="status" className="text-sm text-muted">
        {hint ?? "Making the picture…"}
      </p>
    )}
    {children}
  </section>
);
