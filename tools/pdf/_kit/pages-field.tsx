"use client";

import { TextField } from "@/components/ui/text-field";

import type { PageChoiceState } from "./page-choice";

/** Box for page ranges on its own, for tools where a grid of pages would only be in the way. */
export const PagesField = ({
  choice,
  count,
}: {
  choice: PageChoiceState;
  /** Number of pages in the file. */
  count: number;
}) =>
  count > 1 && (
    <TextField
      label="Pages"
      value={choice.text}
      onChange={choice.setText}
      error={choice.error}
      hint={`Of ${count}, such as 1-3, 7, 10-`}
      placeholder={`1-${count}`}
      spellCheck={false}
      className="w-full sm:w-56"
    />
  );
