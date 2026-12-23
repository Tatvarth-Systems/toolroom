"use client";

import { useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SelectField } from "@/components/ui/select-field";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatCount } from "@/tools/data/_table/format";

import { FileTree } from "../_kit/file-tree";
import { FolderDrop } from "../_kit/folder-drop";
import { GatheredFiles } from "../_kit/gathered-files";
import { Progress } from "../_kit/progress";
import { SampleButton } from "../_kit/sample-button";
import { SaveCopy } from "../_kit/save-copy";
import type { PlacedFile } from "../_kit/types";
import { useFiles } from "../_kit/use-files";
import { useJob } from "../_kit/use-job";
import { LAYOUTS, organizePhotos, type Layout, type Source } from "./logic";

const SOURCES: readonly { source: Source; label: string }[] = [
  { source: "taken", label: "Date taken, from the file" },
  { source: "name", label: "Date in the file name" },
  { source: "changed", label: "Date of the last change" },
  { source: "none", label: "No date found" },
  { source: "other", label: "Not a photo or video" },
];

/** Makes photos and videos with names as phones and messengers give them. */
const samplePhotos = (): PlacedFile[] =>
  [
    "IMG_20260114_093012.jpg",
    "IMG_20260114_174455.jpg",
    "VID_20260208_120530.mp4",
    "IMG-20251231-WA0007.jpg",
    "Screenshot 2025-11-02 at 08.15.00.png",
    "holiday.jpg",
  ].map((name) => ({
    path: `Phone/${name}`,
    file: new File(["Sample"], name, {
      lastModified: new Date(2026, 2, 5).getTime(),
    }),
  }));

/** Photo Organizer: sorts photos and videos into folders by the date they were taken. */
const PhotoOrganizer = () => {
  const state = useFiles();
  const { files } = state;
  const [layout, setLayout] = useState<Layout>("month");
  const [guess, setGuess] = useState(false);
  const [stamp, setStamp] = useState(false);
  const { run, cancel, read } = useJob("photoDates");
  const input = useMemo(
    () => ({ files: files.map(({ file }) => file) }),
    [files],
  );
  const { busy, progress, output, error } = read(input);
  const sorted = useMemo(
    () => output && organizePhotos(files, output, { layout, guess, stamp }),
    [files, output, layout, guess, stamp],
  );
  const items = useMemo(
    () =>
      (sorted?.files ?? []).map(({ path, file }, id) => ({
        id,
        path,
        size: file.size,
      })),
    [sorted],
  );

  return (
    <div className="space-y-5">
      <FolderDrop
        onFiles={state.add}
        title={
          state.empty ? "Drop photos, videos or whole folders" : "Drop more"
        }
        hint="Your browser may call this an upload. Nothing leaves your device, and the originals stay where they are."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && (
          <SampleButton onClick={() => state.add(samplePhotos())} />
        )}
      </FolderDrop>
      {!state.empty && (
        <>
          {!sorted && !busy && (
            <>
              <GatheredFiles state={state} />
              <Button
                size="lg"
                disabled={!files.length}
                onClick={() => void run(input)}
              >
                <CalendarDays aria-hidden="true" />
                Sort by date
              </Button>
            </>
          )}
          {busy && (
            <Progress
              label="Reading when photos were taken"
              progress={progress}
              onCancel={cancel}
            />
          )}
          {error && <StatusLine error={error} />}
          {sorted && (
            <>
              <div className="grid items-start gap-4 sm:grid-cols-2">
                <SelectField
                  label="Folders"
                  value={layout}
                  onChange={(value) => setLayout(value as Layout)}
                  options={LAYOUTS}
                />
                <div className="flex flex-col gap-2 sm:pt-7">
                  <Checkbox
                    label="Put date and time in front of names"
                    checked={stamp}
                    onChange={() => setStamp(!stamp)}
                  />
                  <Checkbox
                    label="Without a date, use the last change"
                    checked={guess}
                    onChange={() => setGuess(!guess)}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p role="status" className="text-sm font-medium">
                  This is how your files would be sorted.
                </p>
                <Button variant="ghost" size="sm" onClick={cancel}>
                  Back to the files
                </Button>
              </div>
              <dl className="divide-y divide-border rounded-md border border-border text-sm">
                {SOURCES.filter(({ source }) => sorted.counts[source] > 0).map(
                  ({ source, label }) => (
                    <div
                      key={source}
                      className="flex justify-between gap-3 px-3 py-2"
                    >
                      <dt className="text-muted">{label}</dt>
                      <dd className="tabular-nums">
                        {formatCount(sorted.counts[source])}
                      </dd>
                    </div>
                  ),
                )}
              </dl>
              <FileTree items={items} label="Sorted files" />
              <SaveCopy files={sorted.files} name="Photos by date" />
            </>
          )}
        </>
      )}
    </div>
  );
};

export default PhotoOrganizer;
