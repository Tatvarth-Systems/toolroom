"use client";

import { useEffect, useRef, useState } from "react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";

import { evaluate, formatAnswer, type AngleMode } from "./logic";

const ANGLES = [
  { value: "deg", label: "Degrees" },
  { value: "rad", label: "Radians" },
] as const;

type Key = {
  label: string;
  /** What the key types; keys without it do something else. */
  text?: string;
  action?: "clear" | "back" | "equals";
  /** Read out instead of the label. */
  name?: string;
  kind?: "digit" | "operator";
};

/** Builds a number key. */
const digit = (label: string): Key => ({ label, text: label, kind: "digit" });
/** Builds a key for + − × ÷. */
const operator = (label: string, name: string): Key => ({
  label,
  name,
  text: label,
  kind: "operator",
});

const KEYS: readonly Key[] = [
  { label: "sin", text: "sin(" },
  { label: "cos", text: "cos(" },
  { label: "tan", text: "tan(" },
  { label: "ln", text: "ln(", name: "natural log" },
  { label: "log", text: "log(", name: "log base 10" },
  { label: "sin⁻¹", text: "asin(", name: "inverse sine" },
  { label: "cos⁻¹", text: "acos(", name: "inverse cosine" },
  { label: "tan⁻¹", text: "atan(", name: "inverse tangent" },
  { label: "π", text: "π", name: "pi" },
  { label: "e", text: "e" },
  { label: "x²", text: "^2", name: "squared" },
  { label: "xʸ", text: "^", name: "to the power of" },
  { label: "√", text: "√(", name: "square root" },
  { label: "∛", text: "cbrt(", name: "cube root" },
  { label: "n!", text: "!", name: "factorial" },
  { label: "(", text: "(", name: "open bracket" },
  { label: ")", text: ")", name: "close bracket" },
  { label: "nCr", text: "nCr(", name: "combinations" },
  { label: ",", text: ", ", name: "comma" },
  { label: "%", text: "%", name: "percent" },
  digit("7"),
  digit("8"),
  digit("9"),
  { label: "⌫", action: "back", name: "delete" },
  { label: "AC", action: "clear", name: "clear all" },
  digit("4"),
  digit("5"),
  digit("6"),
  operator("×", "times"),
  operator("÷", "divided by"),
  digit("1"),
  digit("2"),
  digit("3"),
  operator("+", "plus"),
  operator("−", "minus"),
  digit("0"),
  digit("."),
  { label: "Ans", text: "Ans", name: "last answer" },
  { label: "EXP", text: "e", name: "times ten to the power" },
  { label: "=", action: "equals", name: "equals" },
];

const MAX_HISTORY = 20;

type Entry = { id: number; sum: string; answer: number };

