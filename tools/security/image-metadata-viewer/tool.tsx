"use client";

import { useRef, useState } from "react";
import {
  Camera,
  CircleCheck,
  Clock,
  Download,
  FileBadge,
  Film,
  Image as ImageIcon,
  MapPin,
  MessageSquareText,
  Sparkles,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ExternalLink } from "@/components/ui/external-link";
import { downloadBlob } from "@/lib/download";
import { cn } from "@/lib/utils";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { toBase64 } from "@/tools/developer/_kit/bytes";
import { ValueList } from "@/tools/developer/_kit/value-list";

import {
  readReport,
  type FindingKind,
  type ImageReport,
} from "../_kit/image-report";
import { usePastedImage } from "../_kit/use-pasted-image";
import { cleanName, removeMetadata } from "../image-metadata-remover/logic";
import { groupFields, isPrivate, mapLink } from "./logic";

const ICONS: Record<FindingKind, LucideIcon> = {
  location: MapPin,
  time: Clock,
  device: Camera,
  people: UserRound,
  text: MessageSquareText,
  ai: Sparkles,
  software: Wrench,
  preview: ImageIcon,
  extra: Film,
  credentials: FileBadge,
};

type Opened = { file: File; bytes: Uint8Array; report: ImageReport };

/** What the photo gives away, the details, and a button for a clean copy. */
const ReportView = ({ file, bytes, report }: Opened) => {
  const { findings, fields, location, preview } = report;
  const personal = findings.filter(({ kind }) => isPrivate(kind)).length;
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div>
          <h2 className="font-sans text-lg font-semibold tracking-normal">
            {personal
              ? "What this photo gives away"
              : findings.length
                ? "Nothing personal found, but there is more to know"
                : "Nothing hidden was found"}
          </h2>
          <p className="text-sm break-all text-muted">
            {file.name} · {report.format}
          </p>
        </div>
        {findings.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {findings.map(({ kind, title, detail }) => {
              const Icon = ICONS[kind];
              return (
                <li
                  key={kind}
                  className={cn(
                    "flex gap-3 rounded-lg border p-4",
                    isPrivate(kind)
                      ? "border-warning/40 bg-warning-soft"
                      : "border-border",
                  )}
                >
                  <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 space-y-1 text-sm">
                    <p className="font-semibold">{title}</p>
                    <p className="break-words">{detail}</p>
                    {kind === "location" && location && (
                      <p>
                        <ExternalLink
                          href={mapLink(location)}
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
                    {kind === "preview" && preview && (
                      // eslint-disable-next-line @next/next/no-img-element -- a few kilobytes from the visitor's own file.
                      <img
                        src={`data:image/jpeg;base64,${toBase64(preview)}`}
                        alt="Preview stored in the file"
                        className="mt-2 max-h-32 rounded border border-border"
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="flex items-start gap-2 text-sm">
            <CircleCheck
              className="mt-0.5 size-4 shrink-0 text-success"
              aria-hidden="true"
            />
            The file holds only the picture. It may have been cleaned already,
            for example by the app it was sent with.
          </p>
        )}
        {findings.length > 0 && (
          <Button
            onClick={() =>
              downloadBlob(
                new Blob([removeMetadata(bytes).data], { type: file.type }),
                cleanName(file.name, false, 1),
              )
            }
          >
            <Download aria-hidden="true" />
            Save a clean copy
          </Button>
        )}
      </section>
      {groupFields(fields).map(({ name, items }) => (
        <section key={name} className="space-y-2">
          <h2 className="font-sans text-sm font-medium tracking-normal">
            {name}
          </h2>
          <ValueList items={items} />
        </section>
      ))}
    </div>
  );
};

/** Image metadata viewer that starts with what a photo gives away. */
const ImageMetadataViewer = () => {
  const [opened, setOpened] = useState<Opened>();
  const [error, setError] = useState("");
  /** Counts files, so a slow one can't replace a newer one. */
  const turn = useRef(0);

  /** Reads a file and shows what it holds. */
  const open = async (file: File) => {
    const mine = ++turn.current;
    setError("");
    setOpened(undefined);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const report = await readReport(bytes);
      if (mine === turn.current) setOpened({ file, bytes, report });
    } catch (problem) {
      if (mine === turn.current)
        setError(problem instanceof Error ? problem.message : String(problem));
    }
  };
  usePastedImage((file) => void open(file));

  return (
    <div className="space-y-6">
      <FileDrop
        accept="image/jpeg,image/png,image/webp,image/avif,.heic,.heif"
        onFiles={([file]) => void open(file)}
        title={opened ? "Drop another photo here" : "Drop a photo here"}
        hint="JPG, PNG, WebP, HEIC and AVIF. It is read on this device, not uploaded."
        className={opened ? "py-5" : "py-12"}
      />
      <div aria-live="polite">
        {error && <p className="text-sm text-danger">{error}</p>}
        {opened && <ReportView {...opened} />}
      </div>
    </div>
  );
};

export default ImageMetadataViewer;
