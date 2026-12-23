"use client";

import { useEffect, useRef, type CSSProperties } from "react";

import { CHECKERBOARD } from "@/tools/design/_kit/css";

import { dressPicture, type Outfit } from "./dress";
import type { Size } from "./size-plan";

/** Shows a picture as it will be saved, made by the same code as the file. */
export const DressedCanvas = ({
  picture,
  size,
  outfit,
  label = "The picture as it will be saved",
  className = "max-h-full max-w-full",
  style,
}: {
  /** A version for the screen. */
  picture: ImageBitmap;
  /** The real size. */
  size: Size;
  outfit: Outfit;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(outfit);
  const scale = picture.width / size.width;
  useEffect(() => {
    let live = true;
    dressPicture(picture, JSON.parse(key) as Outfit, scale).then(
      (made) => {
        const target = canvas.current;
        if (!live || !target) return;
        target.width = made.width;
        target.height = made.height;
        target.getContext("2d")?.drawImage(made, 0, 0);
      },
      // The preview stays as it was; saving tells what is wrong.
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [picture, key, scale]);
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      className={className}
      style={{ background: CHECKERBOARD, ...style }}
    />
  );
};

/** Frame of a fixed height for a preview, so that the page doesn't jump. */
export const PreviewBox = ({ children }: { children: React.ReactNode }) => (
  <div className="flex h-[55vh] items-center justify-center rounded-lg border border-border bg-surface-muted p-3">
    {children}
  </div>
);
