"use client";

import type { ReactNode } from "react";

import { StatusLine } from "@/tools/data/_table/controls";

import { describeMedia } from "./describe";
import { MediaDrop } from "./media-drop";
import { VideoSupport } from "./support";
import { isOpen, useMedia, type Need, type OpenMedia } from "./use-media";

/** Opens one file and hands it to a tool. */
export const SingleMedia = ({
  need,
  children,
}: {
  need: Need;
  children: (entry: OpenMedia) => ReactNode;
}) => {
  const { entries, add } = useMedia(need);
  const [entry] = entries;
  return (
    <div className="space-y-5">
      {need === "picture" && <VideoSupport />}
      {entry && isOpen(entry) && (
        <div className="space-y-5" key={entry.id}>
          <div className="space-y-0.5">
            <p className="text-sm font-medium break-all">{entry.file.name}</p>
            <p className="text-xs text-muted tabular-nums">
              {describeMedia(entry.info, entry.file.size)}
            </p>
          </div>
          {children(entry)}
        </div>
      )}
      {entry?.error && (
        <StatusLine error={`${entry.file.name}: ${entry.error}`} />
      )}
      {entry && !entry.info && !entry.error && (
        <p role="status" className="text-sm text-muted">
          Opening {entry.file.name}…
        </p>
      )}
      <MediaDrop
        need={need}
        isEmpty={!entry}
        onFiles={(files) => add(files.slice(0, 1), true)}
      />
    </div>
  );
};
