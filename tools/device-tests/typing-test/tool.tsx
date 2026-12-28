"use client";

import { useEffect, useId, useRef, useState } from "react";
import { RotateCcw, Shuffle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Stat } from "@/components/ui/stat";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import {
  cleanTyped,
  countStrokes,
  hardest,
  isComplete,
  NO_STROKES,
  pickWords,
  scoreTyping,
  type Result,
} from "./logic";
import { LANGUAGES, type Language } from "./texts";

const LENGTHS = [
  { value: "1", label: "1 min" },
  { value: "2", label: "2 min" },
  { value: "5", label: "5 min" },
  { value: "10", label: "10 min" },
] as const;

/** Words shown as one block; the next block stands below, so that the eye can run ahead. */
const BLOCK = 24;
/** Words a minute that nobody types, so that the text never runs out. */
const PLENTY = 220;
/** Earlier tries that stay in the list. */
const MOST_TRIES = 5;

const FRESH = {
  typed: "",
  /** What the count of keystrokes has seen. Behind `typed` while a letter is being put together. */
  counted: "",
  strokes: NO_STROKES,
  start: undefined as number | undefined,
  end: undefined as number | undefined,
};

/** Writes seconds as minutes and seconds. */
const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Typing Test: measures speed and accuracy in English, Hindi or with an own text. */
const TypingTest = () => {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [language, setLanguage] = useState<Language>("en");
  const [length, setLength] = useState<(typeof LENGTHS)[number]["value"]>("1");
  const [own, setOwn] = useState("");
  const [round, setRound] = useState(0);
  const [work, setWork] = useState(FRESH);
  const [now, setNow] = useState(0);
  const [tries, setTries] = useState<readonly Result[]>([]);

  const limit = Number(length) * 60;
  const words = pickWords(language, own, round, Number(length) * PLENTY);
  const { typed, strokes, start, end } = work;
  const passed =
    start === undefined
      ? 0
      : Math.min(limit, Math.max(0, (end ?? now) - start) / 1000);
  const isOver = end !== undefined || passed >= limit;
  const isRunning = start !== undefined && !isOver;
  const result = scoreTyping(typed, words, strokes, passed);
  const parts = typed.normalize("NFC").split(" ");
  const place = parts.length - 1;
  const block = Math.floor(place / BLOCK) * BLOCK;
  const missed = hardest(strokes);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(timer);
  }, [isRunning]);

  /** Takes over what was typed. Letters that are still being put together are counted when they are finished. */
  const type = (value: string, isComposing: boolean, time: number) => {
    if (isOver || !words.length) return;
    if (start !== undefined && time - start >= limit * 1000) {
      setNow(time);
      return;
    }
    const next = isComposing ? value : cleanTyped(value);
    if (!next && start === undefined) return;
    setNow(time);
    setWork({
      typed: next,
      counted: isComposing ? work.counted : next,
      strokes: isComposing
        ? strokes
        : countStrokes(strokes, work.counted, next, words),
      start: start ?? time,
      end: !isComposing && isComplete(next, words) ? time : undefined,
    });
  };

  /** Starts over, with the same text or another one, and keeps a finished result. */
  const restart = (by = 0) => {
    if (isOver) setTries([result, ...tries].slice(0, MOST_TRIES));
    setWork(FRESH);
    setRound(round + by);
    field.current?.focus();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          label="Text"
          options={LANGUAGES}
          value={language}
          onChange={(value) => {
            setLanguage(value);
            setWork(FRESH);
          }}
        />
        <SegmentedControl
          label="Time"
          options={LENGTHS}
          value={length}
          onChange={(value) => {
            setLength(value);
            setWork(FRESH);
          }}
        />
      </div>
      {language === "own" && (
        <div className="space-y-1.5">
          <label htmlFor={`${id}-own`} className="text-sm font-medium">
            Your text
          </label>
          <Textarea
            id={`${id}-own`}
            rows={4}
            value={own}
            placeholder="Paste a passage, for example from an old exam."
            onChange={(event) => {
              setOwn(event.target.value);
              setWork(FRESH);
            }}
          />
        </div>
      )}
      <div className="flex items-baseline justify-between gap-4 tabular-nums">
        <p role="timer" className="font-mono text-3xl font-semibold">
          {clock(Math.ceil(limit - passed))}
        </p>
        <p className="text-sm text-muted">
          {passed >= 3 && !isOver
            ? `${Math.round(result.net)} words a minute, ${Math.round(result.accuracy)}% right`
            : isOver
              ? "Finished"
              : isRunning
                ? "The clock is running."
                : "The clock starts with your first letter."}
        </p>
      </div>
      {words.length > 0 && (
        <div
          lang={language === "own" ? undefined : language}
          className="min-h-40 rounded-card border border-border bg-surface-muted p-4 text-lg leading-9 sm:text-xl sm:leading-10"
        >
          {[block, block + BLOCK].map((from) => (
            <p key={from} className={cn(from > block && "opacity-60")}>
              {words.slice(from, from + BLOCK).map((word, index) => {
                const at = from + index;
                const isWrong =
                  at < place
                    ? parts[at] !== word
                    : at === place && !word.startsWith(parts[at]);
                return (
                  <span key={at}>
                    <span
                      data-current={at === place || undefined}
                      className={cn(
                        "rounded px-0.5",
                        at < place && "text-success",
                        at === place &&
                          "bg-orange-200 text-stone-950 dark:bg-orange-300",
                        isWrong &&
                          (at === place
                            ? "bg-red-200 dark:bg-red-300"
                            : "text-danger line-through"),
                      )}
                    >
                      {word}
                    </span>{" "}
                  </span>
                );
              })}
            </p>
          ))}
        </div>
      )}
      <div className="space-y-1.5">
        <label htmlFor={`${id}-typed`} className="text-sm font-medium">
          Type here
        </label>
        <Textarea
          ref={field}
          id={`${id}-typed`}
          rows={3}
          value={typed}
          readOnly={isOver}
          disabled={!words.length}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          onChange={(event) =>
            type(
              event.target.value,
              "isComposing" in event.nativeEvent &&
                event.nativeEvent.isComposing === true,
              event.timeStamp,
            )
          }
          onCompositionEnd={(event) =>
            type(event.currentTarget.value, false, event.timeStamp)
          }
          onPaste={(event) => event.preventDefault()}
          onDrop={(event) => event.preventDefault()}
          className="text-lg"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant={isOver ? "primary" : "secondary"}
          onClick={() => restart()}
        >
          <RotateCcw aria-hidden="true" />
          Start again
        </Button>
        {language !== "own" && (
          <Button variant="secondary" onClick={() => restart(1)}>
            <Shuffle aria-hidden="true" />
            Another text
          </Button>
        )}
      </div>
      {isOver && (
        <section aria-label="Result" role="status" className="space-y-3">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <Stat
              label="Words a minute"
              value={Math.round(result.net)}
              className="border-accent"
            />
            <Stat
              label="Keystrokes right"
              value={`${result.accuracy.toFixed(1)}%`}
            />
            <Stat
              label="With mistakes counted in"
              value={Math.round(result.gross)}
            />
            <Stat label="Wrong words" value={result.wrongWords} />
            <Stat
              label="Keystrokes an hour"
              value={Math.round(result.hourly).toLocaleString("en-IN")}
            />
          </dl>
          {missed.length > 0 && (
            <p className="text-sm">
              <span className="font-medium">Missed most:</span>{" "}
              <span className="text-muted">{missed.join(", ")}</span>
            </p>
          )}
        </section>
      )}
      {tries.length > 0 && (
        <p className="text-sm">
          <span className="font-medium">Earlier tries:</span>{" "}
          <span className="text-muted">
            {tries
              .map(
                ({ net, accuracy }) =>
                  `${Math.round(net)} at ${Math.round(accuracy)}%`,
              )
              .join(", ")}
          </span>
        </p>
      )}
    </div>
  );
};

export default TypingTest;
