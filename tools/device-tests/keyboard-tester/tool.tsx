"use client";

import { useEffect, useRef, useState } from "react";
import { Keyboard, RotateCcw, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Stat } from "@/components/ui/stat";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";

import { KEYS, LAYOUTS, SILENT, sizeOf, type Layout } from "./layouts";
import {
  EMPTY,
  nameOf,
  pressKey,
  releaseAll,
  releaseKey,
  summarize,
  tapKey,
} from "./logic";

/** Presses of Escape in a row that end the test, so that nobody is caught without a mouse. */
const WAY_OUT = 3;

/** Tells whether the visitor uses a Mac. Only for use in the browser. */
const isMac = (): boolean => /Mac/.test(navigator.platform);

/** Keyboard Tester: lights up each key that works and finds the ones that don't. */
const KeyboardTester = () => {
  const isHydrated = useHydrated();
  const [chosen, setChosen] = useState<Layout>();
  const [isOn, setIsOn] = useState(false);
  const [test, setTest] = useState(EMPTY);
  const escapes = useRef(0);
  const layout = chosen ?? (isHydrated && isMac() ? "mac" : "full");
  const { total, done, left, others, bouncing } = summarize(test, layout);
  const size = sizeOf(layout);
  const last = test.log[0];

  useEffect(() => {
    if (!isOn) return;
    /** Notes a key and keeps the browser from acting on it. */
    const onKeyDown = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();
      const { code, key, repeat, timeStamp: time } = event;
      if (repeat) return;
      const note = code === "CapsLock" && isMac() ? tapKey : pressKey;
      setTest((current) =>
        note(current, { code: code || key || "Unknown", key, time }),
      );
      escapes.current = code === "Escape" ? escapes.current + 1 : 0;
      if (escapes.current < WAY_OUT) return;
      escapes.current = 0;
      setIsOn(false);
      setTest(releaseAll);
    };
    /** Notes that a key was let go. */
    const onKeyUp = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();
      const { code, key, timeStamp: time } = event;
      const note = code === "CapsLock" && isMac() ? tapKey : releaseKey;
      setTest((current) =>
        note(current, { code: code || key || "Unknown", key, time }),
      );
    };
    /** Lets go of everything, because a key released elsewhere isn't reported. */
    const onBlur = () => setTest(releaseAll);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("blur", onBlur);
    };
  }, [isOn]);

  /** Starts or stops listening. */
  const toggle = () => {
    escapes.current = 0;
    setTest(releaseAll);
    setIsOn(!isOn);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label="Keyboard"
          options={LAYOUTS}
          value={layout}
          onChange={setChosen}
        />
        <div className="flex flex-wrap gap-2">
          <Button onClick={toggle} variant={isOn ? "secondary" : "primary"}>
            {isOn ? (
              <Square aria-hidden="true" />
            ) : (
              <Keyboard aria-hidden="true" />
            )}
            {isOn ? "Stop" : "Start the test"}
          </Button>
          <Button variant="ghost" onClick={() => setTest(EMPTY)}>
            <RotateCcw aria-hidden="true" />
            Reset
          </Button>
        </div>
      </div>
      <p role="status" className="text-sm text-muted">
        {isOn
          ? "Press every key once. Press Esc three times in a row to stop. Don’t combine Ctrl or Command with W, T, N or Q: the browser still acts on those."
          : "Start the test, then press every key once. Each key that works turns green."}
        {layout === "mac" && " Hold fn for F1 to F12."}
      </p>
      <div
        role="region"
        aria-label="Keyboard"
        tabIndex={0}
        className={cn(
          "overflow-x-auto rounded-card border bg-surface-muted p-3 sm:p-4",
          isOn ? "border-accent" : "border-border",
        )}
      >
        <div
          className="relative"
          style={{
            aspectRatio: `${size.width} / ${size.height}`,
            minWidth: `${size.width * 1.9}rem`,
          }}
        >
          {KEYS[layout].map((key) => {
            const isDown = test.held.includes(key.code);
            const count = test.counts[key.code] ?? 0;
            const isSilent = SILENT.has(key.code);
            return (
              <div
                key={key.code}
                title={
                  isSilent
                    ? "This key isn't reported to web pages"
                    : `${nameOf(key.code, layout)}: ${count ? `pressed ${count} times` : "not pressed yet"}`
                }
                className="absolute p-[1.5px]"
                style={{
                  left: `${(key.x / size.width) * 100}%`,
                  top: `${(key.y / size.height) * 100}%`,
                  width: `${(key.width / size.width) * 100}%`,
                  height: `${(key.height / size.height) * 100}%`,
                }}
              >
                <div
                  data-key={key.code}
                  data-state={isDown ? "down" : count ? "done" : "new"}
                  className={cn(
                    "flex size-full items-center justify-center overflow-hidden rounded border border-border-strong bg-surface text-[10px] leading-none font-medium",
                    count > 0 &&
                      "border-emerald-600 bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-50",
                    test.bounces[key.code] &&
                      "border-amber-600 bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-50",
                    isDown &&
                      "border-orange-700 bg-orange-700 text-white dark:bg-orange-600 dark:text-white",
                    isSilent && "border-dashed bg-transparent text-muted",
                  )}
                >
                  {key.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Keys that work" value={`${done} of ${total}`} />
        <Stat label="Held now" value={test.held.length} />
        <Stat label="Most at once" value={test.most} />
        <Stat
          label="Last key"
          value={last ? nameOf(last.code, layout) : "None"}
          className="[&_dd]:truncate [&_dd]:text-lg"
        />
      </dl>
      {bouncing.length > 0 && (
        <p className="text-sm text-warning">
          Pressed twice within a blink:{" "}
          {bouncing.map((code) => nameOf(code, layout)).join(", ")}. If you
          pressed only once, the switch bounces.
        </p>
      )}
      {done > 0 && (
        <p className="text-sm">
          {left.length > 0 ? (
            <>
              <span className="font-medium">Not pressed yet:</span>{" "}
              <span className="text-muted">
                {left.map((code) => nameOf(code, layout)).join(", ")}
              </span>
            </>
          ) : (
            <span className="font-medium text-success">
              Every key of this keyboard works.
            </span>
          )}
        </p>
      )}
      {others.length > 0 && (
        <p className="text-sm">
          <span className="font-medium">
            Works too, but isn’t in the picture:
          </span>{" "}
          <span className="text-muted">
            {others.map((code) => nameOf(code, layout)).join(", ")}
          </span>
        </p>
      )}
      {last && (
        <section aria-label="Last presses" className="space-y-2">
          <h2 className="font-sans text-sm font-semibold tracking-normal">
            Last presses
          </h2>
          <ol className="flex flex-wrap gap-2 font-mono text-xs">
            {test.log.map(({ id, code, key }) => (
              <li
                key={id}
                className="rounded border border-border bg-surface px-2 py-1"
              >
                {code}{" "}
                <span className="text-muted">
                  types {key === " " ? "a space" : key}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
};

export default KeyboardTester;
