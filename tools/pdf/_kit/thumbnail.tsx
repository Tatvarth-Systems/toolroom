"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import type { ViewerDocument } from "./viewer";

/** Longest side of a small page picture, enough for sharp screens. */
const SIDE = 320;

/** Finished pictures, kept for as long as their file is open. */
const drawn = new WeakMap<ViewerDocument, Map<number, string>>();

/** Loads the viewer in the browser only. */
const loadViewer = () => (import.meta.env.SSR ? null : import("./viewer"));

/** Small picture of a page in a square, drawn when it comes near the screen. */
export const Thumbnail = ({
  document,
  page,
  turn = 0,
  className,
}: {
  document: ViewerDocument;
  page: number;
  /** Extra turn in degrees, on top of the page's own. */
  turn?: number;
  className?: string;
}) => {
  const frame = useRef<HTMLSpanElement>(null);
  const [made, setMade] = useState<{
    document: ViewerDocument;
    page: number;
    url: string;
  }>();
  const ready =
    made?.document === document && made.page === page
      ? made.url
      : drawn.get(document)?.get(page);

  useEffect(() => {
    if (!frame.current || drawn.get(document)?.has(page)) return;
    let control: AbortController | undefined;
    /** Draws the page and keeps the picture. */
    const draw = async (signal: AbortSignal) => {
      try {
        const viewer = await loadViewer();
        if (!viewer) return;
        const url = await viewer.drawThumbnail(document, page, SIDE, signal);
        if (!drawn.has(document)) drawn.set(document, new Map());
        drawn.get(document)!.set(page, url);
        setMade({ document, page, url });
        observer.disconnect();
      } catch {
        // Scrolled away or unreadable. The number under the empty sheet still says which page it is.
      }
    };
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        control?.abort();
        if (!isIntersecting) return;
        control = new AbortController();
        void draw(control.signal);
      },
      { rootMargin: "300px" },
    );
    observer.observe(frame.current);
    return () => {
      observer.disconnect();
      control?.abort();
    };
  }, [document, page]);

  return (
    <span
      ref={frame}
      className={cn(
        "flex aspect-square w-full items-center justify-center p-1.5",
        className,
      )}
    >
      {ready ? (
        // eslint-disable-next-line @next/next/no-img-element -- a data address drawn on this device
        <img
          src={ready}
          alt=""
          draggable={false}
          style={{ rotate: `${turn}deg` }}
          className="max-h-full max-w-full bg-white shadow-sm ring-1 ring-black/10 transition-[rotate] motion-reduce:transition-none"
        />
      ) : (
        <span className="aspect-[1/1.414] h-full animate-pulse bg-white/70 ring-1 ring-black/10 motion-reduce:animate-none" />
      )}
    </span>
  );
};
