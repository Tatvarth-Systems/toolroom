"use client";

import { useMemo, useState } from "react";

import { Progress } from "@/tools/files/_kit/progress";

import type { JobInput } from "./jobs";
import { MadeMediaPanel } from "./made-media";
import type { Recording } from "./recorder";
import { useAutoJob } from "./use-auto-job";

/** From this size on, a recording stays as the browser wrote it, because a second copy may not fit into memory. */
const LARGE = 700 * 1024 * 1024;

/**
 * Shows a finished recording. Browsers write it without its length and without marks to jump to,
 * so it is first put into a clean file. Picture and sound are only copied, unless the size changed on the way.
 */
export const RecordedVideo = ({
  recording: { file, seconds, isBroken, uneven },
}: {
  recording: Recording;
}) => {
  const kind = file.type === "video/mp4" ? "mp4" : "webm";
  const stem = file.name.replace(/\.[^.]+$/, "");
  const [isRaw, setIsRaw] = useState(file.size > LARGE);
  const { busy, progress, output, error } = useAutoJob(
    "convertVideo",
    useMemo(
      (): JobInput<"convertVideo"> | null =>
        isRaw
          ? null
          : {
              file,
              kind,
              stem,
              quality: "high",
              // Few players follow a picture that changes its size, so it gets one frame for all.
              ...(uneven
                ? { always: true, size: uneven, fit: { fill: "#000000" } }
                : { asIs: true }),
            },
      [file, kind, stem, isRaw, uneven],
    ),
  );
  if (busy || !(output || error || isRaw))
    return (
      <Progress
        label="Getting the video ready"
        progress={progress}
        onCancel={() => setIsRaw(true)}
      />
    );
  const made = output ?? {
    name: `${stem}.${kind}`,
    size: file.size,
    data: file,
    duration: seconds,
    notes: [
      "This is the recording exactly as the browser wrote it. Some players can't jump around in it. The Video Converter can put that right.",
    ],
  };
  return (
    <MadeMediaPanel
      made={{
        ...made,
        notes: [
          ...made.notes,
          ...(isBroken
            ? [
                "The browser broke off the recording. What was recorded until then is here.",
              ]
            : []),
        ],
      }}
    />
  );
};
