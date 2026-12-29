"use client";

import { useDeferredValue, useId, useState, type ReactNode } from "react";
import { Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Textarea } from "@/components/ui/textarea";
import { numberLocale } from "@/lib/money";
import { cn } from "@/lib/utils";

import type { FancyStyle } from "./fancy-styles";

/** Longest text that is styled as you type; more would make typing slow with many rows. */
const MOST = 5000;

/** One text box and a row for each style with its own Copy button. */
export const StylePage = ({
  styles,
  example,
  options,
  children,
}: {
  styles: readonly FancyStyle[];
  /** Shown in every style until something is typed. */
  example: string;
  options?: ReactNode;
  children?: ReactNode;
}) => {
  const id = useId();
  const [typed, setTyped] = useState("");
  const text = useDeferredValue(typed);
  const source = text.trim() ? text.slice(0, MOST) : example;

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex min-h-8 items-center justify-between gap-2">
          <label htmlFor={id} className="text-sm font-medium text-muted">
            Your text
          </label>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTyped("")}
            disabled={!typed}
          >
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
        <Textarea
          id={id}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          placeholder={`Type here, for example: ${example}`}
          className="min-h-24 text-lg"
          spellCheck={false}
        />
        {text.length > MOST && (
          <p role="status" className="text-sm text-warning">
            Only the first {MOST.toLocaleString(numberLocale())} characters are
            styled.
          </p>
        )}
      </div>
      {options && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {options}
        </div>
      )}
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {styles.map((style) => {
          const result = style.apply(source);
          const missing = style.missing?.(source) ?? [];
          return (
            <li
              key={style.id}
              className="flex items-start justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-xs text-muted">{style.name}</p>
                <p
                  className={cn(
                    "max-h-60 overflow-y-auto text-lg leading-8 wrap-anywhere whitespace-pre-wrap",
                    !text.trim() && "text-muted",
                  )}
                >
                  {result}
                </p>
                {missing.length > 0 && (
                  <p className="text-xs text-muted">
                    Not available in this style:{" "}
                    {missing.slice(0, 12).join(" ")}
                    {missing.length > 12 && " …"}
                  </p>
                )}
              </div>
              <CopyButton
                value={result}
                label="Copy"
                className="mt-1 shrink-0"
              />
            </li>
          );
        })}
      </ul>
      {children}
    </div>
  );
};
