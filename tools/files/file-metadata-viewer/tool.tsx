"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  EyeOff,
  Lock,
  MapPin,
  MessageSquareText,
  RotateCcw,
  Smartphone,
  Table2,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { ExternalLink } from "@/components/ui/external-link";
import { downloadBlob } from "@/lib/download";
import { InlineSelect, StatusLine } from "@/tools/data/_table/controls";
import { writeCsv } from "@/tools/data/_table/csv";
import { mapLink } from "@/tools/security/image-metadata-viewer/logic";

import { FolderDrop } from "../_kit/folder-drop";
import { Progress } from "../_kit/progress";
import { isSystemFile } from "../_kit/safe-path";
import { SampleButton } from "../_kit/sample-button";
import type { PlacedFile } from "../_kit/types";
import { useAutoJob } from "../_kit/use-auto-job";
import { useJob } from "../_kit/use-job";
import { toTable, toText, type Details, type NoteKind } from "./logic";
import { makeSamples } from "./sample-file";

const ICONS: Readonly<Record<NoteKind, LucideIcon>> = {
  place: MapPin,
  people: UserRound,
  time: Clock,
  device: Smartphone,
  hidden: EyeOff,
  text: MessageSquareText,
  locked: Lock,
};

/** Shows what stands out, all details and where to go on. */
const DetailsView = ({ details }: { details: Details }) => (
  <div className="space-y-6">
    <div className="flex flex-wrap items-start gap-4">
      {details.cover && (
        // eslint-disable-next-line @next/next/no-img-element -- a data: address from the visitor's own file.
        <img
          src={details.cover}
          alt="Cover stored in the file"
          className="max-h-36 max-w-36 rounded-md border border-border"
        />
      )}
      <div className="min-w-0 flex-[1_1_14rem] space-y-1">
        <h2 className="font-sans text-lg font-semibold tracking-normal wrap-anywhere">
          {details.name}
        </h2>
        <p className="text-sm text-muted">{details.type}</p>
      </div>
      <CopyButton value={toText(details)} label="Copy all" />
    </div>
    {details.notes.length > 0 && (
      <section aria-label="What stands out" className="space-y-2">
        <h3 className="text-sm font-medium">What stands out</h3>
        <ul className="grid gap-3 sm:grid-cols-2">
          {details.notes.map(({ kind, title, detail }) => {
            const Icon = ICONS[kind];
            return (
              <li
                key={title}
                className="flex gap-3 rounded-lg border border-warning/40 bg-warning-soft p-4 text-sm"
              >
                <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <div className="min-w-0 space-y-1">
                  <p className="font-semibold">{title}</p>
                  <p className="wrap-anywhere">{detail}</p>
                  {kind === "place" && details.place && (
                    <p>
                      <ExternalLink
                        href={mapLink(details.place)}
                        showIcon
                        className="font-medium underline underline-offset-4"
                      >
                        Show on OpenStreetMap
                      </ExternalLink>
                      <span className="block text-xs text-muted">
                        This tells OpenStreetMap the position.
                      </span>
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    )}
    {details.sections.map(({ title, facts }) => (
      <section key={title} className="space-y-2">
        <h3 className="text-sm font-medium">{title}</h3>
        <dl className="divide-y divide-border rounded-lg border border-border text-sm">
          {facts.map(({ label, value }, index) => (
            <div
              key={index}
              className="grid gap-x-4 px-3 py-2 sm:grid-cols-[12rem_1fr]"
            >
              <dt className="wrap-anywhere text-muted">{label}</dt>
              <dd className="min-w-0 wrap-anywhere whitespace-pre-line">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    ))}
    {details.next.length > 0 && (
      <section aria-label="Go on from here" className="space-y-2">
        <h3 className="text-sm font-medium">Go on from here</h3>
        <ul className="space-y-1 text-sm">
          {details.next.map(({ slug, name, reason }) => (
            <li key={slug} className="flex items-start gap-2">
              <ArrowRight
                className="mt-0.5 size-4 shrink-0 text-muted"
                aria-hidden="true"
              />
              <span>
                <Link
                  href={`/tools/${slug}`}
                  className="font-medium text-accent hover:underline"
                >
                  {name}
                </Link>{" "}
                {reason}.
              </span>
            </li>
          ))}
        </ul>
      </section>
    )}
  </div>
);

/** File Metadata Viewer: shows what photos, videos, music, documents and archives say about themselves. */
const FileMetadataViewer = () => {
  const [files, setFiles] = useState<readonly PlacedFile[]>([]);
  const [chosen, setChosen] = useState(0);
  const file = files[chosen]?.file;
  const input = useMemo(() => (file ? { file } : null), [file]);
  const { busy, output, error, cancel } = useAutoJob("readDetails", input);
  const all = useMemo(
    () => (files.length ? { files: files.map((one) => one.file) } : null),
    [files],
  );
  const table = useJob("listDetails");
  const listing = table.read(all);

  /** Shows other files. */
  const open = (next: readonly PlacedFile[]) => {
    const real = next.filter(({ path }) => !isSystemFile(path));
    table.cancel();
    setFiles(real.length ? real : next);
    setChosen(0);
  };
  /** Reads all files and saves their details as one table. */
  const saveTable = async () => {
    const details = all && (await table.run(all));
    if (!details) return;
    const rows = toTable(
      details.map((one, index) => ({ ...one, name: files[index].path })),
    );
    downloadBlob(
      new Blob([writeCsv(rows, { bom: true, guardFormulas: true })], {
        type: "text/csv",
      }),
      "File details.csv",
    );
  };

  if (!files.length)
    return (
      <FolderDrop
        details
        archives
        onFiles={open}
        title="Drop any files here"
        hint="Photos, videos, music, documents, e-books, archives. They are read on this device, not uploaded."
        className="py-12"
      >
        <SampleButton
          onClick={() =>
            void makeSamples().then((made) =>
              open(made.map((one) => ({ path: one.name, file: one }))),
            )
          }
        />
      </FolderDrop>
    );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-lg border border-border bg-surface-muted/40 px-3 py-2.5">
        {files.length > 1 ? (
          <InlineSelect
            label={`${files.length} files`}
            value={String(chosen)}
            options={files.map(({ path }, index) => ({
              value: String(index),
              label: path,
            }))}
            onChange={(value) => setChosen(Number(value))}
          />
        ) : (
          <p className="min-w-0 text-sm font-medium break-all">
            {files[0].path}
          </p>
        )}
        <div className="flex flex-wrap gap-1">
          <Button
            variant="secondary"
            size="sm"
            disabled={listing.busy}
            onClick={() => void saveTable()}
          >
            <Table2 aria-hidden="true" />
            {files.length > 1 ? "Save all as CSV" : "Save as CSV"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => open([])}>
            <RotateCcw aria-hidden="true" />
            Other files
          </Button>
        </div>
      </div>
      {listing.busy && (
        <Progress
          label="Reading all files"
          progress={listing.progress}
          onCancel={table.cancel}
        />
      )}
      {listing.error && <StatusLine error={listing.error} />}
      {busy && <Progress label="Reading the file" onCancel={cancel} />}
      {error && <StatusLine error={error} />}
      {output && <DetailsView details={output} />}
    </div>
  );
};

export default FileMetadataViewer;
