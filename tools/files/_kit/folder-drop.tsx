"use client";

import { useEffect, useState, type DragEvent, type ReactNode } from "react";
import { FileUp, FolderOpen, LoaderCircle, Upload } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";

import { placeFile, readDrop } from "./read-folder";
import { runJob } from "./run-job";
import type { PlacedFile } from "./types";

type FolderDropProps = {
  onFiles: (files: PlacedFile[]) => void;
  title: string;
  hint: ReactNode;
  /** File types that the button offers; anything when left out. */
  accept?: string;
  multiple?: boolean;
  /** Offers a button for a whole folder. */
  folders?: boolean;
  /** Loads the engine for RAR, 7z and others ahead of time. */
  archives?: boolean;
  /** Loads what Office files need ahead of time. */
  office?: boolean;
  /** Loads what email files need ahead of time. */
  mail?: boolean;
  /** Loads the readers for details of all kinds of files ahead of time. */
  details?: boolean;
  /** Another button, such as one for a sample. */
  children?: ReactNode;
  className?: string;
};

const buttonClasses = cn(
  buttonVariants({ variant: "secondary", size: "sm" }),
  "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
);

/** Drop target for files and whole folders that keeps their places. Files stay on the device. */
export const FolderDrop = ({
  onFiles,
  title,
  hint,
  accept,
  multiple = true,
  folders = true,
  archives = false,
  office = false,
  mail = false,
  details = false,
  children,
  className,
}: FolderDropProps) => {
  const [dragging, setDragging] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");

  // A failure doesn't matter here: the real job loads the code again and says what is wrong.
  useEffect(() => {
    const control = new AbortController();
    const timer = setTimeout(() => {
      void runJob(
        "warmUp",
        { archives, office, mail, details },
        { signal: control.signal },
      ).catch(() => undefined);
      // The page itself cleans the text of an email before it shows it.
      if (mail && !import.meta.env.SSR)
        void import("../_mail/clean-html").catch(() => undefined);
    }, 1500);
    return () => {
      clearTimeout(timer);
      control.abort();
    };
  }, [archives, office, mail, details]);

  /** Hands over files, or only the first when one is wanted. */
  const pass = (files: PlacedFile[]) => {
    setError("");
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  };

  /** Reads what was dropped, which takes a moment for large folders. */
  const drop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    setReading(true);
    try {
      pass(await readDrop(event.dataTransfer));
    } catch {
      setError(
        "This couldn't be read. Try the button instead, or drop fewer files.",
      );
    }
    setReading(false);
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => void drop(event)}
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border-strong bg-surface-muted/40 px-6 py-8 text-center transition-colors",
        dragging && "border-ring bg-accent-soft",
        className,
      )}
    >
      {reading ? (
        <LoaderCircle
          className="size-6 animate-spin text-accent"
          aria-hidden="true"
        />
      ) : (
        <Upload className="size-6 text-muted" aria-hidden="true" />
      )}
      <div className="space-y-1">
        <p className="text-sm font-medium">
          {reading ? "Reading the folder…" : title}
        </p>
        <p className="text-xs text-muted">{hint}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <label className={buttonClasses}>
          <FileUp aria-hidden="true" />
          {multiple ? "Choose files" : "Choose a file"}
          <input
            type="file"
            accept={accept}
            multiple={multiple}
            className="sr-only"
            onChange={(event) => {
              pass([...(event.target.files ?? [])].map(placeFile));
              // Lets the same file be picked again later.
              event.target.value = "";
            }}
          />
        </label>
        {folders && (
          <label className={buttonClasses}>
            <FolderOpen aria-hidden="true" />
            Choose a folder
            <input
              type="file"
              // React doesn't know this attribute, which every desktop browser supports.
              {...{ webkitdirectory: "" }}
              className="sr-only"
              onChange={(event) => {
                pass([...(event.target.files ?? [])].map(placeFile));
                event.target.value = "";
              }}
            />
          </label>
        )}
        {children}
      </div>
      {error && <StatusLine error={error} />}
    </div>
  );
};
