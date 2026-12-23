"use client";

import { useState, type ReactNode } from "react";
import {
  FileText,
  KeyRound,
  LoaderCircle,
  RefreshCw,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { formatBytes } from "@/tools/data/_table/format";
import { SecretField } from "@/tools/security/_kit/secret-field";

import type { SampleKind } from "./sample";
import type { OpenPdf } from "./types";
import { usePdfs, type Entry, type PdfsState } from "./use-pdfs";

const PDF_TYPES = ".pdf,application/pdf";

/** Asks for PDFs by drop or choice, and offers a sample to try the tool with. */
export const PdfDrop = ({
  pdfs,
  title,
  multiple = false,
  compact = false,
}: {
  pdfs: PdfsState;
  title: string;
  multiple?: boolean;
  /** Smaller, for adding more files to a list. */
  compact?: boolean;
}) => (
  <div className="space-y-3">
    <FileDrop
      accept={PDF_TYPES}
      multiple={multiple}
      onFiles={(files) => pdfs.add(files)}
      title={title}
      hint={`${multiple ? "They are" : "It is"} opened by your browser and ${multiple ? "stay" : "stays"} on this device.`}
      className={compact ? "py-5" : "py-12"}
    />
    {!compact && (
      <div className="flex justify-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void pdfs.openSample()}
        >
          <Sparkles aria-hidden="true" />
          {multiple ? "Try it with sample files" : "Try it with a sample"}
        </Button>
      </div>
    )}
    {pdfs.error && <StatusLine error={pdfs.error} />}
  </div>
);

/** Asks for the password of a locked file. */
const PasswordForm = ({
  name,
  wrong,
  onSubmit,
}: {
  name: string;
  wrong: boolean;
  onSubmit: (password: string) => void;
}) => {
  const [password, setPassword] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (password) onSubmit(password);
      }}
      className="max-w-md space-y-3"
    >
      <SecretField
        label={`${name} needs a password to open`}
        value={password}
        onChange={setPassword}
        error={
          wrong
            ? "That password didn't open it. Check capital letters and try again."
            : undefined
        }
        hint="It is used on this device only and isn't saved."
      />
      <Button type="submit" disabled={!password}>
        <KeyRound aria-hidden="true" />
        Open file
      </Button>
    </form>
  );
};

/** Shows what an entry that isn't ready is waiting for: loading, a password, a confirmation or another file. */
export const EntryGate = ({
  entry,
  pdfs,
  readOnly = false,
}: {
  entry: Entry;
  pdfs: Pick<PdfsState, "unlock" | "allow">;
  /** For tools that take something out of the file and don't save a new version of it. */
  readOnly?: boolean;
}) => {
  const { id, file } = entry;
  if (entry.state === "opening")
    return (
      <p role="status" className="flex items-center gap-2 text-sm text-muted">
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        Opening {file.name}
      </p>
    );
  if (entry.state === "failed")
    return (
      <p role="alert" className="text-sm text-danger">
        {file.name}: {entry.message}
      </p>
    );
  if (entry.state === "locked")
    return (
      <PasswordForm
        key={id}
        name={file.name}
        wrong={entry.wrong}
        onSubmit={(password) => pdfs.unlock(id, password)}
      />
    );
  if (entry.state === "restricted")
    return (
      <div className="space-y-3 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
        <p>
          The author of <strong>{file.name}</strong> limited printing, copying
          or changing it.{" "}
          {readOnly
            ? "Go on only if you are allowed to use what is in this document."
            : "The new file won't have those limits, so go on only if you are allowed to change this document."}
        </p>
        <Button variant="secondary" size="sm" onClick={() => pdfs.allow(id)}>
          {readOnly ? "I'm allowed to use it" : "I'm allowed to change it"}
        </Button>
      </div>
    );
  return null;
};

/** Says what is lost when a signed or locked file is changed. */
export const PdfWarnings = ({ pdfs }: { pdfs: readonly OpenPdf[] }) => {
  const signed = pdfs.some((pdf) => pdf.signed);
  const locked = pdfs.some((pdf) => pdf.password);
  return (
    (signed || locked) && (
      <ul className="space-y-1 text-sm text-warning">
        {signed && (
          <li className="flex items-start gap-1.5">
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            Digitally signed. Any change ends the signature, so keep the
            original as proof.
          </li>
        )}
        {locked && (
          <li className="flex items-start gap-1.5">
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            The new file won&apos;t ask for a password.
          </li>
        )}
      </ul>
    )
  );
};

/** Line with the opened file and a way to choose another. */
const PdfHeader = ({ pdf, onClose }: { pdf: OpenPdf; onClose: () => void }) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
    <FileText className="size-5 shrink-0 text-muted" aria-hidden="true" />
    <p className="flex min-w-0 flex-1 flex-col text-sm sm:flex-row sm:gap-2">
      <span className="truncate font-medium">{pdf.name}</span>
      <span className="shrink-0 text-muted">
        {pluralize(pdf.sizes.length, "page")} · {formatBytes(pdf.file.size)}
      </span>
    </p>
    <Button variant="ghost" size="sm" onClick={onClose}>
      <RefreshCw aria-hidden="true" />
      Another file
    </Button>
  </div>
);

/** Frame of every tool that works on one PDF: asks for it, opens it, then shows the tool. */
export const SinglePdf = ({
  title,
  sample,
  warn = true,
  children,
}: {
  title: string;
  /** The kind of sample file that shows best what the tool does. */
  sample?: SampleKind;
  /** Turn off for tools that only read the file. */
  warn?: boolean;
  children: (pdf: OpenPdf) => ReactNode;
}) => {
  const pdfs = usePdfs({ sample });
  const [entry] = pdfs.entries;
  if (!entry || entry.state === "failed")
    return (
      <div className="space-y-4">
        {entry && <EntryGate entry={entry} pdfs={pdfs} readOnly={!warn} />}
        <PdfDrop pdfs={pdfs} title={title} />
      </div>
    );
  if (entry.state !== "open")
    return (
      <div className="space-y-4">
        <EntryGate entry={entry} pdfs={pdfs} readOnly={!warn} />
        {entry.state !== "opening" && (
          <Button variant="ghost" size="sm" onClick={pdfs.clear}>
            <RefreshCw aria-hidden="true" />
            Another file
          </Button>
        )}
      </div>
    );
  return (
    <div className="space-y-4">
      <PdfHeader pdf={entry.pdf} onClose={pdfs.clear} />
      {warn && <PdfWarnings pdfs={[entry.pdf]} />}
      {children(entry.pdf)}
    </div>
  );
};
