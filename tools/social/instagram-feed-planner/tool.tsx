"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpToLine,
  Download,
  Eraser,
  FileArchive,
  Plus,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { cn } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { createZip } from "@/tools/data/_table/zip";
import { Slider } from "@/tools/design/_kit/slider";
import { PictureDrop } from "@/tools/image/_kit/picture-drop";
import { runJob } from "@/tools/image/_kit/run-job";
import { savePictures } from "@/tools/image/_kit/save-pictures";
import {
  isOpen,
  titleOf,
  usePictures,
  type OpenPicture,
} from "@/tools/image/_kit/use-pictures";
import { useLeaveWarning } from "@/tools/pdf/_editor/use-leave-warning";
import { makeSamplePictures } from "@/tools/pdf/images-to-pdf/sample";

import { PartCanvas } from "../_kit/part-canvas";
import {
  CELL,
  moveTo,
  planFeed,
  reopenOrder,
  shownPart,
  syncOrder,
  turnName,
} from "./logic";

/** How far the pointer goes before a press becomes a drag, in CSS pixels. */
const SLACK = 6;

type Drag = { key: string; x: number; y: number; isMoving: boolean };
type Outcome = { work: string; done?: string; error?: string };

/** Tells whether the profile page cuts something off a picture. */
const isCut = ({ look }: OpenPicture): boolean =>
  Math.abs(look.width / look.height - CELL.width / CELL.height) > 0.01;

