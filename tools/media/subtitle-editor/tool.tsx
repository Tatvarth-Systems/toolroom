"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import { CueEditor } from "../_kit/cue-editor";
import { CueDrop, EncodingChoice, type CueFile } from "../_kit/cue-file";
import { fromPlainText } from "../_kit/cue-list";
import type { Cue, CueFormat } from "../_kit/cues";

type Work = {
  id: number;
  name: string;
  cues: readonly Cue[];
  format?: CueFormat;
  file?: CueFile;
};

/** Subtitle Editor: writes and corrects subtitles beside the video. */
const SubtitleEditor = () => {
  const [work, setWork] = useState<Work>();

  /** Begins with other subtitles. The number makes the editor start afresh. */
  const open = (next: Omit<Work, "id">) =>
    setWork((before) => ({ ...next, id: (before?.id ?? 0) + 1 }));

  /** Begins with a file. */
  const openFile = (file: CueFile) =>
    open({
      name: `${file.stem}-edited`,
      cues: file.read?.cues ?? [],
      format: file.read?.format,
      file,
    });

  if (!work)
    return (
      <div className="space-y-4">
        <CueDrop
          isEmpty
          onFiles={([file]) => openFile(file)}
          onText={(text) =>
            open({ name: "subtitles", cues: fromPlainText(text) })
          }
        />
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border pt-4">
          <p className="text-sm text-muted">No subtitles yet?</p>
          <Button
            variant="secondary"
            onClick={() => open({ name: "subtitles", cues: [] })}
          >
            <Plus aria-hidden="true" />
            Start with an empty list
          </Button>
        </div>
      </div>
    );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {work.file ? (
          <EncodingChoice file={work.file} onChange={openFile} />
        ) : (
          <span />
        )}
        <Button variant="ghost" size="sm" onClick={() => setWork(undefined)}>
          Close and open another
        </Button>
      </div>
      {work.file && work.file.read && work.file.read.issues.length > 0 && (
        <p className="text-sm text-warning">
          {work.file.read.issues.join(" ")}
        </p>
      )}
      <CueEditor
        key={work.id}
        cues={work.cues}
        name={work.name}
        format={work.format}
      />
    </div>
  );
};

export default SubtitleEditor;
