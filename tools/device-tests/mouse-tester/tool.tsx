"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { cn } from "@/lib/utils";

import {
  BUTTONS,
  pressButton,
  releaseButton,
  reportRate,
  STILL_WHEEL,
  turnWheel,
  usualRate,
  type Clicks,
} from "./logic";

/** Reports kept for working out the rate. */
const MOST_REPORTS = 1500;

/** Mouse Tester: counts buttons, wheel steps and accidental double clicks, and measures the report rate. */
const MouseTester = () => {
  const area = useRef<HTMLDivElement>(null);
  const [clicks, setClicks] = useState<Clicks>({});
  const [wheel, setWheel] = useState(STILL_WHEEL);
  const [rate, setRate] = useState<number>();
  const bounces = Object.values(clicks).reduce(
    (sum, { bounces }) => sum + bounces,
    0,
  );
  const gap = clicks[0]?.gap;
  const usual = rate && usualRate(rate);

  useEffect(() => {
    const element = area.current;
    if (!element) return;
    let times: number[] = [];
    let shown = 0;
    /** Counts a press and keeps the browser from acting on it. */
    const onDown = (event: MouseEvent) => {
      if (event.button) event.preventDefault();
      setClicks((all) => pressButton(all, event.button, event.timeStamp));
    };
    /** Notes a release, also outside of the area. */
    const onUp = (event: MouseEvent) => {
      // Back and Forward would leave the page.
      if (element.contains(event.target as Node)) event.preventDefault();
      setClicks((all) => releaseButton(all, event.button, event.timeStamp));
    };
    /** Counts a step of the wheel without moving the page. */
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setWheel((all) =>
        turnWheel(all, {
          x: event.deltaX,
          y: event.deltaY,
          time: event.timeStamp,
        }),
      );
    };
    /** Collects every report of the mouse, also those that the browser bundles. */
    const onMove = (event: Event) => {
      if (!(event instanceof PointerEvent) || event.pointerType !== "mouse")
        return;
      const parts = event.getCoalescedEvents?.() ?? [];
      const reports = (parts.length ? parts : [event]).map(
        ({ timeStamp }) => timeStamp,
      );
      times = [...times, ...reports].slice(-MOST_REPORTS);
      if (event.timeStamp - shown < 300) return;
      shown = event.timeStamp;
      const measured = reportRate(times);
      if (measured) setRate(measured);
    };
    /** Keeps menus and new tabs away. */
    const stay = (event: Event) => event.preventDefault();
    const move =
      "onpointerrawupdate" in window ? "pointerrawupdate" : "pointermove";
    element.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    element.addEventListener("wheel", onWheel, { passive: false });
    element.addEventListener(move, onMove);
    element.addEventListener("contextmenu", stay);
    element.addEventListener("auxclick", stay);
    return () => {
      element.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      element.removeEventListener("wheel", onWheel);
      element.removeEventListener(move, onMove);
      element.removeEventListener("contextmenu", stay);
      element.removeEventListener("auxclick", stay);
    };
  }, []);

  /** Starts over. */
  const reset = () => {
    setClicks({});
    setWheel(STILL_WHEEL);
    setRate(undefined);
  };

  return (
    <div className="space-y-5">
      <div
        ref={area}
        data-area
        className="flex min-h-72 flex-col items-center justify-center gap-6 rounded-card border-2 border-dashed border-border-strong bg-surface-muted p-4 text-center select-none"
      >
        <p className="text-sm text-muted">
          Click every button in here, turn the wheel and move in circles.
        </p>
        <ul className="grid w-full max-w-2xl grid-cols-2 gap-2 sm:grid-cols-5">
          {BUTTONS.map(({ button, name }) => {
            const presses = clicks[button];
            return (
              <li
                key={button}
                data-button={button}
                className={cn(
                  "rounded-lg border border-border-strong bg-surface px-2 py-3 text-sm",
                  presses &&
                    "border-emerald-600 bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-50",
                  presses?.bounces &&
                    "border-amber-600 bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-50",
                  presses?.isDown &&
                    "border-orange-700 bg-orange-700 text-white dark:bg-orange-600 dark:text-white",
                )}
              >
                <span className="block font-medium">{name}</span>
                <span className="tabular-nums">{presses?.count ?? 0}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          role="status"
          className={cn("text-sm text-muted", bounces > 0 && "text-warning")}
        >
          {bounces > 0
            ? `${bounces} ${bounces === 1 ? "click" : "clicks"} came faster than a hand can click. If you pressed once each time, the switch is worn.`
            : "No accidental double clicks so far. Click slowly 20 times to be sure."}
        </p>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RotateCcw aria-hidden="true" />
          Reset
        </Button>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Wheel up" value={wheel.up} />
        <Stat label="Wheel down" value={wheel.down} />
        <Stat label="Wheel left or right" value={wheel.left + wheel.right} />
        <Stat label="Wheel jumps back" value={wheel.jumps} />
        <Stat
          label="Between the last two left clicks"
          value={
            gap === undefined
              ? "–"
              : gap < 10_000
                ? `${Math.round(gap)} ms`
                : "Over 10 s"
          }
        />
        <Stat
          label="Reports a second, measured"
          value={rate ? `${rate} Hz` : "–"}
        />
        <Stat
          label="Nearest usual setting"
          value={rate ? (usual ? `${usual} Hz` : "None") : "–"}
        />
      </dl>
    </div>
  );
};

export default MouseTester;
