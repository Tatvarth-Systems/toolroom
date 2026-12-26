"use client";

import { useMemo } from "react";

import { MadeFiles } from "@/tools/files/_kit/made-files";
import { SaveCopy } from "@/tools/files/_kit/save-copy";

import { writeTime } from "./clock";
import type { MadeMedia } from "./types";

/** Lists the finished parts. */
export const MadeParts = ({
  made,
  stem,
}: {
  made: readonly MadeMedia[];
  stem: string;
}) => {
  const files = useMemo(
    () => made.map(({ name, data }) => ({ name, data: data! })),
    [made],
  );
  const packed = useMemo(
    () =>
      files.map(({ name, data }) => ({
        path: name,
        file: new File([data], name),
      })),
    [files],
  );
  const notes = [...new Set(made.flatMap((part) => part.notes))];
  return (
    <>
      <MadeFiles
        files={files}
        summary={`${made.length} parts of ${made.map(({ duration }) => writeTime(duration)).join(", ")}`}
      />
      {notes.map((note) => (
        <p key={note} className="text-sm text-warning">
          {note}
        </p>
      ))}
      {files.length > 1 && <SaveCopy files={packed} name={`${stem}-parts`} />}
    </>
  );
};
