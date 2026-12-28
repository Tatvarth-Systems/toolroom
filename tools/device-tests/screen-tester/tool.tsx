"use client";

import { useCallback, useEffect, useState } from "react";
import { Hand, Maximize } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { useHydrated } from "@/lib/use-hydrated";

import { fillScreen } from "../_kit/full-screen";
import { ColorTest } from "./color-test";
import { refreshRate, SCENES } from "./logic";
import { TouchTest } from "./touch-test";

/** Frames that are timed for the refresh rate. */
const FRAMES = 90;

/** Tells whether the screen has a quality that CSS can ask for. */
const has = (query: string): boolean => window.matchMedia(`(${query})`).matches;

/** Lists what the browser knows about the screen. */
const Facts = () => {
  const [rate, setRate] = useState<number>();
  useEffect(() => {
    const times: number[] = [];
    /** Notes the time of a frame and asks for the next one. */
    const tick = (time: number) => {
      times.push(time);
      if (times.length > FRAMES) setRate(refreshRate(times));
      else frame = requestAnimationFrame(tick);
    };
    let frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  const { width, height } = window.screen;
  const scale = window.devicePixelRatio;
  const gamut = has("color-gamut: rec2020")
    ? "Rec. 2020"
    : has("color-gamut: p3")
      ? "Display P3"
      : "sRGB";
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <Stat
        label="Dots, as set now"
        value={`${Math.round(width * scale)} × ${Math.round(height * scale)}`}
      />
      <Stat
        label="Scale, with the zoom of the page"
        value={`${Math.round(scale * 100)}%`}
      />
      <Stat
        label="Pictures a second"
        value={rate ? `${rate} Hz` : "Measuring"}
      />
      <Stat label="Color range, at least" value={gamut} />
      <Stat
        label="High contrast (HDR)"
        value={has("dynamic-range: high") ? "Yes" : "No"}
      />
      <Stat
        label="Fingers at once"
        value={navigator.maxTouchPoints || "No touch"}
      />
    </dl>
  );
};

/** Screen Tester: full-screen colors and patterns, a touch test and what the browser knows about the screen. */
const ScreenTester = () => {
  const isHydrated = useHydrated();
  const [view, setView] = useState<number | "touch">();
  /** Goes back to the page. */
  const close = useCallback(() => setView(undefined), []);
  /** Opens a picture or the touch test over the whole screen. */
  const show = async (next: number | "touch") => {
    await fillScreen();
    setView(next);
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-dashed border-border-strong px-4 py-10 text-center">
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="lg" onClick={() => show(0)}>
            <Maximize aria-hidden="true" />
            Test the screen
          </Button>
          <Button size="lg" variant="secondary" onClick={() => show("touch")}>
            <Hand aria-hidden="true" />
            Test touch
          </Button>
        </div>
        <p className="text-sm text-muted">
          Wipe the screen first. Click, tap or press → for the next picture, and
          Esc to leave.
        </p>
      </div>
      <section aria-label="Pictures" className="space-y-2">
        <h2 className="font-sans text-sm font-semibold tracking-normal">
          Or start with one picture
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {SCENES.map(({ id, name, look }, index) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => show(index)}
                className="h-full w-full cursor-pointer rounded-lg border border-border bg-surface px-3 py-2 text-left text-sm hover:border-border-strong"
              >
                <span className="block font-medium">{name}</span>
                <span className="text-muted">{look}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {isHydrated && <Facts />}
      {typeof view === "number" && <ColorTest first={view} onClose={close} />}
      {view === "touch" && <TouchTest onClose={close} />}
    </div>
  );
};

export default ScreenTester;
