"use client";

import type { ReactNode } from "react";

import { StatusLine } from "@/tools/data/_table/controls";

import { PictureDrop } from "./picture-drop";
import { isOpen, usePictures, type OpenPicture } from "./use-pictures";

/** Asks for one picture and hands it to the tool once it is open. */
export const SinglePicture = ({
  title,
  preview = 1600,
  children,
}: {
  title: string;
  /** Longest side of the version for the screen. */
  preview?: number;
  children: (picture: OpenPicture, clear: () => void) => ReactNode;
}) => {
  const pictures = usePictures({ single: true, preview });
  const [entry] = pictures.entries;
  if (entry && isOpen(entry)) return children(entry, pictures.clear);
  return (
    <div className="space-y-3">
      <PictureDrop pictures={pictures} title={title} multiple={false} />
      {entry &&
        (entry.error ? (
          <StatusLine error={`${entry.file.name}: ${entry.error}`} />
        ) : (
          <p role="status" className="text-sm text-muted">
            Opening {entry.file.name}…
          </p>
        ))}
    </div>
  );
};
