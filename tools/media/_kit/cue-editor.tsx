"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Combine,
  Play,
  Plus,
  Redo2,
  SplitSquareVertical,
  Trash2,
  TriangleAlert,
  Undo2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { useHistory } from "@/lib/use-history";
import { cn, pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { useLeaveWarning } from "@/tools/pdf/_editor/use-leave-warning";

import { writeTime } from "./clock";
import {
  addEntry,
  checkEntry,
  mergeEntry,
  sortEntries,
  splitEntry,
  type Entry,
} from "./cue-list";
import { cuesAt, plainText, type Cue, type CueFormat } from "./cues";
import { MediaDrop } from "./media-drop";
import { PlayBar } from "./play-bar";
import { SaveCues } from "./save-cues";
import { TimeField } from "./time-field";
import { useAutoJob } from "./use-auto-job";
import { useFileUrl } from "./use-file-url";
import { usePlayer } from "./use-player";

/** One line of the list. */
const PlainRow = ({
  entry,
  number,
  isChosen,
  isNow,
  hasHints,
  onChoose,
}: {
  entry: Entry;
  number: number;
  isChosen: boolean;
  isNow: boolean;
  hasHints: boolean;
  onChoose: (entry: Entry) => void;
}) => (
  <li style={{ contentVisibility: "auto", containIntrinsicSize: "auto 44px" }}>
    <button
      type="button"
      data-entry={entry.id}
      aria-current={isChosen}
      onClick={() => onChoose(entry)}
      className={cn(
        "flex w-full cursor-pointer items-start gap-3 border-l-4 border-transparent px-3 py-2 text-left text-sm hover:bg-surface-muted",
        isNow && "border-accent",
        isChosen && "bg-accent-soft hover:bg-accent-soft",
      )}
    >
      <span className="w-20 shrink-0 text-xs leading-5 text-muted tabular-nums">
        {number}
        <br />
        {writeTime(entry.start, 2)}
      </span>
      <span className="min-w-0 flex-1 break-words whitespace-pre-line">
        {plainText(entry.text) || <i className="text-muted">Empty</i>}
      </span>
      {hasHints && (
        <TriangleAlert
          aria-label="Has a hint"
          className="mt-0.5 size-4 shrink-0 text-warning"
        />
      )}
    </button>
  </li>
);

/** The same, but drawn again only if it changes, since films have a thousand of them. */
const Row = memo(PlainRow);

/** Edits the words and times of subtitles, beside the video or recording they belong to. */
export const CueEditor = ({
  cues,
  name,
  format = "srt",
  media,
  isNew,
}: {
  /** Subtitles to begin with. Later changes of this are ignored. */
  cues: readonly Cue[];
  /** Name for the saved file, without an ending. */
  name: string;
  format?: CueFormat;
  /** Video or recording to begin with. */
  media?: File;
  /** Set when the subtitles exist nowhere else yet, so that leaving asks first. */
  isNew?: boolean;
}) => {
  const { value, change, undo, redo, canUndo, canRedo } = useHistory<
    readonly Entry[]
  >(cues.map((cue, index) => ({ ...cue, id: index + 1 })));
  const [chosenId, setChosenId] = useState<number | undefined>(
    cues.length ? 1 : undefined,
  );
  const [file, setFile] = useState(media);
  const [saved, setSaved] = useState<readonly Entry[] | undefined>(
    isNew ? undefined : value,
  );
  const [failedFile, setFailedFile] = useState<File>();
  const list = useRef<HTMLUListElement>(null);
  const textBox = useRef<HTMLDivElement>(null);
  const url = useFileUrl(file);
  const { props, now, isPlaying, seek, play, pause } = usePlayer();
  const looked = useAutoJob(
    "inspect",
    useMemo(() => (file ? { file } : null), [file]),
  );
  const info = looked.output;
  const canPlay = Boolean(file) && failedFile !== file;
  const hasPicture = !info || Boolean(info.video);
  const duration =
    info?.duration ?? value.reduce((most, { end }) => Math.max(most, end), 1);
  useLeaveWarning(value !== saved);

  const place = value.findIndex(({ id }) => id === chosenId);
  const chosen = value[place] as Entry | undefined;
  const hints = useMemo(
    () => value.map((entry, index) => checkEntry(entry, value[index + 1])),
    [value],
  );
  const flagged = hints.filter(({ length }) => length).length;
  const shown = cuesAt(value, now) as Entry[];
  const shownId = shown[0]?.id;

  // The list follows the player, and whatever was chosen elsewhere.
  const followed = isPlaying ? shownId : chosenId;
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>(`[data-entry="${followed}"]`);
    if (!box || !row) return;
    const [outer, inner] = [
      box.getBoundingClientRect(),
      row.getBoundingClientRect(),
    ];
    // Only the list moves, never the page.
    if (inner.top < outer.top || inner.bottom > outer.bottom)
      box.scrollTop += inner.top - outer.top - outer.height / 3;
  }, [followed]);

  /** Chooses a subtitle and shows its moment. */
  const choose = useMemo(
    () => (entry: Entry) => {
      setChosenId(entry.id);
      seek(entry.start + 0.01);
    },
    [seek],
  );

  /** Changes the chosen subtitle. Typing in one go is undone in one go. */
  const edit = (next: Partial<Cue>, group?: string) =>
    change(
      (entries) =>
        sortEntries(
          entries.map((entry) =>
            entry.id === chosenId ? { ...entry, ...next } : entry,
          ),
        ),
      group,
    );

  /** Adds an empty subtitle, at the player or after all others. */
  const add = () => {
    const time = canPlay
      ? now
      : value.reduce((most, { end }) => Math.max(most, end), 0);
    const { entries, id } = addEntry(value, time);
    change(() => entries);
    setChosenId(id);
    requestAnimationFrame(() =>
      textBox.current?.querySelector("textarea")?.focus(),
    );
  };

  /** Takes the chosen subtitle out and goes on to its neighbor. */
  const remove = () => {
    change((entries) => entries.filter(({ id }) => id !== chosenId));
    setChosenId((value[place + 1] ?? value[place - 1])?.id);
  };

  return (
    <div className="space-y-5">
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          {canPlay && (
            <div className="space-y-3">
              <div
                className={cn(
                  "relative overflow-hidden rounded-lg bg-black",
                  !hasPicture && "h-28",
                )}
              >
                <video
                  {...props}
                  src={url}
                  playsInline
                  preload="auto"
                  onError={() => setFailedFile(file)}
                  className={cn(
                    "mx-auto block max-h-80 max-w-full",
                    !hasPicture && "hidden",
                  )}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 bottom-2 text-center text-base font-medium text-white"
                >
                  {shown.map(({ id, text }) => (
                    <p key={id} className="whitespace-pre-line">
                      <span className="bg-black/75 box-decoration-clone px-1.5">
                        {plainText(text)}
                      </span>
                    </p>
                  ))}
                </div>
              </div>
              <PlayBar
                player={{ now, isPlaying, seek, play, pause }}
                duration={duration}
              />
            </div>
          )}
          {file && !canPlay && (
            <StatusLine error="This browser can't play that file. MP4 works nearly everywhere; the Video Converter makes one." />
          )}
          {!canPlay && (
            <MediaDrop
              need="sound"
              isEmpty={!file}
              title="Add the video or recording to hear and see it"
              onFiles={([next]) => setFile(next)}
            />
          )}
          {chosen ? (
            <div className="space-y-3 rounded-lg border border-border p-3">
              <div className="flex flex-wrap items-end gap-3">
                <TimeField
                  key={`start-${chosen.id}`}
                  label="Start"
                  value={chosen.start}
                  onChange={(start) => edit({ start })}
                />
                <TimeField
                  key={`end-${chosen.id}`}
                  label="End"
                  value={chosen.end}
                  onChange={(end) => edit({ end })}
                />
                {canPlay && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      // From its start, even if the player is in the middle of it.
                      seek(chosen.start);
                      play([{ start: chosen.start, end: chosen.end }]);
                    }}
                  >
                    <Play aria-hidden="true" />
                    Play it
                  </Button>
                )}
              </div>
              {canPlay && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => edit({ start: now })}
                  >
                    <ArrowUpToLine aria-hidden="true" />
                    Start at {writeTime(now, 2)}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => edit({ end: now })}
                  >
                    <ArrowDownToLine aria-hidden="true" />
                    End at {writeTime(now, 2)}
                  </Button>
                </div>
              )}
              <div
                ref={textBox}
                onKeyDown={(event) => {
                  const next = value[place + 1];
                  if (
                    event.key === "Enter" &&
                    (event.ctrlKey || event.metaKey) &&
                    next
                  ) {
                    event.preventDefault();
                    choose(next);
                  }
                }}
              >
                <TextField
                  label={`Text of subtitle ${place + 1}`}
                  value={chosen.text}
                  rows={3}
                  onChange={(text) => edit({ text }, `text-${chosen.id}`)}
                  hint="Ctrl or ⌘ and Enter goes to the next one."
                />
              </div>
              {hints[place].length > 0 && (
                <ul className="space-y-1 text-sm text-warning">
                  {hints[place].map((hint) => (
                    <li key={hint}>{hint}</li>
                  ))}
                </ul>
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    change((entries) =>
                      splitEntry(entries, chosen.id, canPlay ? now : -1),
                    )
                  }
                >
                  <SplitSquareVertical aria-hidden="true" />
                  Split
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={place === value.length - 1}
                  onClick={() =>
                    change((entries) => mergeEntry(entries, chosen.id))
                  }
                >
                  <Combine aria-hidden="true" />
                  Join with next
                </Button>
                <Button variant="ghost" size="sm" onClick={remove}>
                  <Trash2 aria-hidden="true" />
                  Delete
                </Button>
              </div>
            </div>
          ) : (
            <p className="rounded-lg border border-border bg-surface-muted px-4 py-3 text-sm text-muted">
              {value.length
                ? "Choose a subtitle from the list to change it."
                : "Add the first subtitle. With a video, play it to the first words and press Add there."}
            </p>
          )}
        </div>
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={add}>
              <Plus aria-hidden="true" />
              {canPlay ? `Add at ${writeTime(now, 1)}` : "Add subtitle"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Undo"
              disabled={!canUndo}
              onClick={undo}
            >
              <Undo2 aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Redo"
              disabled={!canRedo}
              onClick={redo}
            >
              <Redo2 aria-hidden="true" />
            </Button>
            <p className="ml-auto text-xs text-muted tabular-nums">
              {pluralize(value.length, "subtitle")}
              {flagged > 0 && ` · ${flagged} with hints`}
            </p>
          </div>
          {value.length > 0 && (
            <ul
              ref={list}
              aria-label="Subtitles"
              className="max-h-[34rem] divide-y divide-border overflow-y-auto rounded-lg border border-border"
            >
              {value.map((entry, index) => (
                <Row
                  key={entry.id}
                  entry={entry}
                  number={index + 1}
                  isChosen={entry.id === chosenId}
                  isNow={canPlay && entry.id === shownId}
                  hasHints={hints[index].length > 0}
                  onChoose={choose}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
      <SaveCues
        cues={value}
        name={name}
        start={format}
        onSaved={() => setSaved(value)}
      />
      {canPlay && (
        <MediaDrop
          need="sound"
          isEmpty={false}
          title="Drop another video or recording to use that one"
          onFiles={([next]) => setFile(next)}
        />
      )}
    </div>
  );
};
