"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Pager } from "../_kit/pager";
import type { PagePlan } from "./plan";
import type { ListedPicture } from "./use-pictures";

/** Pixels for each point, for sharp screens. */
const SCALE = 1.5;

/** Loads a small view for drawing. */
const loadThumb = async (url: string): Promise<HTMLImageElement> => {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
};

/** Shows the planned pages one at a time. */
export const LayoutPreview = ({
  pages,
  pictures,
}: {
  pages: readonly PagePlan[];
  pictures: readonly ListedPicture[];
}) => {
  const [wanted, setWanted] = useState(0);
  const index = Math.min(wanted, pages.length - 1);
  const page = pages.at(index);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!page) return;
    let isStale = false;
    /** Draws the page, once all its pictures are there. */
    const draw = async () => {
      const images = await Promise.all(
        page.pictures.map(({ index: at }) => loadThumb(pictures[at].thumb)),
      );
      const target = canvas.current;
      if (isStale || !target) return;
      target.width = Math.round(page.width * SCALE);
      target.height = Math.round(page.height * SCALE);
      const pen = target.getContext("2d")!;
      pen.scale(SCALE, SCALE);
      pen.fillStyle = "#ffffff";
      pen.fillRect(0, 0, page.width, page.height);
      page.pictures.forEach(({ index: at, clip, ...box }, order) => {
        const { turn } = pictures[at];
        pen.save();
        if (clip) {
          pen.beginPath();
          pen.rect(clip.left, clip.top, clip.width, clip.height);
          pen.clip();
        }
        pen.translate(box.left + box.width / 2, box.top + box.height / 2);
        pen.rotate((turn * Math.PI) / 180);
        const [across, down] =
          turn % 180 ? [box.height, box.width] : [box.width, box.height];
        pen.drawImage(images[order], -across / 2, -down / 2, across, down);
        pen.restore();
      });
    };
    draw().catch(() => undefined);
    return () => {
      isStale = true;
    };
  }, [page, pictures]);

  if (!page) return null;
  return (
    <div className="space-y-2">
      <div className="flex min-h-9 items-center">
        <Pager
          kind="Page"
          index={index}
          count={pages.length}
          onChange={setWanted}
        />
      </div>
      <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-4">
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Preview of page ${index + 1}`}
          className={cn(
            "block max-w-full bg-white shadow-md ring-1 ring-black/10",
            page.width > page.height ? "max-h-96" : "max-h-120",
          )}
        />
      </div>
    </div>
  );
};
