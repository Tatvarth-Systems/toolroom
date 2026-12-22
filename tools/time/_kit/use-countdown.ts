"use client";

import { useEffect, useEffectEvent, useState } from "react";

import { createAlarm } from "./alarm";
import {
  begin,
  extend,
  IDLE,
  leftOf,
  pause,
  resume,
  settle,
  type Countdown,
} from "./countdown";

/** Runs a countdown with an alarm that keeps time in background tabs. */
export const useCountdown = ({
  sound,
  rings,
  onDone,
}: {
  sound: boolean;
  /** How many times the alarm repeats, a little over a second each. */
  rings: number;
  /** Called once at the end, with the moment it was due. */
  onDone?: (endedAt: number) => void;
}) => {
  const [state, setState] = useState<Countdown>(IDLE);
  const [now, setNow] = useState(0);
  const [alarm] = useState(() => createAlarm(rings));

  /** Notes the time, keeps the alarm in step and finishes when it is due. */
  const tick = useEffectEvent(() => {
    const at = Date.now();
    setNow(at);
    if (state.status !== "running") return;
    alarm.follow(sound ? leftOf(state, at) / 1000 : undefined);
    const next = settle(state, at);
    if (next === state) return;
    setState(next);
    if (next.status === "done") onDone?.(next.endedAt);
  });

  const running = state.status === "running";
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running]);

  useEffect(() => () => alarm.close(), [alarm]);

  /** Applies a change made by the visitor, silencing any alarm. */
  const act = (change: (current: Countdown, at: number) => Countdown) => {
    const at = Date.now();
    alarm.prepare();
    alarm.stop();
    const next = change(state, at);
    setNow(at);
    setState(next);
    if (next.status === "running" && sound)
      alarm.follow(leftOf(next, at) / 1000);
  };

  return {
    status: state.status,
    left: leftOf(state, now),
    total: state.status === "idle" ? 0 : state.total,
    start: (ms: number) => act((_, at) => begin(ms, at)),
    pause: () => act(pause),
    resume: () => act(resume),
    extend: (ms: number) => act((current, at) => extend(current, ms, at)),
    reset: () => act(() => IDLE),
    /** Starts the next countdown from the moment the last one ended, without cutting off its alarm. */
    follow: (ms: number, endedAt: number) => {
      const at = Date.now();
      setNow(at);
      // After a long gap the computer was asleep, so the next one begins now instead.
      setState(begin(ms, at - endedAt > 60_000 ? at : endedAt));
    },
  };
};
