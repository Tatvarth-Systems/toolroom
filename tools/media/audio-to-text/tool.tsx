"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { downloadText } from "@/lib/download";
import { useLeaveWarning } from "@/tools/pdf/_editor/use-leave-warning";

import { writeTranscript, type Cue } from "../_kit/cues";
import { stemOf } from "../_kit/describe";
import { SaveCues } from "../_kit/save-cues";
import { SingleMedia } from "../_kit/single-media";
import { SpeechMaker } from "../_kit/speech-maker";
import { useFileUrl } from "../_kit/use-file-url";

const LAYOUTS = [
  { value: "text", label: "Running text" },
  { value: "times", label: "With times" },
] as const;

/** Shows the text for correcting, beside a player. */
const Transcript = ({ file, cues }: { file: File; cues: readonly Cue[] }) => {
  const url = useFileUrl(file);
  const [layout, setLayout] =
    useState<(typeof LAYOUTS)[number]["value"]>("text");
  /** Corrections for each layout, so that switching loses none. */
  const [edited, setEdited] = useState<Partial<Record<string, string>>>({});
  const [saved, setSaved] = useState<string>();
  const made = useMemo(
    () => writeTranscript(cues, layout === "times"),
    [cues, layout],
  );
  const text = edited[layout] ?? made;
  useLeaveWarning(saved !== text);
  const name = stemOf(file.name);

  return (
    <div className="space-y-4">
      <audio
        controls
        src={url}
        className="w-full"
        aria-label="The recording, for checking the text"
      />
      <SegmentedControl
        label="Layout"
        value={layout}
        options={LAYOUTS}
        onChange={setLayout}
      />
      <TextField
        label="Text"
        hint="Listen again and correct names, numbers and unusual words. They are wrong most often."
        value={text}
        rows={14}
        onChange={(next) => setEdited((all) => ({ ...all, [layout]: next }))}
      />
      <div className="flex flex-wrap gap-3">
        <Button
          size="lg"
          onClick={() => {
            downloadText(text, `${name}.txt`, "text/plain");
            setSaved(text);
          }}
        >
          <Download aria-hidden="true" />
          Download text
        </Button>
        <CopyButton value={text} size="lg" />
      </div>
      <details className="rounded-lg border border-border px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium">
          Save as a subtitle file instead
        </summary>
        <div className="space-y-2 pt-3">
          <SaveCues cues={cues} name={name} />
          <p className="text-xs text-muted">
            This holds the text as it was recognized, without your corrections
            above.
          </p>
        </div>
      </details>
    </div>
  );
};

/** Audio to Text: writes down what is said in a recording. */
const AudioToText = () => (
  <SingleMedia need="sound">
    {(entry) => (
      <SpeechMaker entry={entry} label="Turn into text">
        {(cues) => (
          <Transcript
            key={cues.map(({ start }) => start).join()}
            file={entry.file}
            cues={cues}
          />
        )}
      </SpeechMaker>
    )}
  </SingleMedia>
);

export default AudioToText;
