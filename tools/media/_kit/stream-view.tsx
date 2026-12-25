"use client";

import { useEffect, useImperativeHandle, useRef, type RefObject } from "react";

import { cn } from "@/lib/utils";

/** Shows what a camera or the screen gives right now. */
export const StreamView = ({
  stream,
  view,
  label,
  isMirrored = false,
  className,
}: {
  stream: MediaStream;
  /** Receives the video element. */
  view: RefObject<HTMLVideoElement | null>;
  label: string;
  isMirrored?: boolean;
  className?: string;
}) => {
  const element = useRef<HTMLVideoElement>(null);
  useImperativeHandle(view, () => element.current!);
  useEffect(() => {
    const video = element.current;
    if (!video) return;
    video.srcObject = stream;
    // Closing the page while it starts is no error.
    void video.play().catch(() => {});
    return () => {
      video.srcObject = null;
    };
  }, [stream]);
  return (
    <video
      ref={element}
      muted
      playsInline
      aria-label={label}
      className={cn(
        "max-h-[70vh] w-full rounded-md bg-black",
        isMirrored && "-scale-x-100",
        className,
      )}
    />
  );
};
