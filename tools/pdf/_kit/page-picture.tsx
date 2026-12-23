"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import type { ViewerDocument } from "./viewer";

/** Longest side of the drawing in pixels, sharp enough to read headings. */
const SIDE = 1200;

/** Loads the viewer in the browser only. */
const loadViewer = () => (import.meta.env.SSR ? null : import("./viewer"));

/** One page at a readable size. What is put inside lies on top of it. */
export const PagePicture = ({
  document,
  page,
  label,
  className,
  children,
}: {
  document: ViewerDocument;
  page: number;
  label: string;
  /** Limits the height, e.g. "max-h-80". */
  className?: string;
  children?: ReactNode;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const control = new AbortController();
    /** Draws the page. */
    const draw = async () => {
      const viewer = await loadViewer();
      if (!viewer) return;
      const proxy = await document.getPage(page + 1);
      const { width, height } = proxy.getViewport({ scale: 1 });
      const picture = await viewer.drawPage(
        proxy,
        SIDE / Math.max(width, height),
        control.signal,
      );
      const target = canvas.current;
      if (!target || control.signal.aborted) return;
      target.width = picture.width;
      target.height = picture.height;
      target.getContext("2d")?.drawImage(picture, 0, 0);
      picture.width = 0;
    };
    draw().catch(() => undefined);
    return () => control.abort();
  }, [document, page]);
  return (
    <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-3">
      <div className="relative">
        <canvas
          ref={canvas}
          role="img"
          aria-label={label}
          className={cn("block max-w-full bg-white shadow-sm", className)}
        />
        {children}
      </div>
    </div>
  );
};
