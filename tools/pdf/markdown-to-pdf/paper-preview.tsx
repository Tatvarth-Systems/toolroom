"use client";

import { useEffect, useRef, useState } from "react";

import { followLink } from "@/tools/text/_kit/markdown-preview";

import { MM } from "../_kit/paper";

/** Pixels in a millimeter of CSS. */
const PIXELS = (MM * 96) / 72;

/** Shows the text on white paper, scaled to the space there is, with the same line ends as in print. */
export const PaperPreview = ({
  html,
  width,
}: {
  html: string;
  /** Width of the paper in millimeters. */
  width: number;
}) => {
  const box = useRef<HTMLDivElement>(null);
  const [space, setSpace] = useState(0);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setSpace(contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="overflow-hidden">
      {space > 0 && (
        <div
          className="md-sheet is-preview shadow-md ring-1 ring-black/10"
          style={{ zoom: space / (width * PIXELS) }}
          onClick={(event) => followLink(event)}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </div>
  );
};
