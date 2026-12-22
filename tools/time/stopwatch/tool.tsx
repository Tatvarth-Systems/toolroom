"use client";

import { useEffect, useState } from "react";

import { FigureTable } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";

import { clockOf } from "../_kit/countdown";
import { TimerFace } from "../_kit/timer-face";
import { useAwake, useKeys, useTabTitle } from "../_kit/use-page";
import {
  elapsed,
  lap,
  lapRows,
  preciseText,
  RESET,
  toggle,
  type Stopwatch as Watch,
} from "./logic";

const MOST_LAPS = 500;

/** Stopwatch with laps, to the hundredth of a second. */
const Stopwatch = () => {
  const [watch, setWatch] = useState<Watch>(RESET);
  const [now, setNow] = useState(0);
  const running = watch.since !== undefined;
  const total = elapsed(watch, now);
  const rows = lapRows(watch.laps);
  const fresh = !running && total === 0;

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    /** Redraws the time on every screen refresh. */
    const draw = () => {
      setNow(Date.now());
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  useAwake(running);
  useTabTitle(fresh ? undefined : clockOf(total));

  /** Applies a change at the exact moment of the key press or click. */
  const act = (change: (current: Watch, at: number) => Watch) => {
    const at = Date.now();
    setNow(at);
    setWatch((current) => change(current, at));
  };
  /** Ends a lap, while the watch is running. */
  const markLap = () => {
    if (running && rows.length < MOST_LAPS) act(lap);
  };
  /** Goes back to zero, once stopped. */
  const reset = () => {
    if (!running) act(() => RESET);
  };
  useKeys({ " ": () => act(toggle), l: markLap, r: reset });

  return (
    <div className="space-y-5">
      <TimerFace
        time={preciseText(total)}
        label={
          running
            ? `Lap ${rows.length + 1}: ${preciseText(total - (watch.laps.at(-1) ?? 0))}`
            : fresh
              ? "Ready"
              : "Stopped"
        }
      >
        <Button size="lg" onClick={() => act(toggle)}>
          {running ? "Stop" : fresh ? "Start" : "Carry on"}
        </Button>
        <Button
          size="lg"
          variant="secondary"
          onClick={running ? markLap : reset}
          disabled={fresh || (running && rows.length >= MOST_LAPS)}
        >
          {running ? "Lap" : "Reset"}
        </Button>
      </TimerFace>
      {rows.length > 0 && (
        <>
          <FigureTable
            caption="Laps"
            head={["Lap", "Lap time", "Total", "Note"]}
            rows={[...rows]
              .reverse()
              .map(({ number, time, total: at, mark }) => [
                String(number),
                preciseText(time),
                preciseText(at),
                mark ?? "",
              ])}
          />
          <CopyButton
            value={[
              "Lap\tLap time\tTotal",
              ...rows.map(({ number, time, total: at }) =>
                [number, preciseText(time), preciseText(at)].join("\t"),
              ),
            ].join("\n")}
            label="Copy laps"
          />
        </>
      )}
      <p className="text-xs text-muted">
        Space starts and stops, L marks a lap, R resets once stopped.
      </p>
    </div>
  );
};

export default Stopwatch;
