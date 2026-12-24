"use client";

import { useEffect, useState } from "react";

import { StatusLine } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { SampleButton } from "@/tools/files/_kit/sample-button";

import { runJob } from "./run-job";
import type { Need } from "./use-media";

/** Endings are named beside the types, because some systems don't know the type of an MKV or M4A. */
const VIDEO_TYPES = "video/*,.mp4,.m4v,.mov,.webm,.mkv,.ts,.mts,.m2ts";
const AUDIO_TYPES = "audio/*,.mp3,.m4a,.aac,.wav,.flac,.ogg,.oga,.opus,.mka";

/** Takes audio or video files, or a sample. */
export const MediaDrop = ({
  need,
  multiple = false,
  isEmpty,
  onFiles,
}: {
  need: Need;
  multiple?: boolean;
  /** Whether no file was chosen yet; the box is larger then and offers a sample. */
  isEmpty: boolean;
  onFiles: (files: File[]) => void;
}) => {
  const [sample, setSample] = useState<{ busy: boolean; error?: string }>({
    busy: false,
  });
  // Loads the engine while the visitor looks for a file, so that it also works without a connection later.
  useEffect(() => {
    const control = new AbortController();
    void runJob("warmUp", undefined, { signal: control.signal }).catch(
      () => {},
    );
    return () => control.abort();
  }, []);

  /** Makes a sample and opens it. */
  const openSample = async () => {
    setSample({ busy: true });
    try {
      onFiles([
        await runJob("sample", {
          kind: need === "sound" ? "audio" : "video",
        }),
      ]);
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
          isEmpty
            ? multiple
              ? `Drop ${what}s here`
              : `Drop ${/^[aeiou]/.test(what) ? "an" : "a"} ${what} here`
            : multiple
              ? "Drop more to add them"
              : "Drop another file to replace this one"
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
