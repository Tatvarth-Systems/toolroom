"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { formatBytes } from "@/tools/data/_table/format";

import type { MadeFile } from "./types";

/** Most bytes of a text that are shown. */
const TEXT_SHOWN = 100_000;
/** Largest picture that is shown, since it is held in memory twice. */
const LARGEST_PICTURE = 30_000_000;

const PICTURES: Readonly<Record<string, string>> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  bmp: "image/bmp",
  svg: "image/svg+xml",
};

type Shown = { picture: string } | { text: string; cut: boolean } | "none";

/** Turns a blob into a data: address, the only kind the site lets pictures have. */
const toAddress = (blob: Blob, type: string): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(new Blob([blob], { type }));
  });

/** Decides how a file can be shown: as a picture, as text, or not at all. */
const prepare = async ({ name, data }: MadeFile): Promise<Shown> => {
  const type = PICTURES[name.split(".").pop()?.toLowerCase() ?? ""];
  if (type && data.size <= LARGEST_PICTURE)
    return { picture: await toAddress(data, type) };
  const bytes = new Uint8Array(await data.slice(0, TEXT_SHOWN).arrayBuffer());
  const utf16 =
    (bytes[0] === 0xff && bytes[1] === 0xfe) ||
    (bytes[0] === 0xfe && bytes[1] === 0xff);
  // A zero byte is the usual sign of a file that isn't text.
  if (!utf16 && bytes.includes(0)) return "none";
  const text = new TextDecoder(
    utf16 ? (bytes[0] === 0xff ? "utf-16le" : "utf-16be") : "utf-8",
  ).decode(bytes);
  const broken = text.split("\ufffd").length - 1;
  return broken > 2 + text.length / 50
    ? "none"
    : { text, cut: data.size > TEXT_SHOWN };
};

/** Shows an unpacked file when it is a picture or text. A file is never run or opened as a page. */
export const EntryPreview = ({
  file,
  onClose,
}: {
  file: MadeFile;
  onClose: () => void;
}) => {
  const [state, setState] = useState<{ file: MadeFile; shown: Shown }>();
  useEffect(() => {
    let live = true;
    prepare(file)
      .catch((): Shown => "none")
      .then((shown) => live && setState({ file, shown }));
    return () => {
      live = false;
    };
  }, [file]);
  const shown = state?.file === file ? state.shown : undefined;

  return (
    <section
      aria-label={`Preview of ${file.name}`}
      className="space-y-3 rounded-lg border border-border p-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1 text-sm">
          <span className="font-medium break-all">{file.name}</span>{" "}
          <span className="text-muted">· {formatBytes(file.data.size)}</span>
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => downloadBlob(file.data, file.name)}
        >
          <Download aria-hidden="true" />
          Download
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label="Close the preview"
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
      {shown === "none" && (
        <p className="text-sm text-muted">
          This kind of file has no preview here. Download it to open it.
        </p>
      )}
      {typeof shown === "object" && "picture" in shown && (
        // eslint-disable-next-line @next/next/no-img-element -- a data: address made on the device
        <img
          src={shown.picture}
          alt={file.name}
          className="mx-auto max-h-96 max-w-full rounded border border-border object-contain"
        />
      )}
      {typeof shown === "object" && "text" in shown && (
        <>
          <pre className="max-h-96 overflow-auto rounded border border-border bg-surface-muted/40 p-3 font-mono text-xs whitespace-pre-wrap">
            {shown.text || "This file is empty."}
          </pre>
          {shown.cut && (
            <p className="text-xs text-muted">Only the beginning is shown.</p>
          )}
        </>
      )}
    </section>
  );
};
