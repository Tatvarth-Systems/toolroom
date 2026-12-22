"use client";

import { useState } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { formatBytes } from "@/tools/data/_table/format";

import { NoteList } from "../_kit/note-list";
import { ValueList } from "../_kit/value-list";
import { contentType, findTypes, identifyFile, type Identified } from "./logic";

type Checked = { name: string; size: number; result: Identified };

const BASIS: Record<Identified["by"], string> = {
  contents: "Recognised by its contents",
  name: "Taken from the name, because this type has no fixed beginning",
  text: "Plain text without a known extension",
  nothing: "Not recognised",
};
/** Bytes read from each end of a file; ZIP archives list their files at the end. */
const START = 4096;
const END = 65_536;

/** Result for a dropped file. */
const FileResult = ({ name, size, result }: Checked) => {
  const { entry, by, mismatch } = result;
  return (
    <div className="space-y-3">
      <p role="status" className="text-sm font-medium break-all">
        {name} <span className="text-muted">({formatBytes(size)})</span>
      </p>
      <ValueList
        items={[
          { label: "Type", value: entry.name },
          { label: "MIME type", value: entry.mime, highlighted: true },
          {
            label: "Usual extension",
            value: entry.extensions.map((item) => `.${item}`).join(", "),
          },
          { label: "Header", value: contentType(entry.mime) },
        ]}
      />
      <p className="text-sm text-muted">{BASIS[by]}.</p>
      <NoteList
        notes={
          mismatch
            ? [
                `The name ends in .${mismatch}, but the contents are something else: ${entry.name}. Be careful if you didn't expect that.`,
              ]
            : []
        }
      />
    </div>
  );
};

/** MIME type search, and recognition of a file by its first bytes. */
const MimeTypeLookup = () => {
  const [query, setQuery] = useState("");
  const [checked, setChecked] = useState<Checked | null>(null);
  const [error, setError] = useState("");
  const found = findTypes(query);

  /** Reads both ends of a file and identifies it. */
  const check = async ([file]: File[]) => {
    try {
      const [start, end] = await Promise.all(
        [file.slice(0, START), file.slice(Math.max(0, file.size - END))].map(
          async (part) => new Uint8Array(await part.arrayBuffer()),
        ),
      );
      setChecked({
        name: file.name,
        size: file.size,
        result: identifyFile(file.name, start, end),
      });
      setError("");
    } catch {
      setError(`${file.name} couldn't be read. Folders can't be checked.`);
    }
  };

  return (
    <div className="space-y-6">
      <section className="space-y-3" aria-label="Search">
        <TextField
          label="Extension, MIME type or name"
          value={query}
          onChange={setQuery}
          placeholder="xlsx, image/webp, subtitles…"
          spellCheck={false}
          autoCapitalize="off"
        />
        {found.length ? (
          <div className="max-h-96 overflow-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-surface-muted text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Extension</th>
                  <th className="px-3 py-2 font-medium">MIME type</th>
                  <th className="px-3 py-2">
                    <span className="sr-only">Copy</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {found.map(({ extensions, mime, name }) => (
                  <tr key={mime}>
                    <td className="px-3 py-2 align-top font-mono text-[13px]">
                      {extensions.map((item) => `.${item}`).join(" ") || "–"}
                    </td>
                    <td className="px-3 py-2">
                      <span className="font-mono text-[13px] break-all">
                        {mime}
                      </span>
                      <span className="block text-muted">{name}</span>
                    </td>
                    <td className="px-1 py-1 text-right">
                      <CopyButton value={mime} variant="ghost" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Nothing found. Files of an unknown type are sent as
            application/octet-stream.
          </p>
        )}
      </section>

      <section
        className="space-y-3 border-t border-border pt-5"
        aria-labelledby="check-file"
      >
        <h3 id="check-file" className="font-display text-lg font-semibold">
          What type is this file?
        </h3>
        <FileDrop
          accept=""
          onFiles={check}
          title="Drop any file here"
          hint="It is recognised by its contents, not by its name, and stays on your device."
        />
        {error && <p className="text-sm text-danger">{error}</p>}
        {checked && <FileResult {...checked} />}
      </section>
    </div>
  );
};

export default MimeTypeLookup;
