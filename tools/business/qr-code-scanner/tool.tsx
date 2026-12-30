"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, TriangleAlert } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button, buttonVariants } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { ExternalLink } from "@/components/ui/external-link";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { CameraView } from "./camera";
import { readCode } from "./logic";

/** Loads the QR reader in the browser only; it would add weight to the server for nothing. */
const loadDecoder = () => (import.meta.env.SSR ? null : import("./decode"));

/** Shows what a code holds, with warnings before any button that acts on it. */
const CodeResult = ({ text }: { text: string }) => {
  const { title, rows, open, warnings } = readCode(text);

  return (
    <div
      role="status"
      className="space-y-4 rounded-card border border-border-strong bg-surface-muted px-5 py-4"
    >
      <p className="text-sm text-muted">{title}</p>
      <dl className="space-y-3">
        {rows.map(({ label, value }, index) => (
          <div key={index}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="flex items-start justify-between gap-3">
              <span className="max-h-60 min-w-0 overflow-y-auto font-medium break-words whitespace-pre-wrap">
                {value}
              </span>
              {rows.length > 1 && (
                <CopyButton
                  value={value}
                  variant="ghost"
                  className="shrink-0"
                />
              )}
            </dd>
          </div>
        ))}
      </dl>
      {warnings.length > 0 && (
        <ul className="space-y-2 rounded-lg bg-warning-soft px-3 py-2.5 text-sm">
          {warnings.map((warning) => (
            <li key={warning} className="flex gap-2">
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-warning"
              />
              {warning}
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        {open && (
          <ExternalLink
            href={open}
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            Open link
          </ExternalLink>
        )}
        <CopyButton value={text} label="Copy everything" />
      </div>
    </div>
  );
};

/** QR scanner: reads a code from a picture, the clipboard or the camera and explains it. */
const QrCodeScanner = () => {
  const decoder = useBrowserModule(loadDecoder);
  const [camera, setCamera] = useState(false);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  /** Counts pictures, so a slow one can't replace the result of a newer one. */
  const turn = useRef(0);

  /** Reads a code from a picture, or says why it couldn't. */
  const readFile = async (file: File) => {
    if (!decoder) return;
    const mine = ++turn.current;
    setCamera(false);
    setText("");
    setNote("Looking for a code…");
    let found: string | undefined;
    let problem =
      "No QR code found. Crop the picture close to the code, or take a sharper one straight on.";
    try {
      // Lets the message above appear before the search keeps the page busy.
      await new Promise((resolve) => setTimeout(resolve, 30));
      found = await decoder.readImage(file);
    } catch {
      problem =
        "This file couldn't be opened as a picture. Try a PNG, JPG or WebP, or a screenshot of it.";
    }
    if (mine !== turn.current) return;
    setText(found ?? "");
    setNote(found ? "" : problem);
  };

  useEffect(() => {
    /** Reads a picture pasted anywhere on the page. */
    const paste = (event: ClipboardEvent) => {
      const picture = [...(event.clipboardData?.files ?? [])].find((file) =>
        file.type.startsWith("image/"),
      );
      if (!picture) return;
      event.preventDefault();
      void readFile(picture);
    };
    document.addEventListener("paste", paste);
    return () => document.removeEventListener("paste", paste);
  });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-4">
        {camera && decoder ? (
          <CameraView
            read={decoder.readFrame}
            onText={(found) => {
              turn.current++;
              setText(found);
              setNote("");
              setCamera(false);
            }}
            onClose={() => setCamera(false)}
          />
        ) : (
          <>
            <Button
              size="lg"
              className="w-full"
              disabled={!decoder}
              onClick={() => {
                setNote("");
                setCamera(true);
              }}
            >
              <Camera aria-hidden="true" />
              Scan with the camera
            </Button>
            <FileDrop
              accept="image/*"
              title="Or drop a picture of a QR code"
              hint="A screenshot or photo. You can also paste one with Ctrl+V or ⌘V."
              onFiles={([file]) => void readFile(file)}
            />
          </>
        )}
      </div>
      <div className="min-w-0">
        {text ? (
          <CodeResult text={text} />
        ) : (
          <ResultEmpty>{note || "What the code says appears here"}</ResultEmpty>
        )}
      </div>
    </div>
  );
};

export default QrCodeScanner;
