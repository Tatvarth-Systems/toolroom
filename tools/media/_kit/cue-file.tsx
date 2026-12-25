"use client";

import { useState } from "react";
import { ClipboardPaste } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { pluralize } from "@/lib/utils";
import { InlineSelect, StatusLine } from "@/tools/data/_table/controls";
import { decodeBytes } from "@/tools/data/_table/decode";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { SampleButton } from "@/tools/files/_kit/sample-button";

import { CUE_FILES, NO_CUES, readCues, type ReadCues } from "./cues";
import { stemOf } from "./describe";

/** Encodings of old files that don't name their own. */
const ENCODINGS = [
  { value: "windows-1252", label: "Western European" },
  { value: "windows-1250", label: "Central European" },
  { value: "windows-1251", label: "Cyrillic" },
  { value: "windows-1253", label: "Greek" },
  { value: "windows-1254", label: "Turkish" },
  { value: "windows-1255", label: "Hebrew" },
  { value: "windows-1256", label: "Arabic" },
  { value: "gb18030", label: "Chinese, simplified" },
  { value: "big5", label: "Chinese, traditional" },
  { value: "shift_jis", label: "Japanese" },
  { value: "euc-kr", label: "Korean" },
] as const;

export type Encoding = (typeof ENCODINGS)[number]["value"];

/** A subtitle file that was opened. */
export type CueFile = {
  id: number;
  /** Name without the ending. */
  stem: string;
  name: string;
  bytes: Uint8Array;
  /** The text of the file. */
  source: string;
  /** Set for old files whose encoding can only be guessed. */
  encoding?: Encoding;
  read?: ReadCues;
};

let nextFile = 1;

/** Reads the bytes of a subtitle file. The encoding counts only if it isn't Unicode. */
export const openCueBytes = (
  name: string,
  bytes: Uint8Array,
  encoding: Encoding = "windows-1252",
  id = nextFile++,
): CueFile => {
  const { text, encoding: used } = decodeBytes(bytes, encoding);
  return {
    id,
    name,
    stem: stemOf(name),
    bytes,
    source: text,
    encoding: used.startsWith("UTF") ? undefined : encoding,
    read: readCues(text),
  };
};

/** Opens subtitle files that were chosen. */
export const openCueFiles = (files: readonly File[]): Promise<CueFile[]> =>
  Promise.all(
    files.map(async (file) =>
      openCueBytes(file.name, new Uint8Array(await file.arrayBuffer())),
    ),
  );

/** Opens pasted text as if it were a file. */
export const openCueText = (text: string, name = "subtitles.srt"): CueFile =>
  openCueBytes(name, new TextEncoder().encode(text));

/** Lets the visitor correct the encoding of an old file. */
export const EncodingChoice = ({
  file,
  onChange,
}: {
  file: CueFile;
  onChange: (file: CueFile) => void;
}) =>
  file.encoding && (
    <div className="space-y-1">
      <InlineSelect
        label="Alphabet of this old file"
        value={file.encoding}
        options={ENCODINGS}
        onChange={(encoding) =>
          onChange(openCueBytes(file.name, file.bytes, encoding, file.id))
        }
      />
      <p className="text-xs text-muted">
        The file doesn&apos;t say how its letters are stored. If they look
        wrong, choose another alphabet.
      </p>
    </div>
  );

/** Subtitles to try a tool with. They fit the sample video. */
const SAMPLE = `1
00:00:00,500 --> 00:00:03,000
Welcome to a short sample.

2
00:00:03,400 --> 00:00:06,400
Every subtitle has a start,
an end and a few words.

3
00:00:07,000 --> 00:00:09,500
It can be <i>slanted</i> or <b>bold</b>,

4
00:00:09,700 --> 00:00:11,800
and it should be easy to read.
`;

/** Takes subtitle files, pasted text or a sample. */
export const CueDrop = ({
  isEmpty,
  multiple = false,
  title,
  onFiles,
  onText,
}: {
  isEmpty: boolean;
  multiple?: boolean;
  /** Replaces the usual line. */
  title?: string;
  onFiles: (files: CueFile[]) => void;
  /** Takes pasted text that holds no times. Without it, such text is refused. */
  onText?: (text: string) => void;
}) => {
  const [isPasting, setIsPasting] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();

  /** Hands over the files that can be used, and names the others. */
  const take = (files: CueFile[]) => {
    const good = files.filter(({ read }) => read);
    const bad = files.filter(({ read }) => !read);
    setError(
      bad.length
        ? `${bad.map(({ name }) => name).join(", ")}: ${NO_CUES}`
        : undefined,
    );
    if (good.length) onFiles(good);
  };

  /** Uses the pasted text. */
  const paste = () => {
    const file = openCueText(text);
    if (file.read) take([file]);
    else if (onText) onText(text);
    else {
      setError(NO_CUES);
      return;
    }
    setIsPasting(false);
    setText("");
  };

  return (
    <div className="space-y-2">
      <FileDrop
        accept={CUE_FILES}
        multiple={multiple}
        title={
          title ??
          (isEmpty
            ? multiple
              ? "Drop subtitle files here"
              : "Drop a subtitle file here"
            : multiple
              ? "Drop more to add them"
              : "Drop another subtitle file to replace this one")
        }
        hint="SRT, VTT, SBV, ASS, SSA or LRC. It stays on your device."
        className={isEmpty ? "py-10" : "py-4"}
        onFiles={(files) =>
          void openCueFiles(files).then(take, () =>
            setError("The file couldn't be read."),
          )
        }
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={isPasting}
          onClick={() => setIsPasting(!isPasting)}
        >
          <ClipboardPaste aria-hidden="true" />
          Paste text
        </Button>
        {isEmpty && (
          <SampleButton
            onClick={() => take([openCueText(SAMPLE, "sample.srt")])}
          />
        )}
      </div>
      {isPasting && (
        <div className="space-y-2">
          <TextField
            label={onText ? "Subtitles, or plain lines of text" : "Subtitles"}
            hint={
              onText &&
              "Lines without times get times that suit their length. You can move them afterwards."
            }
            value={text}
            rows={6}
            onChange={setText}
          />
          <Button size="sm" disabled={!text.trim()} onClick={paste}>
            Use this text
          </Button>
        </div>
      )}
      {error && <StatusLine error={error} />}
    </div>
  );
};

/** Says how many subtitles were read, and what was left out. */
export const CueSummary = ({ file }: { file: CueFile }) => (
  <div className="space-y-0.5">
    <p className="text-sm font-medium break-all">{file.name}</p>
    <p className="text-xs text-muted">
      {pluralize(file.read?.cues.length ?? 0, "subtitle")}
      {file.read?.issues.map((issue) => ` · ${issue}`)}
    </p>
  </div>
);
