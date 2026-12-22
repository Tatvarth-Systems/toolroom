"use client";

import { useState } from "react";

import { useFigures } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { counted } from "../_kit/calendar";
import { leftText } from "../_kit/countdown";
import { TimerFace } from "../_kit/timer-face";
import { useCountdown } from "../_kit/use-countdown";
import { useAwake, useKeys, useTabTitle } from "../_kit/use-page";
import { phaseAfter, PHASES, setLength, type Phase } from "./logic";

const MINUTE = 60_000;
const OPTIONS = (Object.keys(PHASES) as Phase[]).map((value) => ({
  value,
  label: PHASES[value],
}));
const LENGTH = { min: 1, max: 180, integer: true };

/** Pomodoro timer that moves between focus rounds and breaks. */
const PomodoroTimer = () => {
  const [phase, setPhase] = useState<Phase>("focus");
  const [finished, setFinished] = useState(0);
  const [sound, setSound] = useState(true);
  const [auto, setAuto] = useState(false);
  const { figure } = useFigures({
    focus: "25",
    short: "5",
    long: "15",
    perSet: "4",
  });
  const lengths = {
    focus: figure("focus", LENGTH),
    short: figure("short", LENGTH),
    long: figure("long", LENGTH),
  };
  const perSet = figure("perSet", { min: 1, max: 12, integer: true });
  const rounds = perSet.number ?? 4;
  // A box being retyped falls back to the usual length instead of stopping the timer.
  const minutes = {
    focus: lengths.focus.number ?? 25,
    short: lengths.short.number ?? 5,
    long: lengths.long.number ?? 15,
  };

  const timer = useCountdown({
    sound,
    rings: 3,
    onDone: (endedAt) => {
      const count = finished + (phase === "focus" ? 1 : 0);
      const next = phaseAfter(phase, count, rounds);
      setFinished(count);
      setPhase(next);
      if (auto) timer.follow(minutes[next] * MINUTE, endedAt);
    },
  });
  const { status, left, total } = timer;
  const running = status === "running";
  const paused = status === "paused";
  const waiting = !running && !paused;
  const shown = waiting ? minutes[phase] * MINUTE : left;

  useAwake(running);
  useTabTitle(
    running || paused
      ? `${leftText(left)} ${PHASES[phase]}`
      : status === "done"
        ? `Next: ${PHASES[phase]}`
        : undefined,
  );

  /** Starts, pauses or carries on, whichever comes next. */
  const main = () => {
    if (running) timer.pause();
    else if (paused) timer.resume();
    else timer.start(minutes[phase] * MINUTE);
  };
  useKeys({ " ": main });

  /** Moves to a phase and waits for the start button. */
  const choose = (next: Phase) => {
    timer.reset();
    setPhase(next);
  };

  return (
    <div className="space-y-5">
      <SegmentedControl
        label="Phase"
        options={OPTIONS}
        value={phase}
        onChange={choose}
      />
      <TimerFace
        time={leftText(shown)}
        label={
          status === "done"
            ? `${phase === "focus" ? "Break over" : "Round finished"}. Next: ${PHASES[phase].toLowerCase()}`
            : `${PHASES[phase]}${paused ? ", paused" : ""}, round ${phase === "focus" ? (finished % rounds) + 1 : ((Math.max(finished, 1) - 1) % rounds) + 1} of ${rounds}`
        }
        progress={waiting ? 1 : total ? left / total : 0}
        finished={status === "done"}
      >
        <Button size="lg" onClick={main}>
          {running
            ? "Pause"
            : paused
              ? "Resume"
              : phase === "focus"
                ? "Start focus"
                : "Start break"}
        </Button>
        <Button
          size="lg"
          variant="secondary"
          onClick={() =>
            // A skipped focus round doesn't count as finished.
            choose(phase === "focus" ? "short" : "focus")
          }
        >
          Skip
        </Button>
        {(running || paused) && (
          <Button size="lg" variant="ghost" onClick={timer.reset}>
            Restart round
          </Button>
        )}
      </TimerFace>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm" role="status">
          {`${counted(finished, "focus round")} finished, ${counted(finished * minutes.focus, "minute")}`}
        </p>
        {finished > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setFinished(0)}>
            Clear the count
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <NumberField label="Focus" suffix="min" {...lengths.focus.props} />
        <NumberField
          label="Short break"
          suffix="min"
          {...lengths.short.props}
        />
        <NumberField label="Long break" suffix="min" {...lengths.long.props} />
        <NumberField label="Rounds in a set" {...perSet.props} />
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Checkbox
          label="Start the next round by itself"
          checked={auto}
          onChange={(event) => setAuto(event.target.checked)}
        />
        <Checkbox
          label="Sound at the end"
          checked={sound}
          onChange={(event) => setSound(event.target.checked)}
        />
      </div>
      <p className="text-xs text-muted">
        {`A full set takes ${counted(setLength(minutes.focus, minutes.short, minutes.long, rounds), "minute")}. New lengths apply from the next round. Keep this tab open. Space starts and pauses.`}
      </p>
    </div>
  );
};

export default PomodoroTimer;
