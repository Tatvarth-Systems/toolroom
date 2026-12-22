"use client";

import { useState } from "react";

import { useFigures } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";

import { leftText } from "../_kit/countdown";
import { TimerFace } from "../_kit/timer-face";
import { useCountdown } from "../_kit/use-countdown";
import { useAwake, useKeys, useTabTitle } from "../_kit/use-page";
import { PRESETS, toFields, toMs } from "./logic";

const MINUTE = 60_000;

/** Countdown timer with an alarm that rings on time even when the tab is in the background. */
const CountdownTimer = () => {
  const [sound, setSound] = useState(true);
  const { figure } = useFigures({ hours: "0", minutes: "5", seconds: "0" });
  const hours = figure("hours", { max: 99, integer: true });
  const minutes = figure("minutes", { max: 999, integer: true });
  const seconds = figure("seconds", { max: 59, integer: true });
  const timer = useCountdown({ sound, rings: 25 });
  const { status, left, total } = timer;

  const wrong = hours.error ?? minutes.error ?? seconds.error;
  const chosen = wrong
    ? 0
    : toMs(hours.number ?? 0, minutes.number ?? 0, seconds.number ?? 0);
  const idle = status === "idle";
  const done = status === "done";
  const running = status === "running";

  useAwake(running);
  useTabTitle(
    running || status === "paused"
      ? `${leftText(left)}${running ? "" : " paused"}`
      : done
        ? "Time's up!"
        : undefined,
  );

  /** Starts, pauses or carries on, whichever comes next. */
  const main = () => {
    if (running) timer.pause();
    else if (status === "paused") timer.resume();
    else if (done) timer.reset();
    else if (chosen > 0) timer.start(chosen);
  };
  useKeys({ " ": main, r: timer.reset });

  /** Fills the fields with a preset and starts it. */
  const preset = (ms: number) => {
    const fields = toFields(ms);
    hours.props.onChange(fields.hours);
    minutes.props.onChange(fields.minutes);
    seconds.props.onChange(fields.seconds);
    timer.start(ms);
  };

  return (
    <div className="space-y-5">
      <TimerFace
        time={leftText(idle ? chosen : left)}
        label={
          done
            ? "Time's up!"
            : running
              ? "Time left"
              : idle
                ? "Ready"
                : "Paused"
        }
        progress={idle ? 1 : total ? left / total : 0}
        finished={done}
      >
        <Button size="lg" onClick={main} disabled={idle && chosen <= 0}>
          {running
            ? "Pause"
            : done
              ? sound
                ? "Stop the alarm"
                : "OK"
              : idle
                ? "Start"
                : "Resume"}
        </Button>
        {!idle && (
          <>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => timer.extend(MINUTE)}
            >
              +1 minute
            </Button>
            <Button size="lg" variant="ghost" onClick={timer.reset}>
              Reset
            </Button>
          </>
        )}
      </TimerFace>
      {idle && (
        <div className="grid grid-cols-3 gap-3 sm:max-w-md">
          <NumberField label="Hours" {...hours.props} />
          <NumberField label="Minutes" {...minutes.props} />
          <NumberField label="Seconds" {...seconds.props} />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Quick start"
          className="flex flex-wrap gap-2"
        >
          {PRESETS.map((length) => (
            <Button
              key={length}
              variant="secondary"
              size="sm"
              onClick={() => preset(length * MINUTE)}
            >
              {length === 60 ? "1 hour" : `${length} min`}
            </Button>
          ))}
        </div>
        <Checkbox
          label="Sound an alarm"
          checked={sound}
          onChange={(event) => setSound(event.target.checked)}
        />
      </div>
      <p className="text-xs text-muted">
        Keep this tab open. Space starts and pauses, R resets.
      </p>
    </div>
  );
};

export default CountdownTimer;