/** Scientific calculator with a typed sum, a keypad and a list of earlier answers. */
const ScientificCalculator = () => {
  const box = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("2 × sin(30) + √(16)");
  const [angle, setAngle] = useState<AngleMode>("deg");
  const [history, setHistory] = useState<Entry[]>([]);
  const [caret, setCaret] = useState<number>();

  const ans = history[0]?.answer ?? 0;
  const result = evaluate(text, angle, ans);
  // After =, the answer stays on the display until a new sum is typed.
  const shown = result.ok
    ? result.value
    : !text && history.length > 0
      ? ans
      : undefined;

  // Changing the text throws the cursor to the end, so put it back after a key types mid-sum.
  useEffect(() => {
    const input = box.current?.querySelector("input");
    if (caret !== undefined && input === document.activeElement)
      input?.setSelectionRange(caret, caret);
  }, [caret, text]);

  /** Takes a new sum; one that starts with an operator carries on from the last answer. */
  const change = (next: string, at?: number) => {
    const carries = !text && history.length > 0 && /^[+×÷*/^!%−-]/.test(next);
    setText(carries ? `Ans${next}` : next);
    setCaret(at === undefined ? undefined : at + (carries ? 3 : 0));
  };

  /** Moves the sum into the history and starts a new one. */
  const finish = () => {
    if (!result.ok) return;
    setHistory((current) =>
      [
        {
          id: (current[0]?.id ?? 0) + 1,
          sum: text.trim(),
          answer: result.value,
        },
        ...current,
      ].slice(0, MAX_HISTORY),
    );
    setText("");
    setCaret(undefined);
  };

  /** Handles a keypad press, typing at the cursor. */
  const press = (key: Key) => {
    const input = box.current?.querySelector("input");
    // While the box has focus its own cursor is right; otherwise carry on after the last key.
    const focused = input === document.activeElement ? input : undefined;
    const start = focused?.selectionStart ?? caret ?? text.length;
    const end = focused?.selectionEnd ?? caret ?? text.length;
    if (key.action === "equals") finish();
    else if (key.action === "clear") change("");
    else if (key.action === "back") {
      const from = start === end ? Math.max(0, start - 1) : start;
      change(text.slice(0, from) + text.slice(end), from);
    } else if (key.text)
      change(
        text.slice(0, start) + key.text + text.slice(end),
        start + key.text.length,
      );
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-x-8">
      <div className="space-y-4">
        <div
          ref={box}
          onSelect={() => setCaret(undefined)}
          onKeyDown={(event) => {
            if (event.key === "Enter") finish();
          }}
        >
          <TextField
            label="Sum"
            value={text}
            onChange={(value) => change(value)}
            placeholder={
              history.length ? "Type a new sum, or + to carry on" : ""
            }
            hint="Type it or use the keys. Press Enter for =."
            spellCheck={false}
            autoCapitalize="off"
          />
        </div>
        <div
          role="status"
          className="rounded-card border border-border-strong bg-surface-muted px-5 py-4 text-right"
        >
          <p
            className={cn(
              "min-h-10 font-sans break-words",
              shown !== undefined
                ? "text-4xl font-semibold tracking-tight"
                : "text-sm leading-10 text-muted",
            )}
          >
            {shown !== undefined
              ? formatAnswer(shown)
              : text
                ? result.ok || result.incomplete
                  ? "…"
                  : result.error
                : "Your answer appears here"}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedControl
            label="Angles in"
            options={ANGLES}
            value={angle}
            onChange={setAngle}
          />
          <CopyButton
            value={shown === undefined ? "" : formatAnswer(shown)}
            label="Copy answer"
          />
        </div>
        <div
          role="group"
          aria-label="Keypad"
          className="grid grid-cols-5 gap-2"
        >
          {KEYS.map((key) => (
            <Button
              key={key.label}
              variant={
                key.action === "equals"
                  ? "primary"
                  : key.kind
                    ? "secondary"
                    : "ghost"
              }
              aria-label={key.name}
              className={cn(
                "h-11 px-0 text-base",
                !key.kind &&
                  key.action !== "equals" &&
                  "border border-border bg-surface-muted/40",
                key.kind === "operator" && "text-accent",
              )}
              // Keeps the cursor where it is in the sum.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => press(key)}
            >
              {key.label}
            </Button>
          ))}
        </div>
      </div>

      <section aria-labelledby="calculator-history" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3
            id="calculator-history"
            className="font-sans text-sm font-semibold tracking-normal"
          >
            History
          </h3>
          {history.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setHistory([])}>
              Clear history
            </Button>
          )}
        </div>
        {history.length > 0 ? (
          <ol className="max-h-112 divide-y divide-border overflow-auto rounded-card border border-border">
            {history.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  className="block w-full cursor-pointer px-4 py-2.5 text-right hover:bg-surface-muted"
                  aria-label={`Use ${entry.sum} = ${formatAnswer(entry.answer)} again`}
                  onClick={() => change(entry.sum)}
                >
                  <span className="block font-mono text-xs break-words text-muted">
                    {entry.sum}
                  </span>
                  <span className="block font-semibold break-words tabular-nums">
                    {formatAnswer(entry.answer)}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <ResultEmpty>Press = to keep an answer here</ResultEmpty>
        )}
      </section>
    </div>
  );
};

export default ScientificCalculator;
