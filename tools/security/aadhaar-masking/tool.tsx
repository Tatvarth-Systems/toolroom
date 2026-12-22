"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { OptionBar } from "@/tools/data/_table/controls";

import { paintCovers } from "../_kit/cover";
import {
  CoverButtons,
  CoverEditor,
  PhotoDrop,
  PhotoSave,
} from "../_kit/cover-editor";
import { useCovers } from "../_kit/use-covers";
import { coverFor, PARTS } from "./logic";

const LOOK = { style: "black", round: false } as const;

/** Covers the number, Virtual ID and QR code on a picture of an Aadhaar. */
const AadhaarMasking = () => {
  const editor = useCovers();
  const { photo, covers } = editor;

  if (!photo)
    return (
      <PhotoDrop
        editor={editor}
        title="Drop a photo or scan of the Aadhaar here"
      />
    );

  return (
    <div className="space-y-4">
      <OptionBar>
        <span className="text-sm text-muted">Cover the</span>
        <div className="flex flex-wrap gap-2">
          {PARTS.map(({ id, label }) => (
            <Button
              key={id}
              variant="secondary"
              size="sm"
              onClick={() =>
                editor.add(
                  coverFor(id, photo.canvas.width, photo.canvas.height),
                )
              }
            >
              <Plus aria-hidden="true" />
              {label}
            </Button>
          ))}
          <CoverButtons editor={editor} />
        </div>
      </OptionBar>
      <p className="text-sm text-muted">
        Add a cover, drag it into place and pull its corner until it fits. You
        can also draw straight on the picture.
      </p>
      <CoverEditor editor={editor} look={LOOK} paint={paintCovers} />
      <div className="rounded-lg border border-border bg-surface-muted/40 px-4 py-3 text-sm">
        <p className="font-medium">Look again before you save</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted">
          <li>Only the last 4 digits of the number should be readable.</li>
          <li>
            The number is often there more than once: on the front, on the back
            and in the letter around the card.
          </li>
          <li>The QR code holds your name, address, birth date and photo.</li>
        </ul>
      </div>
      <PhotoSave
        editor={editor}
        paint={paintCovers}
        suffix="masked"
        disabled={!covers.length}
      />
    </div>
  );
};

export default AadhaarMasking;
