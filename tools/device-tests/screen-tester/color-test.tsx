"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import { cn } from "@/lib/utils";

import { Cover } from "./cover";
import { SCENES, stepScene } from "./logic";
import { SceneView } from "./scene-view";

/** Time in milliseconds after which the hint makes way for the picture. */
const HINT = 5000;

const BUTTON =
  "flex size-9 cursor-pointer items-center justify-center rounded-md hover:bg-white/20 [&_svg]:size-5";

/** Goes through all pictures, one after the other, over the whole screen. */
export const ColorTest = ({
  first,
  onClose,
}: {
  first: number;
  onClose: () => void;
}) => {
  const [index, setIndex] = useState(first);
  const [hidden, setHidden] = useState(-1);
  const { id, name, look } = SCENES[index];
  const isHidden = hidden === index;

  useEffect(() => {
    const timer = setTimeout(() => setHidden(index), HINT);
    return () => clearTimeout(timer);
  }, [index]);

  useEffect(() => {
    /** Moves on with the arrows or the space bar. */
    const onKeyDown = (event: KeyboardEvent) => {
      const by = { ArrowRight: 1, " ": 1, ArrowLeft: -1 }[event.key];
      if (!by) return;
      event.preventDefault();
      setHidden(-1);
      setIndex((now) => stepScene(now, by));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  /** Moves on by a step and shows the hint again. */
  const step = (by: number) => {
    setHidden(-1);
    setIndex(stepScene(index, by));
  };

  return (
    <Cover label="Screen test" onClose={onClose}>
      <div
        data-scene={id}
        className={cn("absolute inset-0", isHidden && "cursor-none")}
        onClick={() => step(1)}
      >
        <SceneView scene={id} />
      </div>
      <div
        className={cn(
          "absolute bottom-4 left-1/2 flex w-[min(40rem,calc(100%-1.5rem))] -translate-x-1/2 items-center gap-2 rounded-lg bg-black/85 px-3 py-2 text-white ring-1 ring-white/40",
          isHidden && "sr-only",
        )}
      >
        <button
          type="button"
          aria-label="Previous"
          className={BUTTON}
          onClick={() => step(-1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <p role="status" className="min-w-0 flex-1 text-center text-sm">
          <span className="font-semibold">
            {name}, {index + 1} of {SCENES.length}.
          </span>{" "}
          {look}
        </p>
        <button
          type="button"
          aria-label="Next"
          className={BUTTON}
          onClick={() => step(1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Close"
          className={BUTTON}
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </button>
      </div>
    </Cover>
  );
};
