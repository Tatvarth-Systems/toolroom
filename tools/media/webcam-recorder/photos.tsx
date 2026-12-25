"use client";

import { useMemo } from "react";
import { Download, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { SaveCopy } from "@/tools/files/_kit/save-copy";

import { MovingPicture } from "../_kit/moving-picture";

export type Photo = { name: string; data: Blob };

/** Shows the photos that were taken, with buttons to save or delete them. */
export const Photos = ({
  photos,
  onRemove,
}: {
  photos: readonly Photo[];
  onRemove: (name: string) => void;
}) => {
  const files = useMemo(
    () =>
      photos.map(({ name, data }) => ({
        path: name,
        file: new File([data], name, { type: data.type }),
      })),
    [photos],
  );
  return (
    <div className="space-y-4">
      <ul aria-label="Photos" className="grid gap-4 sm:grid-cols-2">
        {photos.map(({ name, data }) => (
          <li
            key={name}
            className="space-y-2 rounded-lg border border-border p-3"
          >
            <MovingPicture data={data} alt="The photo you took" />
            <div className="flex gap-2">
              <Button size="sm" onClick={() => downloadBlob(data, name)}>
                <Download aria-hidden="true" />
                Download
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onRemove(name)}>
                <X aria-hidden="true" />
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {files.length > 1 && <SaveCopy files={files} name="photos" />}
    </div>
  );
};
