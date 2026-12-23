"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Download,
  Eye,
  File as FileIcon,
  Mail as MailIcon,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { downloadBlob } from "@/lib/download";
import { formatBytes } from "@/tools/data/_table/format";

import { amountOf } from "../_kit/amount";
import { EntryPreview } from "../_kit/entry-preview";
import { SaveCopy } from "../_kit/save-copy";
import type { MadeFile } from "../_kit/types";
import {
  folderName,
  isMailFile,
  isRisky,
  mailDate,
  personText,
  sortAttachments,
  toPlaced,
} from "./list";
import { MailBody } from "./mail-body";
import type { Attached, Mail, Person } from "./types";

/** People shown before the rest is folded away. */
const PEOPLE_SHOWN = 8;
/** Files that can be looked at without another program. */
const SHOWABLE =
  /\.(jpe?g|png|gif|webp|avif|bmp|svg|txt|csv|tsv|json|xml|ics|vcf|md|log|html?|asc)$/i;

/** Lists people, and the rest of a long list on request. */
const People = ({ people }: { people: readonly Person[] }) => {
  const [all, setAll] = useState(false);
  const shown = all ? people : people.slice(0, PEOPLE_SHOWN);
  return (
    <>
      {shown.map(personText).join(", ")}
      {shown.length < people.length && (
        <>
          {" "}
          <button
            type="button"
            className="cursor-pointer font-medium text-accent hover:underline"
            onClick={() => setAll(true)}
          >
            and {people.length - shown.length} more
          </button>
        </>
      )}
    </>
  );
};

/** Lists the attachments with ways to look at them and save them. */
const Attachments = ({
  mail,
  onOpen,
}: {
  mail: Mail;
  onOpen?: (file: File) => void;
}) => {
  const [preview, setPreview] = useState<MadeFile | null>(null);
  const { files, pictures } = useMemo(() => sortAttachments(mail), [mail]);
  const [withPictures, setWithPictures] = useState(false);
  const listed: readonly Attached[] = useMemo(
    () => (withPictures ? [...files, ...pictures] : files),
    [files, pictures, withPictures],
  );
  const placed = useMemo(() => toPlaced(listed, mail.date), [listed, mail]);
  if (!files.length && !pictures.length)
    return <p className="text-sm text-muted">No attachments.</p>;
  return (
    <section aria-label="Attachments" className="space-y-3">
      <h3 className="text-sm font-medium">
        {files.length ? amountOf(files.length, "attachment") : "No attachments"}
      </h3>
      {placed.length > 0 && (
        <ul className="divide-y divide-border rounded-lg border border-border text-sm">
          {placed.map(({ path, file }, index) => {
            const isMail = isMailFile(listed[index]);
            return (
              <li
                key={path}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2"
              >
                <span className="flex min-w-0 flex-[1_1_14rem] items-start gap-2">
                  {isMail ? (
                    <MailIcon
                      className="mt-0.5 size-4 shrink-0 text-muted"
                      aria-hidden="true"
                    />
                  ) : (
                    <FileIcon
                      className="mt-0.5 size-4 shrink-0 text-muted"
                      aria-hidden="true"
                    />
                  )}
                  <span className="min-w-0">
                    <span className="font-medium break-all">{path}</span>{" "}
                    <span className="text-xs text-muted">
                      {formatBytes(file.size)}
                    </span>
                    {isRisky(path) && (
                      <span className="flex items-start gap-1 text-xs text-warning">
                        <TriangleAlert
                          className="mt-0.5 size-3 shrink-0"
                          aria-hidden="true"
                        />
                        Can do harm. Open it only if you expected it.
                      </span>
                    )}
                  </span>
                </span>
                <span className="flex gap-1">
                  {isMail && onOpen && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Open ${path}`}
                      onClick={() => onOpen(file)}
                    >
                      <MailIcon aria-hidden="true" />
                      Open
                    </Button>
                  )}
                  {SHOWABLE.test(path) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Preview ${path}`}
                      onClick={() => setPreview({ name: path, data: file })}
                    >
                      <Eye aria-hidden="true" />
                      Preview
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label={`Download ${path}`}
                    onClick={() => downloadBlob(file, path)}
                  >
                    <Download aria-hidden="true" />
                    Download
                  </Button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {pictures.length > 0 && (
        <button
          type="button"
          className="cursor-pointer text-sm font-medium text-accent hover:underline"
          onClick={() => setWithPictures(!withPictures)}
        >
          {withPictures ? "Hide" : "List"}{" "}
          {amountOf(pictures.length, "picture")} of the text too
        </button>
      )}
      {preview && (
        <EntryPreview file={preview} onClose={() => setPreview(null)} />
      )}
      {placed.length > 1 && <SaveCopy files={placed} name={folderName(mail)} />}
    </section>
  );
};

/** Shows an email: who, when, the text, the attachments and the technical lines. */
export const MailView = ({
  mail,
  filesFirst = false,
  onOpen,
  children,
}: {
  mail: Mail;
  /** Puts the attachments before the text. */
  filesFirst?: boolean;
  /** Opens an email that is attached to this one. */
  onOpen?: (file: File) => void;
  /** Buttons for the whole email. */
  children?: ReactNode;
}) => {
  const rows: [label: string, value: ReactNode][] = [];
  if (mail.from) rows.push(["From", personText(mail.from)]);
  for (const [label, people] of [
    ["To", mail.to],
    ["Cc", mail.cc],
    ["Bcc", mail.bcc],
    ["Replies go to", mail.replyTo],
  ] as const)
    if (people.length)
      rows.push([label, <People key={label} people={people} />]);
  if (mail.date !== undefined)
    rows.push(["Date", `${mailDate(mail.date)}, in your time zone`]);
  for (const { label, value } of mail.details) rows.push([label, value]);
  const files = <Attachments key={mail.source} mail={mail} onOpen={onOpen} />;
  const lines = mail.headers
    .map(({ name, value }) => `${name}: ${value}`)
    .join("\n");
  return (
    <article className="space-y-5">
      <header className="space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="min-w-0 flex-[1_1_15rem] text-lg font-semibold wrap-anywhere">
            {mail.subject ||
              (mail.kind === "tnef" ? mail.source : "No subject")}
          </h2>
          {children}
        </div>
        <dl className="space-y-1 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-x-3 sm:grid-cols-[8rem_1fr]">
              <dt className="text-muted">{label}</dt>
              <dd className="min-w-0 wrap-anywhere whitespace-pre-line">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        {mail.notes.map((note) => (
          <p key={note} className="flex items-start gap-2 text-sm text-warning">
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {note}
          </p>
        ))}
      </header>
      {filesFirst && files}
      {(!filesFirst || mail.html || mail.text) && <MailBody mail={mail} />}
      {!filesFirst && files}
      {mail.headers.length > 0 && (
        <details className="rounded-lg border border-border text-sm">
          <summary className="cursor-pointer px-4 py-2.5 font-medium">
            Technical lines ({mail.headers.length})
          </summary>
          <div className="space-y-3 border-t border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-muted">
                The{" "}
                <Link
                  href="/tools/email-header-analyzer"
                  className="font-medium text-accent hover:underline"
                >
                  Email Header Analyzer
                </Link>{" "}
                explains them and shows the way that the email took.
              </p>
              <CopyButton value={lines} />
            </div>
            <pre className="max-h-80 overflow-auto rounded border border-border bg-surface-muted/40 p-3 font-mono text-xs wrap-anywhere whitespace-pre-wrap">
              {lines}
            </pre>
          </div>
        </details>
      )}
    </article>
  );
};
