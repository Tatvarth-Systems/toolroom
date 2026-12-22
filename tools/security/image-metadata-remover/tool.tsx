"use client";

import { useRef, useState } from "react";
import { CircleCheck, Download, Eraser } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { downloadBlob } from "@/lib/download";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { formatBytes } from "@/tools/data/_table/format";
import { createZip } from "@/tools/data/_table/zip";

import { cleanName, removeMetadata, type Cleaned } from "./logic";

type Entry = {
  id: number;
  name: string;
  type: string;
  size: number;
  result?: Cleaned;
  error?: string;
};

/** Image metadata remover: cleans any number of photos without compressing them again. */
const ImageMetadataRemover = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [neutral, setNeutral] = useState(false);
  const nextId = useRef(0);
  /** Changes when the list is cleared, so files still being read are dropped. */
  const turn = useRef(0);

  /** Cleans files one after another and lists them. */
  const add = async (files: File[]) => {
    const mine = turn.current;
    for (const file of files) {
      const entry: Entry = {
        id: nextId.current++,
        name: file.name,
        type: file.type || "application/octet-stream",
        size: file.size,
      };
      try {
        entry.result = removeMetadata(
          new Uint8Array(
            await file.arrayBuffer().catch(() => {
              throw new Error("This file couldn't be read.");
            }),
          ),
        );
      } catch (error) {
        entry.error = error instanceof Error ? error.message : String(error);
      }
      if (mine !== turn.current) return;
      setEntries((current) => [...current, entry]);
    }
  };

  const cleaned = entries
    .filter(({ result }) => result)
    .map((entry, index) => ({
      ...entry,
      newName: cleanName(entry.name, neutral, index + 1),
    }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-4">
        <FileDrop
          accept="image/jpeg,image/png,image/webp,image/avif,.heic,.heif"
          multiple
          onFiles={(files) => void add(files)}
          title="Drop your photos here"
          hint="JPG, PNG, WebP, HEIC and AVIF, as many as you like. They aren't uploaded."
          className="py-12"
        />
        <Checkbox
          label="Give the files neutral names, such as photo-1.jpg"
          checked={neutral}
          onChange={() => setNeutral(!neutral)}
        />
        <p className="text-sm text-muted">
          Names like IMG_20260314_0926 tell the date and time as well.
        </p>
      </div>

      <div className="min-w-0 space-y-4">
        {entries.length === 0 ? (
          <ResultEmpty>Cleaned photos appear here</ResultEmpty>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {cleaned.length > 1 && (
                <Button
                  onClick={() =>
                    downloadBlob(
                      new Blob(
                        [
                          new Uint8Array(
                            createZip(
                              cleaned.map(({ newName, result }) => ({
                                name: newName,
                                data: result!.data,
                              })),
                            ),
                          ),
                        ],
                        { type: "application/zip" },
                      ),
                      "clean-photos.zip",
                    )
                  }
                >
                  <Download aria-hidden="true" />
                  Save all {cleaned.length} as ZIP
                </Button>
              )}
              <Button
                variant="ghost"
                onClick={() => {
                  turn.current++;
                  setEntries([]);
                }}
              >
                <Eraser aria-hidden="true" />
                Clear
              </Button>
            </div>
            <ul className="space-y-3" aria-live="polite">
              {entries.map(({ id, name, type, size, result, error }) => {
                const newName = cleaned.find((item) => item.id === id)?.newName;
                return (
                  <li
                    key={id}
                    className="space-y-2 rounded-lg border border-border p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="min-w-0 text-sm">
                        <span className="font-medium break-all">
                          {newName ?? name}
                        </span>{" "}
                        <span className="text-muted">
                          · {formatBytes(result?.data.length ?? size)}
                        </span>
                      </p>
                      {result && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            downloadBlob(
                              new Blob([result.data], { type }),
                              newName ?? name,
                            )
                          }
                        >
                          <Download aria-hidden="true" />
                          Save
                        </Button>
                      )}
                    </div>
                    {error && <p className="text-sm text-danger">{error}</p>}
                    {result &&
                      (result.removed.length ? (
                        <div className="text-sm">
                          <p className="flex items-center gap-1.5 font-medium text-success">
                            <CircleCheck
                              className="size-4 shrink-0"
                              aria-hidden="true"
                            />
                            Removed
                          </p>
                          <ul className="mt-1 list-disc pl-10 text-muted">
                            {result.removed.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <p className="text-sm text-muted">
                          Nothing hidden was found in this file.
                        </p>
                      ))}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
};

export default ImageMetadataRemover;
