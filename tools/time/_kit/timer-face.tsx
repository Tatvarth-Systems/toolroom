"use client";

import { useRef, type ReactNode } from "react";
import { Maximize } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";

/** A large clock with its buttons, which can fill the screen for a room to see. */
export const TimerFace = ({
  time,
  label,
  progress,
  finished,
  children,
}: {
  time: string;
  label: string;
  /** Part still to go, from 1 down to 0; left out when there is no end. */
  progress?: number;
  finished?: boolean;
  children: ReactNode;
}) => {
  const face = useRef<HTMLDivElement>(null);
  // iPhones can't show parts of a page full screen, so the button is left out there.
  const canFill = useHydrated() && document.fullscreenEnabled;

  /** Fills the screen, or goes back. */
  const toggle = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void face.current?.requestFullscreen().catch(() => {});
  };

  return (
    <div
      ref={face}
      className="group relative flex flex-col items-center justify-center gap-5 rounded-card border border-border-strong bg-surface-muted px-4 py-10 [&:fullscreen]:rounded-none [&:fullscreen]:border-0"
    >
      <p
        role={finished ? "alert" : undefined}
        className={cn(
          "text-center text-sm font-medium text-muted",
          finished && "text-base text-success",
        )}
      >
        {label}
      </p>
      <p
        role="timer"
        className={cn(
          "font-mono text-6xl font-semibold tracking-tight tabular-nums sm:text-8xl [:fullscreen>&]:text-[18vw]",
          finished && "text-success",
        )}
      >
        {time}
      </p>
      {progress !== undefined && (
        <div
          aria-hidden="true"
          className="h-1.5 w-full max-w-md overflow-hidden rounded-full bg-border"
        >
          <div
            className="h-full origin-left rounded-full bg-accent"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      )}
      <div className="flex flex-wrap justify-center gap-2">{children}</div>
      {canFill && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Full screen"
          onClick={toggle}
          className="absolute top-2 right-2"
        >
          <Maximize aria-hidden="true" />
        </Button>
      )}
    </div>
  );
};
