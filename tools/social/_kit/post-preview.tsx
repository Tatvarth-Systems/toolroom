"use client";

import { useState, type ReactNode } from "react";

import { foldText } from "./count";
import type { Fold } from "./platforms";

/** Shows a post at the width of a phone, cut where a feed would show "more". */
export const PostPreview = ({
  text,
  fold,
  label = "Preview on a phone",
  empty = "Your post shows up here as you write.",
  children,
}: {
  text: string;
  fold?: Fold;
  label?: string;
  empty?: string;
  /** Replaces the plain text, for posts with formatting. */
  children?: ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const shown = fold && !open ? foldText(text, fold) : undefined;
  return (
    <section aria-label={label} className="space-y-2">
      <div className="flex min-h-8 items-center justify-between gap-2">
        <h2 className="font-sans text-sm font-medium tracking-normal text-muted">
          {label}
        </h2>
        {open && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="cursor-pointer text-sm text-muted underline underline-offset-4 hover:text-foreground"
          >
            Show less
          </button>
        )}
      </div>
      <div className="mx-auto max-w-[24rem] rounded-xl border border-border bg-surface p-4 shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
        <div className="mb-3 flex items-center gap-2.5" aria-hidden="true">
          <span className="size-9 rounded-full bg-surface-muted" />
          <span className="space-y-1.5">
            <span className="block h-2.5 w-28 rounded-full bg-surface-muted" />
            <span className="block h-2 w-16 rounded-full bg-surface-muted" />
          </span>
        </div>
        <div className="max-h-[28rem] overflow-y-auto text-[0.9375rem] leading-6 wrap-anywhere whitespace-pre-wrap">
          {!text.trim() ? (
            <span className="text-muted">{empty}</span>
          ) : shown === undefined ? (
            (children ?? text)
          ) : (
            <>
              {shown}
              {"… "}
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="cursor-pointer font-medium text-muted hover:text-foreground"
              >
                more
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
