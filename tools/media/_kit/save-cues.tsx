"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { downloadText } from "@/lib/download";
import { InlineSelect } from "@/tools/data/_table/controls";

import {
  CUE_FORMATS,
  writeCues,
  writeTranscript,
  type Cue,
  type CueFormat,
} from "./cues";

/** What subtitles can be saved as: a subtitle file, or only the words. */
export type SaveFormat = CueFormat | "text" | "times";

export const SAVE_FORMATS: readonly {
  value: SaveFormat;
  label: string;
  mime: string;
  hint: string;
}[] = [
  ...CUE_FORMATS,
  {
    value: "text",
    label: "Text, only the words",
    mime: "text/plain",
    hint: "Running text for reading. A long pause starts a new paragraph.",
  },
  {
    value: "times",
    label: "Text with times",
    mime: "text/plain",
    hint: "One line for each subtitle, with its start in front.",
  },
];

/** Finds what is known about a format. */
export const saveFormat = (value: SaveFormat) =>
  SAVE_FORMATS.find((format) => format.value === value)!;

/** Writes subtitles in one of the formats. */
export const writeAs = (cues: readonly Cue[], format: SaveFormat): string =>
  format === "text" || format === "times"
    ? writeTranscript(cues, format === "times")
    : writeCues(cues, format);

/** Gives the ending of a file. */
export const endingOf = (format: SaveFormat): string =>
  format === "text" || format === "times" ? "txt" : format;

/** Chooses a format, then saves or copies the subtitles. */
export const SaveCues = ({
  cues,
  name,
  start = "srt",
  own,
  onSaved,
}: {
  cues: readonly Cue[];
  /** File name without its ending. */
  name: string;
  /** Format that is chosen at first. */
  start?: SaveFormat;
  /** A ready text for one format, where more of the original can be kept. */
  own?: { format: SaveFormat; text: string };
  onSaved?: () => void;
}) => {
  const [format, setFormat] = useState<SaveFormat>(start);
  const text = useMemo(
    () => (own?.format === format ? own.text : writeAs(cues, format)),
    [cues, format, own],
  );
  const { mime, hint } = saveFormat(format);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <InlineSelect
          label="Save as"
          value={format}
          options={SAVE_FORMATS}
          onChange={setFormat}
        />
        <Button
          size="lg"
          disabled={!cues.length}
          onClick={() => {
            downloadText(text, `${name}.${endingOf(format)}`, mime);
            onSaved?.();
          }}
        >
          <Download aria-hidden="true" />
          Download
        </Button>
        <CopyButton value={cues.length ? text : ""} />
      </div>
      <p className="text-xs text-muted">{hint}</p>
    </div>
  );
};
