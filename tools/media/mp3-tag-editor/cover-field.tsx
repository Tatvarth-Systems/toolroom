"use client";

import { useMemo, useState } from "react";
import { Download, ImageIcon, ImagePlus, X } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { cn } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";

import { MovingPicture } from "../_kit/moving-picture";
import { prepareCover } from "./prepare-cover";
import type { Cover } from "./tag";

/** Shows the cover, with buttons to change, save or remove it. */
export const CoverField = ({
  cover,
  stem,
  onChange,
}: {
  cover?: Cover;
  /** Name for a saved cover, without an ending. */
  stem: string;
  onChange: (cover: Cover | undefined) => void;
}) => {
  const [error, setError] = useState<string>();
  const picture = useMemo(
    () => cover && new Blob([cover.data], { type: cover.mime }),
    [cover],
  );

  /** Takes a new picture. */
  const choose = async (file: File) => {
    setError(undefined);
    try {
      onChange(await prepareCover(file));
    } catch (problem) {
      setError((problem as Error).message);
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Cover</p>
      <div className="flex size-44 items-center justify-center overflow-hidden rounded-md border border-border bg-surface-muted">
        {picture ? (
          <MovingPicture data={picture} alt="Cover of this song" />
        ) : (
          <ImageIcon className="size-8 text-muted" aria-hidden="true" />
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <label
          className={cn(
            buttonVariants({ variant: "secondary", size: "sm" }),
            "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
          )}
        >
          <ImagePlus aria-hidden="true" />
          {cover ? "Change" : "Add a cover"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const [file] = event.target.files ?? [];
              if (file) void choose(file);
              event.target.value = "";
            }}
          />
        </label>
        {picture && (
          <>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Save the cover as a picture"
              onClick={() =>
                downloadBlob(
                  picture,
                  `${stem}-cover.${cover?.mime === "image/png" ? "png" : "jpg"}`,
                )
              }
            >
              <Download aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Remove the cover"
              onClick={() => onChange(undefined)}
            >
              <X aria-hidden="true" />
            </Button>
          </>
        )}
      </div>
      {error && <StatusLine error={error} />}
    </div>
  );
};
