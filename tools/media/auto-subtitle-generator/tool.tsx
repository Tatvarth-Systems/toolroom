"use client";

import Link from "next/link";

import { CueEditor } from "../_kit/cue-editor";
import { stemOf } from "../_kit/describe";
import { SingleMedia } from "../_kit/single-media";
import { SpeechMaker } from "../_kit/speech-maker";

/** Auto Subtitle Generator: writes subtitles for a video and opens them for correcting. */
const AutoSubtitleGenerator = () => (
  <SingleMedia need="sound">
    {(entry) => (
      <SpeechMaker entry={entry} label="Make subtitles">
        {(cues) => (
          <div className="space-y-4">
            <p className="text-sm text-muted">
              Go through the subtitles once and correct names, numbers and
              unusual words. Save the file at the end. To write it into the
              picture, use{" "}
              <Link
                href="/tools/add-subtitles-to-video"
                target="_blank"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Add Subtitles to Video
              </Link>
              .
            </p>
            <CueEditor
              key={cues.map(({ start }) => start).join()}
              cues={cues}
              name={stemOf(entry.file.name)}
              media={entry.file}
              isNew
            />
          </div>
        )}
      </SpeechMaker>
    )}
  </SingleMedia>
);

export default AutoSubtitleGenerator;
