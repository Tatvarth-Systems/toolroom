"use client";

import { useMemo, type ReactNode } from "react";
import {
  ArrowRightLeft,
  Download,
  LoaderCircle,
  X,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { formatBytes } from "@/tools/data/_table/format";
import { SaveCopy } from "@/tools/files/_kit/save-copy";

import { describeMedia } from "./describe";
import { MadeMediaPanel } from "./made-media";
import { MediaDrop } from "./media-drop";
import { separateNames } from "./save-target";
import { VideoSupport } from "./support";
import type { MadeMedia, Report } from "./types";
import { useBatch, type BatchState } from "./use-batch";
import {
  isOpen,
  useMedia,
  type MediaEntry,
  type Need,
  type OpenMedia,
} from "./use-media";

/** One file in the list, with what is known about it and how far it is. */
const Row = ({
  entry,
  state,
  note,
  onRemove,
}: {
  entry: MediaEntry;
  state?: BatchState;
  /** What will happen to this file. */
  note?: string;
  onRemove?: () => void;
}) => {
  const { file, info } = entry;
  const error = entry.error ?? state?.error;
  const made = state?.made;
  return (
    <li className="space-y-2 px-3 py-2.5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="text-sm font-medium break-all">{file.name}</p>
          <p className="text-xs text-muted tabular-nums">
            {info ? describeMedia(info, file.size) : !error && "Opening…"}
          </p>
          {note && !error && !made && (
            <p className="text-xs text-muted">{note}</p>
          )}
          {error && <p className="text-xs text-danger">{error}</p>}
          {made && (
            <p className="text-xs text-success tabular-nums">
              {made.name} · {formatBytes(made.size)}
            </p>
          )}
          {made?.notes.map((text) => (
            <p key={text} className="text-xs text-warning">
              {text}
            </p>
          ))}
        </div>
        {made?.data && (
          <Button
            variant="secondary"
            size="sm"
            aria-label={`Download ${made.name}`}
            onClick={() => downloadBlob(made.data!, made.name)}
          >
            <Download aria-hidden="true" />
            Download
          </Button>
        )}
        {onRemove && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove ${file.name}`}
            onClick={onRemove}
          >
            <X aria-hidden="true" />
          </Button>
        )}
      </div>
      {state?.share !== undefined && (
        <div
          role="progressbar"
          aria-label={`Working on ${file.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.floor(state.share * 100)}
          className="h-1.5 overflow-hidden rounded-full bg-border-strong"
        >
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${Math.min(100, state.share * 100)}%` }}
          />
        </div>
      )}
    </li>
  );
};

/** The whole page of a tool that turns each of several files into a new one. */
export const MediaConverter = ({
  need,
  children,
  settings,
  describe,
  work,
  zipName,
  action = "Convert",
  actionLink = "",
  icon: Icon = ArrowRightLeft,
}: {
  need: Need;
  /** The options; gets the files that are ready. */
  children: (entries: readonly OpenMedia[]) => ReactNode;
  /** All settings as plain data. A change makes earlier results invalid. */
  settings: unknown;
  /** Says what will happen to a file. */
  describe?: (entry: OpenMedia) => string | undefined;
  work: (
    entry: OpenMedia,
    options: { report: Report; signal: AbortSignal; isSingle: boolean },
  ) => Promise<MadeMedia>;
  zipName: string;
  /** Text and picture of the button. */
  action?: string;
  /** Goes between the text of the button and the number of files, such as " of". */
  actionLink?: string;
  icon?: LucideIcon;
}) => {
  const media = useMedia(need);
  const ready = media.entries.filter(isOpen);
  const isOpening = media.entries.some(({ info, error }) => !info && !error);
  const isSingle = media.entries.length === 1;
  const batch = useBatch(
    (entry, options) => work(entry, { ...options, isSingle }),
    JSON.stringify(settings),
  );
  const isEmpty = !media.entries.length;
  const finished = ready.flatMap(({ id }) => batch.stateOf(id)?.made ?? []);
  const saved = finished.filter(({ data }) => data);
  // The ZIP is made from this exact list, so it changes only with the results.
  const names = saved.map(({ name, size }) => `${name}/${size}`).join();
  const packed = useMemo(() => {
    const paths = separateNames(saved);
    return saved.map(({ data, name }, index) => ({
      path: paths[index],
      file: new File([data!], name),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `names` stands for the results
  }, [names]);

  return (
    <div className="space-y-5">
      {need === "picture" && <VideoSupport />}
      <MediaDrop need={need} multiple isEmpty={isEmpty} onFiles={media.add} />
      {!isEmpty && (
        <>
          <ul className="max-h-112 divide-y divide-border overflow-y-auto rounded-lg border border-border">
            {media.entries.map((entry) => (
              <Row
                key={entry.id}
                entry={entry}
                state={batch.stateOf(entry.id)}
                note={isOpen(entry) ? describe?.(entry) : undefined}
                onRemove={
                  batch.isBusy ? undefined : () => media.remove(entry.id)
                }
              />
            ))}
          </ul>
          {children(ready)}
          {batch.isBusy ? (
            <div className="flex flex-wrap items-center gap-3">
              <p role="status" className="flex items-center gap-2 text-sm">
                <LoaderCircle
                  className="size-4 animate-spin text-accent"
                  aria-hidden="true"
                />
                Working. Keep this tab open.
              </p>
              <Button variant="ghost" size="sm" onClick={batch.cancel}>
                <X aria-hidden="true" />
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              size="lg"
              disabled={!ready.length || isOpening}
              onClick={() => void batch.start(ready)}
            >
              <Icon aria-hidden="true" />
              {action}
              {ready.length > 1 && `${actionLink} ${ready.length} files`}
            </Button>
          )}
          {!batch.isBusy && isSingle && finished.length === 1 && (
            <MadeMediaPanel made={finished[0]} before={ready[0].file.size} />
          )}
          {!batch.isBusy && packed.length > 1 && (
            <SaveCopy files={packed} name={zipName} />
          )}
        </>
      )}
    </div>
  );
};