/** Posts as they will lie on a profile page, to be put in order by mouse, touch or keyboard. */
const FeedGrid = ({
  order,
  postOf,
  partOf,
  chosen,
  onChoose,
  onMove,
}: {
  order: readonly string[];
  postOf: (key: string) => OpenPicture | undefined;
  /** Which part of a post shows, from 0 to 1. */
  partOf: (key: string) => number;
  chosen?: string;
  onChoose: (key: string) => void;
  onMove: (key: string, place: number) => void;
}) => {
  const grid = useRef<HTMLUListElement>(null);
  const drag = useRef<Drag | null>(null);
  const [moving, setMoving] = useState<string>();
  /** The post that keeps the focus after it was moved with the keyboard. */
  const refocus = useRef<string | null>(null);

  useEffect(() => {
    if (!refocus.current) return;
    grid.current
      ?.querySelector<HTMLButtonElement>(`[data-post="${refocus.current}"]`)
      ?.focus();
    refocus.current = null;
  }, [order]);

  /** Finds the place under the pointer. */
  const placeAt = (event: PointerEvent): number => {
    const box = grid.current!.getBoundingClientRect();
    const rows = Math.ceil(order.length / 3);
    /** Finds the part of a side that a point lies in. */
    const along = (at: number, length: number, parts: number) =>
      Math.min(parts - 1, Math.max(0, Math.floor((at / length) * parts)));
    return Math.min(
      order.length - 1,
      along(event.clientY - box.top, box.height, rows) * 3 +
        along(event.clientX - box.left, box.width, 3),
    );
  };

  /** Remembers what was pressed. With a finger only the chosen post can be dragged, so that the page still scrolls. */
  const press = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return;
    const key = (event.target as Element).closest<HTMLElement>("[data-post]")
      ?.dataset.post;
    if (!key || (event.pointerType === "touch" && key !== chosen)) return;
    drag.current = {
      key,
      x: event.clientX,
      y: event.clientY,
      isMoving: false,
    };
  };

  /** Moves the pressed post to wherever the pointer is. */
  const follow = (event: PointerEvent) => {
    const now = drag.current;
    if (!now) return;
    if (!now.isMoving) {
      if (Math.hypot(event.clientX - now.x, event.clientY - now.y) < SLACK)
        return;
      now.isMoving = true;
      grid.current?.setPointerCapture(event.pointerId);
      setMoving(now.key);
      onChoose(now.key);
    }
    const place = placeAt(event);
    if (order[place] !== now.key) onMove(now.key, place);
  };

  /** Lets go of the post. */
  const release = () => {
    drag.current = null;
    setMoving(undefined);
  };

  /** Arrow keys walk through the posts; with Alt they move the post itself. */
  const type = (event: KeyboardEvent, index: number) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    const place = index + step;
    if (place < 0 || place >= order.length) return;
    if (event.altKey) {
      refocus.current = order[index];
      onMove(order[index], place);
    } else
      grid.current
        ?.querySelector<HTMLButtonElement>(`[data-post="${order[place]}"]`)
        ?.focus();
  };

  return (
    <ul
      ref={grid}
      aria-label="Your feed, newest post first. Arrow keys go through the posts, with Alt they move a post."
      onPointerDown={press}
      onPointerMove={follow}
      onPointerUp={release}
      onPointerCancel={release}
      className="grid grid-cols-3 gap-0.5 select-none"
    >
      {order.map((key, index) => {
        const post = postOf(key);
        return (
          <li key={key}>
            <button
              type="button"
              data-post={key}
              aria-pressed={key === chosen}
              aria-label={`Place ${index + 1}: ${post ? titleOf(post) : "empty place"}`}
              onClick={() => onChoose(key)}
              onKeyDown={(event) => type(event, index)}
              className={cn(
                "relative block aspect-[3/4] w-full cursor-grab overflow-hidden bg-surface-muted focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-ring",
                key === chosen && "z-10 touch-none ring-3 ring-accent",
                key === moving && "cursor-grabbing opacity-70",
              )}
            >
              {post ? (
                <PartCanvas
                  picture={post}
                  from={shownPart(post.look, partOf(key))}
                  size={{ width: 300, height: 400 }}
                  label=""
                  className="pointer-events-none block size-full"
                />
              ) : (
                <span className="text-xs text-muted">Empty</span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
};

/** Instagram Feed Planner: arranges coming posts the way a profile page will show them. */
const InstagramFeedPlanner = () => {
  const list = usePictures({ preview: 640 });
  const pictures = {
    ...list,
    /** Adds files; those of an earlier plan come back in its order. */
    add: (files: readonly File[]) => list.add(reopenOrder(files)),
  };
  const [empties, setEmpties] = useState<readonly string[]>([]);
  const [wanted, setWanted] = useState<readonly string[]>([]);
  const [parts, setParts] = useState<Readonly<Record<string, number>>>({});
  const [chosen, setChosen] = useState<string>();
  const [saved, setSaved] = useState("");
  const [outcome, setOutcome] = useState<Outcome>();

  const open = pictures.entries.filter(isOpen);
  const failed = pictures.entries.filter(({ error }) => error);
  const waiting = pictures.entries.length - open.length - failed.length;
  const order = syncOrder(wanted, [
    ...empties,
    ...open.map(({ id }) => String(id)),
  ]);
  const work = JSON.stringify([order, parts]);
  const current = outcome?.work === work ? outcome : undefined;
  const isBusy = current && !current.done && !current.error;
  useLeaveWarning(open.length > 0 && saved !== work);

  /** Finds the picture of a place. */
  const postOf = (key: string) => open.find(({ id }) => String(id) === key);
  /** Gives which part of a post shows; the middle at first. */
  const partOf = (key: string) => parts[key] ?? 0.5;
  /** Moves a post to a place. */
  const move = (key: string, place: number) =>
    setWanted(moveTo(order, key, place));

  const place = chosen === undefined ? -1 : order.indexOf(chosen);
  const post = chosen === undefined ? undefined : postOf(chosen);

  /** Takes the chosen post or empty place out. */
  const remove = () => {
    if (post) pictures.remove(post.id);
    else setEmpties(empties.filter((key) => key !== chosen));
    setChosen(undefined);
  };
  /** Starts over. */
  const clear = () => {
    pictures.clear();
    setEmpties([]);
    setWanted([]);
    setParts({});
    setChosen(undefined);
  };

  /** Runs one way of saving and says how it went. */
  const save = async (how: () => Promise<string>) => {
    setOutcome({ work });
    try {
      const done = await how();
      setOutcome({ work, done });
      setSaved(work);
    } catch (problem) {
      setOutcome({ work, error: (problem as Error).message });
    }
  };
  /** Saves the feed as one picture. */
  const savePicture = async () => {
    const made = await runJob("compose", {
      sources: open.map(({ file, page }) => ({ file, page })),
      layout: planFeed(
        order.map((key) => {
          const own = postOf(key);
          return own
            ? {
                source: open.indexOf(own),
                from: shownPart(own.look, partOf(key)),
              }
            : {};
        }),
      ),
      recipe: { format: "jpg", quality: 90 },
    });
    savePictures([{ ...made, name: "feed-plan.jpg" }], "");
    return "Saved the plan as a picture.";
  };
  /** Saves the unchanged files, numbered in the order of posting. */
  const saveFiles = async () => {
    const files = [];
    for (const [index, key] of order.entries()) {
      const own = postOf(key);
      // A file with several pages goes in once.
      if (own && own.page === 0)
        files.push({
          name: turnName(own.file.name, index, order.length),
          data: new Uint8Array(await own.file.arrayBuffer()),
        });
    }
    downloadBlob(
      new Blob([new Uint8Array(createZip(files.reverse()))], {
        type: "application/zip",
      }),
      "feed-posts.zip",
    );
    return "Saved your files, numbered in the order of posting.";
  };

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop the pictures of your next posts"
        hint="Add what is already on your profile too, to see how it all fits. Everything stays on your device."
        makeSample={makeSamplePictures}
      />
    );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-sm min-w-0 overflow-hidden rounded-xl border border-border bg-surface p-2">
          <p className="flex justify-between px-1 pb-2 text-sm">
            <span className="font-medium">Your profile</span>
            <span className="text-muted">Newest first</span>
          </p>
          <FeedGrid
            order={order}
            postOf={postOf}
            partOf={partOf}
            chosen={chosen}
            onChoose={setChosen}
            onMove={move}
          />
        </div>
        <div className="min-w-0 space-y-4">
          {place >= 0 && chosen !== undefined ? (
            <section
              aria-label="The chosen post"
              className="space-y-3 rounded-lg border border-border p-3"
            >
              <p className="text-sm font-medium wrap-anywhere">
                {post ? titleOf(post) : "Empty place"}
              </p>
              <p className="text-sm text-muted tabular-nums">
                {place === order.length - 1
                  ? "Goes online first."
                  : `Goes online as number ${order.length - place} of ${order.length}.`}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={place === 0}
                  onClick={() => move(chosen, 0)}
                >
                  <ArrowUpToLine aria-hidden="true" />
                  To the top
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={place === 0}
                  onClick={() => move(chosen, place - 1)}
                >
                  <ArrowLeft aria-hidden="true" />
                  Back
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={place === order.length - 1}
                  onClick={() => move(chosen, place + 1)}
                >
                  <ArrowRight aria-hidden="true" />
                  Forward
                </Button>
                <Button variant="ghost" size="sm" onClick={remove}>
                  <Trash2 aria-hidden="true" />
                  Remove
                </Button>
              </div>
              {post && isCut(post) && (
                <Slider
                  label={
                    post.look.width / post.look.height >
                    CELL.width / CELL.height
                      ? "Part shown, left to right"
                      : "Part shown, top to bottom"
                  }
                  unit="%"
                  min={0}
                  max={100}
                  value={Math.round(partOf(chosen) * 100)}
                  onChange={(value) =>
                    setParts({ ...parts, [chosen]: value / 100 })
                  }
                />
              )}
            </section>
          ) : (
            <p className="rounded-lg border border-border p-3 text-sm text-muted">
              Drag posts to where you want them. On a phone, tap a post first,
              then drag it.
            </p>
          )}
          <PictureDrop pictures={pictures} title="Add more posts" compact />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const key = `empty-${Date.now()}`;
              setEmpties([...empties, key]);
              setChosen(key);
            }}
          >
            <Plus aria-hidden="true" />
            Add an empty place
          </Button>
          {waiting > 0 && (
            <p role="status" className="text-sm text-muted">
              Opening {waiting} {waiting === 1 ? "picture" : "pictures"}…
            </p>
          )}
          {failed.map(({ id, file, error }) => (
            <div key={id} className="flex items-start justify-between gap-2">
              <StatusLine error={`${file.name}: ${error}`} />
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Dismiss ${file.name}`}
                onClick={() => pictures.remove(id)}
              >
                Dismiss
              </Button>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            size="lg"
            disabled={!open.length || isBusy}
            onClick={() => void save(savePicture)}
          >
            <Download aria-hidden="true" />
            Save the plan
          </Button>
          <Button
            variant="secondary"
            size="lg"
            disabled={!open.length || isBusy}
            onClick={() => void save(saveFiles)}
          >
            <FileArchive aria-hidden="true" />
            Save numbered files
          </Button>
          <Button variant="ghost" className="ml-auto" onClick={clear}>
            <Eraser aria-hidden="true" />
            Start over
          </Button>
        </div>
        <StatusLine error={current?.error} success={current?.done} />
        <p className="text-sm text-muted">
          The plan isn&apos;t kept when you close this page. Save it first.
        </p>
      </div>
    </div>
  );
};

export default InstagramFeedPlanner;
