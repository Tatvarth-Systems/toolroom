"use client";

import { useId, useRef, type ReactNode } from "react";
import { Eraser, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/** Text around the cursor that a button works on. */
export type Selection = { text: string; start: number; end: number };

/** What a button makes of the text: the part to replace, its new content, and what to select afterwards. */
export type Change = {
  start: number;
  end: number;
  insert: string;
  select?: readonly [number, number];
};

export type FormatButton = {
  label: string;
  icon: ReactNode;
  /** Works out the change, or gives nothing when there is nothing to do. */
  run: (selection: Selection) => Change | undefined;
};

/** Widens a selection without a length to the word at the cursor. */
export const wordAt = ({ text, start, end }: Selection): Selection => {
  if (start !== end) return { text, start, end };
  const before = /\S*$/u.exec(text.slice(0, start))?.[0].length ?? 0;
  const after = /^\S*/u.exec(text.slice(end))?.[0].length ?? 0;
  return { text, start: start - before, end: end + after };
};

/** Widens a selection to whole lines. */
export const linesAt = ({ text, start, end }: Selection): Selection => {
  const next = text.indexOf("\n", end);
  return {
    text,
    start: text.lastIndexOf("\n", start - 1) + 1,
    end: next < 0 ? text.length : next,
  };
};

/** Changes a selection with a function and keeps the result selected. */
export const replaceWith = (
  { text, start, end }: Selection,
  change: (part: string) => string,
): Change | undefined => {
  if (start === end) return undefined;
  const insert = change(text.slice(start, end));
  return { start, end, insert, select: [start, start + insert.length] };
};

/** A writing box with buttons that format the selected text. Ctrl+Z undoes them like typing. */
export const WritingBox = ({
  label,
  value,
  onChange,
  buttons,
  placeholder,
  sample,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  buttons: readonly FormatButton[];
  placeholder: string;
  sample: string;
  hint?: ReactNode;
}) => {
  const id = useId();
  const box = useRef<HTMLTextAreaElement>(null);

  /** Runs a button on what is selected. */
  const press = (button: FormatButton) => {
    const area = box.current;
    if (!area) return;
    const change = button.run({
      text: area.value,
      start: area.selectionStart,
      end: area.selectionEnd,
    });
    area.focus();
    if (!change) return;
    area.setSelectionRange(change.start, change.end);
    // The only way to change a text box that keeps the browser's own undo.
    if (!document.execCommand("insertText", false, change.insert)) {
      area.setRangeText(change.insert, change.start, change.end, "end");
      onChange(area.value);
    }
    if (change.select) area.setSelectionRange(...change.select);
  };

  return (
    <div className="space-y-2">
      <div className="flex min-h-8 flex-wrap items-center gap-2">
        <label htmlFor={id} className="text-sm font-medium text-muted">
          {label}
        </label>
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => onChange(sample)}>
            <Sparkles aria-hidden="true" />
            Sample
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onChange("")}
            disabled={!value}
          >
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>
      <div
        role="group"
        aria-label="Formatting"
        className="flex flex-wrap gap-1 rounded-lg border border-border bg-surface-muted/40 p-1"
      >
        {buttons.map((button) => (
          <Button
            key={button.label}
            variant="ghost"
            size="icon"
            title={button.label}
            aria-label={button.label}
            // Keeps the text selected while the button is pressed.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => press(button)}
          >
            {button.icon}
          </Button>
        ))}
      </div>
      <Textarea
        ref={box}
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-h-64 text-base"
        spellCheck
      />
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
};
