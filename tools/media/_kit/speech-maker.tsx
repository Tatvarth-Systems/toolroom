"use client";

import { useState, type ReactNode } from "react";
import { AudioLines } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InlineSelect, StatusLine } from "@/tools/data/_table/controls";
import { Progress } from "@/tools/files/_kit/progress";
import { useTask } from "@/tools/pdf/_kit/use-task";
import { useAwake } from "@/tools/time/_kit/use-page";

import type { Cue } from "./cues";
import { runJob } from "./run-job";
import {
  loadSpeech,
  SPEECH_LANGUAGES,
  SPEECH_SIZE,
  type SpeechLanguage,
} from "./speech-engine";
import type { OpenMedia } from "./use-media";

type Work = { entry: OpenMedia; language: SpeechLanguage };

/** Turns the speech of a file into timed text, then hands it to a tool. */
export const SpeechMaker = ({
  entry,
  label,
  children,
}: {
  entry: OpenMedia;
  /** Text of the button. */
  label: string;
  children: (cues: readonly Cue[]) => ReactNode;
}) => {
  const [language, setLanguage] = useState<SpeechLanguage>("en");
  const [work, setWork] = useState<Work | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const { run, cancel, read } = useTask<Work, readonly Cue[]>(
    async (input, { report, signal }) => {
      const engine = await loadSpeech((done, total) => report(done, total));
      signal.throwIfAborted();
      setIsLoaded(true);
      report(0, 1);
      const { file, pcm } = input.entry;
      return runJob(
        "transcribe",
        { source: { file, pcm }, language: input.language, engine },
        { report, signal },
      );
    },
  );
  const { busy, progress, output, error } = read(work);
  useAwake(busy);

  /** Begins with the language that is chosen now. */
  const start = () => {
    const next = { entry, language };
    setWork(next);
    void run(next);
  };

  return (
    <>
      {busy ? (
        <div className="space-y-2">
          <Progress
            label={
              isLoaded
                ? "Writing down what is said"
                : "Loading the speech model"
            }
            progress={progress}
            onCancel={cancel}
          />
          <p className="text-xs text-muted">
            Keep this page open. Ten minutes of speech take a few minutes on a
            laptop, and longer on a phone.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <InlineSelect
            label="Spoken language"
            value={language}
            options={SPEECH_LANGUAGES}
            onChange={setLanguage}
          />
          <Button
            size="lg"
            variant={output ? "secondary" : "primary"}
            onClick={start}
          >
            <AudioLines aria-hidden="true" />
            {output ? "Start again" : label}
          </Button>
          {!isLoaded && (
            <p className="text-xs text-muted">
              The first time, this loads a speech model of about {SPEECH_SIZE}{" "}
              from this site. Your recording stays on your device.
            </p>
          )}
        </div>
      )}
      {error && <StatusLine error={error} />}
      {output && children(output)}
    </>
  );
};
