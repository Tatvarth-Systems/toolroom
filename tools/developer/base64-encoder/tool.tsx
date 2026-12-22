"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { formatBytes } from "@/tools/data/_table/format";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import type { Bytes } from "../_kit/bytes";
import {
  decodeBase64,
  encodeBytes,
  encodeText,
  toDataUri,
  type DecodedBase64,
} from "./logic";

type Mode = "text" | "file" | "decode";
type OpenFile = { name: string; mime: string; bytes: Bytes };

const MODES = [
  { value: "text", label: "Encode text" },
  { value: "file", label: "Encode file" },
  { value: "decode", label: "Decode" },
] as const;

const SAMPLES = {
  text: "Hello from ToolRoom! ₹500 · नमस्ते · 👋",
  decode:
    "SGVsbG8gZnJvbSBUb29sUm9vbSEg4oK5NTAwIMK3IOCkqOCkruCkuOCljeCkpOClhyDCtyDwn5GL",
};

/** Shows a decoded file: an image preview when there is one, and a button to save it. */
const DecodedFile = ({ decoded }: { decoded: DecodedBase64 }) => {
  const { type, bytes } = decoded;
  const mime = type?.mime ?? "application/octet-stream";
  return (
    <div className="space-y-3 rounded-lg border border-border bg-surface-muted/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          <span className="font-medium">{type?.name ?? "Binary data"}</span>{" "}
          <span className="text-muted">· {formatBytes(bytes.length)}</span>
        </p>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            downloadBlob(
              new Blob([bytes], { type: mime }),
              `decoded.${type?.extension ?? "bin"}`,
            )
          }
        >
          <Download aria-hidden="true" />
          Save file
        </Button>
      </div>
      {mime.startsWith("image/") && (
        // eslint-disable-next-line @next/next/no-img-element -- a data URI made on this device, nothing to optimise
        <img
          src={toDataUri(bytes, mime)}
          alt="Preview of the decoded image"
          className="max-h-80 max-w-full rounded-md border border-border bg-surface"
        />
      )}
    </div>
  );
};

/** Base64 encoder and decoder for text and files, with URL-safe, wrapped and data URI output. */
const Base64Encoder = () => {
  const source = useDataSource();
  const [mode, setMode] = useState<Mode>("text");
  const [file, setFile] = useState<OpenFile | null>(null);
  const [fileError, setFileError] = useState("");
  const [urlSafe, setUrlSafe] = useState(false);
  const [padding, setPadding] = useState(true);
  const [wrap, setWrap] = useState(false);
  const [dataUri, setDataUri] = useState(false);

  const text = useDeferredValue(source.text);
  const decoded = useMemo(
    () => mode === "decode" && Boolean(text.trim()) && decodeBase64(text),
    [mode, text],
  );
  const encoded = useMemo(() => {
    const options = { urlSafe, padding, wrap };
    if (mode === "text") return encodeText(text, options);
    if (mode !== "file" || !file) return "";
    return dataUri
      ? toDataUri(file.bytes, file.mime)
      : encodeBytes(file.bytes, options);
  }, [mode, text, file, dataUri, urlSafe, padding, wrap]);

  /** Reads the chosen file's bytes on this device. */
  const openFile = async ([chosen]: File[]) => {
    try {
      const bytes = new Uint8Array(await chosen.arrayBuffer());
      setFile({ name: chosen.name, mime: chosen.type, bytes });
      setFileError("");
    } catch {
      setFileError(`${chosen.name} couldn't be read.`);
    }
  };

  const value = decoded && decoded.ok && decoded.value;
  const plainOptionsOff = mode === "file" && dataUri;

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="What to do"
          options={MODES}
          value={mode}
          onChange={setMode}
          className="[&>button]:px-2 [&>button]:whitespace-nowrap sm:[&>button]:px-3"
        />
        {mode !== "decode" && (
          <>
            {mode === "file" && (
              <Checkbox
                label="As data URI"
                checked={dataUri}
                onChange={(event) => setDataUri(event.target.checked)}
              />
            )}
            <Checkbox
              label="URL-safe"
              checked={urlSafe}
              disabled={plainOptionsOff}
              onChange={(event) => setUrlSafe(event.target.checked)}
            />
            <Checkbox
              label="Padding (=)"
              checked={padding}
              disabled={plainOptionsOff}
              onChange={(event) => setPadding(event.target.checked)}
            />
            <Checkbox
              label="Wrap at 76"
              checked={wrap}
              disabled={plainOptionsOff}
              onChange={(event) => setWrap(event.target.checked)}
            />
          </>
        )}
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        {mode === "file" ? (
          <FileDrop
            accept=""
            onFiles={(files) => void openFile(files)}
            title={file ? file.name : "Drop any file here"}
            hint={
              file
                ? `${formatBytes(file.bytes.length)}. Drop another to replace it.`
                : "Images, fonts, PDFs or anything else. It stays on your device."
            }
            className="min-h-56"
          />
        ) : (
          <DataInput
            source={source}
            label={mode === "text" ? "Text" : "Base64 or data URI"}
            accept="text/*,.txt,.b64,.json,.pem"
            placeholder={
              mode === "text" ? "Type or paste text" : "Paste Base64 here"
            }
            sample={SAMPLES[mode]}
          />
        )}
        <OutputPanel
          id="base64-output"
          label={mode === "decode" ? "Decoded text" : "Base64"}
          value={mode === "decode" ? (value && value.text) || "" : encoded}
          filename={mode === "decode" ? "decoded.txt" : "encoded.txt"}
          mime="text/plain"
          placeholder={
            value && value.text === null
              ? "This isn't text. See the file below."
              : "The result appears here"
          }
        />
      </div>

      {value && (value.text === null || value.type) && (
        <DecodedFile decoded={value} />
      )}

      <StatusLine
        error={
          fileError || (decoded && !decoded.ok ? decoded.error : undefined)
        }
        success={
          value
            ? value.text === null
              ? "Decoded to a file"
              : "Decoded to text"
            : undefined
        }
      />
    </div>
  );
};

export default Base64Encoder;
