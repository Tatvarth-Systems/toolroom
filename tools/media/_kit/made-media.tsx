"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { formatBytes } from "@/tools/data/_table/format";

import { writeTime } from "./clock";
import { MovingPicture } from "./moving-picture";
import type { MadeMedia } from "./types";
import { useFileUrl } from "./use-file-url";

/** Compares two sizes in plain words. */
export const compareSizes = (before: number, after: number): string => {
  const share = Math.round((1 - after / before) * 100);
  if (share > 0) return `${share}% smaller than before`;
  if (share < 0) return `${-share}% larger than before`;
  return "about the same size as before";
};

/** Shows one finished file with a player, its size and a Download button. */
export const MadeMediaPanel = ({
  made,
  before,
}: {
  made: MadeMedia;
  /** Size of the original in bytes, to compare with. */
  before?: number;
}) => {
  const url = useFileUrl(made.data);
  const isVideo = made.data?.type.startsWith("video/");
  const isPicture = made.data?.type.startsWith("image/");
  return (
    <div className="space-y-3 rounded-lg border border-success/40 bg-success-soft px-4 py-3">
      <div role="status" className="space-y-1 text-sm">
        <p className="font-medium text-success">
          {made.data ? "Your file is ready." : "Saved where you chose."}
        </p>
        <p className="break-all text-foreground">{made.name}</p>
        <p className="text-muted">
          {writeTime(made.duration, made.duration < 10 ? 1 : 0)} ·{" "}
          {formatBytes(made.size)}
          {before !== undefined && `, ${compareSizes(before, made.size)}`}
        </p>
        {made.notes.map((note) => (
          <p key={note} className="text-warning">
            {note}
          </p>
        ))}
      </div>
      {made.data && isPicture && <MovingPicture data={made.data} />}
      {url &&
        !isPicture &&
        (isVideo ? (
          <video
            src={url}
            controls
            playsInline
            className="max-h-96 w-full rounded-md bg-black"
          />
        ) : (
          <audio src={url} controls className="w-full" />
        ))}
      {made.data && (
        <Button size="lg" onClick={() => downloadBlob(made.data!, made.name)}>
          <Download aria-hidden="true" />
          Download
        </Button>
      )}
    </div>
  );
};
