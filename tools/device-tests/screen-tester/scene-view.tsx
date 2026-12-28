"use client";

import { useEffect, useRef } from "react";

import { drawPattern } from "./draw";
import type { Scene } from "./logic";

const PLAIN: Partial<Record<Scene, string>> = {
  white: "#fff",
  black: "#000",
  red: "#f00",
  green: "#0f0",
  blue: "#00f",
  gray: "#808080",
};

/** Shows a pattern of single dots or thin lines. */
const Pattern = ({ kind }: { kind: "checker" | "grid" }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    /** Draws again when the window gets another size. */
    const draw = () => {
      if (canvas.current) drawPattern(canvas.current, kind);
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [kind]);
  return <canvas ref={canvas} className="block size-full" />;
};

/** Moves blocks across the screen at three speeds. */
const Motion = () => {
  const lanes = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const runs = [...(lanes.current?.children ?? [])].map((lane, index) =>
      lane.firstElementChild?.animate(
        [
          { transform: "translateX(-6rem)" },
          { transform: "translateX(100vw)" },
        ],
        { duration: [6000, 3000, 1500][index], iterations: Infinity },
      ),
    );
    return () => runs.forEach((run) => run?.cancel());
  }, []);
  return (
    <div
      ref={lanes}
      className="flex size-full flex-col justify-evenly overflow-hidden bg-[#808080]"
    >
      {["#fff", "#000", "#f00"].map((color) => (
        <div key={color}>
          <div className="h-24 w-24" style={{ background: color }} />
        </div>
      ))}
    </div>
  );
};

/** One full picture of the test. */
export const SceneView = ({ scene }: { scene: Scene }) => {
  const plain = PLAIN[scene];
  if (plain) return <div className="size-full" style={{ background: plain }} />;
  if (scene === "checker" || scene === "grid")
    return <Pattern key={scene} kind={scene} />;
  if (scene === "motion") return <Motion />;
  if (scene === "gradient")
    return (
      <div className="flex size-full flex-col">
        {["#fff", "#f00", "#0f0", "#00f"].map((color) => (
          <div
            key={color}
            className="flex-1"
            style={{ background: `linear-gradient(to right, #000, ${color})` }}
          />
        ))}
      </div>
    );
  return (
    <div className="size-full overflow-hidden bg-white p-6 text-black">
      {[10, 12, 14, 16, 20, 28].map((size) => (
        <p key={size} className="mb-4" style={{ fontSize: size }}>
          {size} px: The quick brown fox jumps over the lazy dog. 0123456789
          ₹1,25,000 Illl1 O0 rn m
        </p>
      ))}
    </div>
  );
};
