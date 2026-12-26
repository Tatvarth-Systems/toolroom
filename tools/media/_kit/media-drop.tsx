"use client";

import { useState } from "react";

import { StatusLine } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { SampleButton } from "@/tools/files/_kit/sample-button";

import { runJob } from "./run-job";
import type { Need } from "./use-media";
import { useWarmUp } from "./use-warm-up";

/** Endings are named beside the types, because some systems don't know the type of an MKV or M4A. */
const VIDEO_TYPES = "video/*,.mp4,.m4v,.mov,.webm,.mkv,.ts,.mts,.m2ts";
const AUDIO_TYPES = "audio/*,.mp3,.m4a,.aac,.wav,.flac,.ogg,.oga,.opus,.mka";

/** Takes audio or video files, or a sample. */
export const MediaDrop = ({
  need,
  multiple = false,
  isEmpty,
  title,
  samples = 1,
  onFiles,
}: {
  need: Need;
  multiple?: boolean;
  /** Whether no file was chosen yet; the box is larger then and offers a sample. */
  isEmpty: boolean;
  /** Replaces the usual line. */
  title?: string;
  /** How often the sample is added, for tools that need several files. */
  samples?: number;
  onFiles: (files: File[]) => void;
}) => {
  const [sample, setSample] = useState<{ busy: boolean; error?: string }>({
    busy: false,
  });
  useWarmUp();

  /** Makes a sample and opens it. */
  const openSample = async () => {
    setSample({ busy: true });
    try {
      const file = await runJob("sample", {
        kind: need === "sound" ? "audio" : "video",
      });
      onFiles(
        Array.from({ length: samples }, (_, index) =>
          index
            ? new File([file], file.name.replace(".", `-${index + 1}.`), {
                type: file.type,
              })
            : file,
        ),
      );
      setSample({ busy: false });
    } catch (problem) {
      setSample({ busy: false, error: (problem as Error).message });
    }
  };

  const what = need === "sound" ? "audio or video file" : "video";
  return (
    <div className="space-y-2">
      <FileDrop
        accept={
          need === "sound" ? `${AUDIO_TYPES},${VIDEO_TYPES}` : VIDEO_TYPES
        }
        multiple={multiple}
        onFiles={onFiles}
        title={
          title ??
          (isEmpty
            ? multiple
              ? `Drop ${what}s here`
              : `Drop ${/^[aeiou]/.test(what) ? "an" : "a"} ${what} here`
            : multiple
              ? "Drop more to add them"
              : "Drop another file to replace this one")
        }
        hint={
          need === "sound"
            ? "MP3, M4A, WAV, FLAC, OGG, AAC, or a video. It stays on your device."
            : "MP4, MOV, WebM, MKV or TS. It stays on your device."
        }
        className={isEmpty ? "py-12" : "py-4"}
      />
      {isEmpty && (
        <div className="flex justify-center">
          {sample.busy ? (
            <p role="status" className="py-1.5 text-sm text-muted">
              Making a sample…
            </p>
          ) : (
            <SampleButton onClick={() => void openSample()} />
          )}
        </div>
      )}
      {sample.error && <StatusLine error={sample.error} />}
    </div>
  );
};
