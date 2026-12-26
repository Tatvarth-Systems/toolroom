"use client";

import { useMemo, useState } from "react";
import { Download, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadText } from "@/lib/download";
import { cn, pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { OutputPanel } from "@/tools/data/_table/output-panel";
import { SaveCopy } from "@/tools/files/_kit/save-copy";

import { CueDrop, EncodingChoice, type CueFile } from "../_kit/cue-file";
import { plainText } from "../_kit/cues";
import {
  endingOf,
  SAVE_FORMATS,
  saveFormat,
  writeAs,
  type SaveFormat,
} from "../_kit/save-cues";
import { uniqueNames } from "./logic";

/** Subtitle Converter: turns subtitle files into another format or into plain text. */
const SubtitleConverter = () => {
  const [files, setFiles] = useState<readonly CueFile[]>([]);
  const [format, setFormat] = useState<SaveFormat>("srt");
  const [chosen, setChosen] = useState<number>();
  const { mime, hint } = saveFormat(format);
  const made = useMemo(() => {
    const names = uniqueNames(
      files.map(({ stem }) => stem),
      endingOf(format),
    );
    return files.map((file, index) => ({
      file,
      name: names[index],
      text: writeAs(file.read?.cues ?? [], format),
    }));
  }, [files, format]);
  const placed = useMemo(
    () =>
      made.map(({ name, text }) => ({
        path: name,
        file: new File([text], name, { type: mime }),
      })),
    [made, mime],
  );
  const shown = made.find(({ file }) => file.id === chosen) ?? made[0];
  const losesLook =
    (format === "sbv" || format === "lrc") &&
    files.some(({ read }) =>
      read?.cues.some(({ text }) => plainText(text) !== text),
    );

  return (
    <div className="space-y-5">
      {shown && (
        <>
          <OptionBar>
            <InlineSelect
              label="Convert to"
              value={format}
              options={SAVE_FORMATS}
              onChange={setFormat}
            />
            <p className="text-sm text-muted">{hint}</p>
          </OptionBar>
          {losesLook && (
            <p className="text-sm text-warning">
              This format has no italics or bold, so that formatting is left
              out.
            </p>
          )}
          <ul className="divide-y divide-border rounded-lg border border-border text-sm">
            {made.map(({ file, name, text }) => (
              <li
                key={file.id}
                className={cn(
                  "flex items-center gap-2 px-3 py-2",
                  file.id === shown.file.id && "bg-accent-soft",
                )}
              >
                <button
                  type="button"
                  aria-pressed={file.id === shown.file.id}
                  onClick={() => setChosen(file.id)}
                  className="min-w-0 flex-1 cursor-pointer text-left"
                >
                  <span className="block font-medium break-all">
                    {file.name}
                  </span>
                  <span className="block text-xs text-muted">
                    {file.read?.format.toUpperCase()} ·{" "}
                    {pluralize(file.read?.cues.length ?? 0, "subtitle")}
                    {file.read?.issues.map((issue) => ` · ${issue}`)}
                  </span>
                </button>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Download ${name}`}
                  onClick={() => downloadText(text, name, mime)}
                >
                  <Download aria-hidden="true" />
                  <span className="max-sm:sr-only">Download</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${file.name}`}
                  onClick={() =>
                    setFiles((all) => all.filter(({ id }) => id !== file.id))
                  }
                >
                  <X aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
          <EncodingChoice
            file={shown.file}
            onChange={(next) =>
              setFiles((all) =>
                all.map((file) => (file.id === next.id ? next : file)),
              )
            }
          />
          <OutputPanel
            id="subtitle-result"
            label={shown.name}
            value={shown.text}
            filename={shown.name}
            mime={mime}
            placeholder=""
          />
          {files.length > 1 && <SaveCopy files={placed} name="subtitles" />}
        </>
      )}
      <CueDrop
        multiple
        isEmpty={!files.length}
        onFiles={(added) => setFiles((all) => [...all, ...added])}
      />
    </div>
  );
};

export default SubtitleConverter;
