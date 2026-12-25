"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SkipBack, SkipForward } from "lucide-react";

import { Button } from "@/components/ui/button";

import { NoPreview } from "./no-preview";
import { prepareOverlay, type Overlay, type OverlayPainter } from "./overlay";
import { PlayBar } from "./play-bar";
import { useAutoJob } from "./use-auto-job";
import type { OpenMedia } from "./use-media";
import { useStage } from "./use-stage";

/** Longest side of the preview layer; more wouldn't be seen. */
const SHARPEST = 1280;

/** Plays a video with something drawn on top, exactly as the new video will show it. */
export const OverlayStage = ({
  entry,
  overlay,
  moments,
}: {
  entry: OpenMedia;
  /** Must stay the same object while nothing changes. */
  overlay?: Overlay;
  /** Moments worth looking at, for buttons that jump between them. */
  moments?: readonly number[];
}) => {
  const { file, info } = entry;
  const { width, height } = info.video!;
  const stage = useStage(entry);
  const { now, seek } = stage.player;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [painter, setPainter] = useState<OverlayPainter>();
  const size = useMemo(() => {
    const scale = Math.min(1, SHARPEST / Math.max(width, height));
    return {
      width: Math.max(2, Math.round(width * scale)),
      height: Math.max(2, Math.round(height * scale)),
    };
  }, [width, height]);
  const still = useAutoJob(
    "thumbnails",
    useMemo(
      () => (stage.canPlay ? null : { file, count: 1, height: 720 }),
      [file, stage.canPlay],
    ),
  );
  const picture = still.output?.[0];

  useEffect(() => {
    let isOver = false;
    const ready = overlay
      ? prepareOverlay(overlay, size).catch(() => undefined)
      : Promise.resolve(undefined);
    void ready.then((next) => {
      // A function given to a state setter would be called by it.
      if (!isOver) setPainter(() => next);
    });
    return () => {
      isOver = true;
    };
  }, [overlay, size]);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, size.width, size.height);
    if (picture) context.drawImage(picture, 0, 0, size.width, size.height);
    painter?.(context, now);
  }, [painter, now, size, picture]);

  // Starts where there is something to see.
  const [first] = moments ?? [];
  useEffect(() => {
    if (first !== undefined && first < info.duration) seek(first + 0.05);
  }, [first, info.duration, seek]);

  const before = moments?.findLast((time) => time < now - 0.1);
  const after = moments?.find((time) => time > now + 0.01);
  return (
    <div className="space-y-3">
      {!stage.canPlay && <NoPreview />}
      <div
        className="relative mx-auto max-h-[70vh] max-w-full overflow-hidden rounded-lg bg-black"
        style={{
          aspectRatio: `${width} / ${height}`,
          width: `min(100%, 70vh * ${width / height})`,
        }}
      >
        {stage.canPlay && (
          <video {...stage.video} className="block size-full" />
        )}
        <canvas
          ref={canvas}
          {...size}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full"
        />
      </div>
      <PlayBar player={stage.player} duration={info.duration} />
      {moments && moments.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={before === undefined}
            onClick={() => seek(before! + 0.05)}
          >
            <SkipBack aria-hidden="true" />
            Previous subtitle
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={after === undefined}
            onClick={() => seek(after! + 0.05)}
          >
            <SkipForward aria-hidden="true" />
            Next subtitle
          </Button>
        </div>
      )}
    </div>
  );
};
