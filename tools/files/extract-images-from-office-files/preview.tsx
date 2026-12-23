"use client";

import { useEffect, useRef, useState } from "react";
import { FileImage, FileVideo } from "lucide-react";

import { CHECKERBOARD } from "@/tools/design/_kit/css";

import type { Found } from "./logic";

/** Longest side of a small picture, enough for sharp screens. */
const SIDE = 360;
/** Drawings in SVG above this size aren't shown, because their address would be too long. */
const LARGEST_SVG = 2_000_000;

/** Writes a file as a data: address. The helper of the image tools would bring their HEIC reader into the server code. */
const toDataUrl = (file: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Shows a small version of a picture once it comes near the screen. */
export const Preview = ({ found: { file, kind } }: { found: Found }) => {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"waiting" | "drawn" | "none">("waiting");
  const [address, setAddress] = useState("");
  const [size, setSize] = useState("");

  useEffect(() => {
    if (!frame.current || kind !== "picture") return;
    let gone = false;
    /** Draws the picture. */
    const draw = async () => {
      if (file.type === "image/svg+xml") {
        if (file.size > LARGEST_SVG) throw new Error("too large");
        const made = await toDataUrl(file);
        if (!gone) {
          setAddress(made);
          setState("drawn");
        }
        return;
      }
      const picture = await createImageBitmap(file);
      const target = canvas.current;
      if (gone || !target) return picture.close();
      const scale = Math.min(1, SIDE / Math.max(picture.width, picture.height));
      target.width = Math.max(1, Math.round(picture.width * scale));
      target.height = Math.max(1, Math.round(picture.height * scale));
      const context = target.getContext("2d")!;
      context.imageSmoothingQuality = "high";
      context.drawImage(picture, 0, 0, target.width, target.height);
      setSize(`${picture.width} × ${picture.height}`);
      setState("drawn");
      picture.close();
    };
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return;
        observer.disconnect();
        // Formats that browsers don't know, such as TIFF, get a sign instead.
        void draw().catch(() => !gone && setState("none"));
      },
      { rootMargin: "300px" },
    );
    observer.observe(frame.current);
    return () => {
      gone = true;
      observer.disconnect();
    };
  }, [file, kind]);

  const Sign = kind === "media" ? FileVideo : FileImage;
  return (
    <div
      ref={frame}
      className="relative flex aspect-4/3 w-full items-center justify-center overflow-hidden bg-surface-muted"
    >
      {(kind !== "picture" || state === "none") && (
        <Sign className="size-8 text-muted" aria-hidden="true" />
      )}
      {address ? (
        // eslint-disable-next-line @next/next/no-img-element -- a data: address made on the device
        <img
          src={address}
          alt=""
          className="size-full object-contain"
          style={{ background: CHECKERBOARD }}
        />
      ) : (
        kind === "picture" &&
        state !== "none" && (
          <canvas
            ref={canvas}
            className="size-full object-contain"
            style={{
              background: state === "drawn" ? CHECKERBOARD : undefined,
            }}
          />
        )
      )}
      {size && (
        <span className="absolute right-1 bottom-1 rounded-sm bg-surface/90 px-1 text-[0.6875rem] text-muted tabular-nums">
          {size}
        </span>
      )}
    </div>
  );
};
