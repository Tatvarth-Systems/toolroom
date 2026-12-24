"use client";

import { useState } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { reshapeRect, snapRect } from "@/tools/image/_kit/crop-rect";
import { stemOf } from "@/tools/image/_kit/formats";
import { PictureCropper } from "@/tools/image/_kit/picture-cropper";
import { PieceLines } from "@/tools/image/_kit/piece-lines";
import { runJob } from "@/tools/image/_kit/run-job";
import { SaveWork } from "@/tools/image/_kit/save-work";
import { SinglePicture } from "@/tools/image/_kit/single-picture";
import { wholeOf, type Rect } from "@/tools/image/_kit/size-plan";
import type { OpenPicture } from "@/tools/image/_kit/use-pictures";

import { PartCanvas } from "../_kit/part-canvas";
import { ACROSS, areaRatio, planPosts, POSTS, type PostShape } from "./logic";

const ROWS = ["1", "2", "3", "4", "5"].map((value) => ({
  value,
  label: value,
}));

const LATER = [
  { value: "0", label: "No later posts" },
  { value: "1", label: "1 later post" },
  { value: "2", label: "2 later posts" },
  { value: "3", label: "3 later posts" },
] as const;

const FORMATS = [
  { value: "jpg", label: "JPG" },
  { value: "png", label: "PNG" },
] as const;

/** Cuts one opened picture into the posts of a profile grid. */
const GridMaker = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const { look, file, page } = picture;
  const size = { width: look.width, height: look.height };
  const [rows, setRows] = useState("3");
  const [shape, setShape] = useState<PostShape>("3:4");
  const [format, setFormat] = useState<"jpg" | "png">("jpg");
  const [later, setLater] = useState<(typeof LATER)[number]["value"]>("0");
  const post = POSTS.find(({ value }) => value === shape)!;
  const ratio = areaRatio(Number(rows), post);
  const [rect, setRect] = useState<Rect>(() =>
    reshapeRect(wholeOf(size), ratio, size),
  );

  /** Marks the largest area for new settings. */
  const fit = (nextRows: string, nextShape: PostShape) => {
    setRows(nextRows);
    setShape(nextShape);
    const next = POSTS.find(({ value }) => value === nextShape)!;
    setRect(
      reshapeRect(wholeOf(size), areaRatio(Number(nextRows), next), size),
    );
  };

  const area = snapRect(rect, size);
  const pieces = planPosts(area, Number(rows), post);
  const scale = post.height / pieces[0].post.height;
  const order = pieces.toSorted((a, b) => a.turn - b.turn);

  /** Cuts the posts and names them in the order in which they are posted. */
  const run = async () => {
    const made = await runJob("split", {
      source: { file, page },
      pieces: order.map((piece) => piece.post),
      recipe: {
        format,
        quality: format === "png" ? 100 : 92,
        resize: {
          by: "box",
          width: post.width,
          height: post.height,
          fit: "stretch",
          enlarge: true,
        },
      },
    });
    return made.map((piece, index) => ({
      ...piece,
      name: `${String(order[index].turn).padStart(2, "0")}-${stemOf(file.name)}.${piece.format}`,
    }));
  };

  if (!look.preview) return null;
  return (
    <div className="space-y-5">
      <OptionBar>
        <span className="flex items-center gap-2 text-sm">
          <span className="text-muted">Rows</span>
          <SegmentedControl
            label="Rows of posts"
            value={rows}
            options={ROWS}
            onChange={(next) => fit(next, shape)}
          />
        </span>
        <InlineSelect
          label="Shape of each post"
          value={shape}
          options={POSTS}
          onChange={(next) => fit(rows, next)}
        />
      </OptionBar>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0 space-y-3">
          <PictureCropper
            picture={look.preview}
            size={size}
            rect={rect}
            ratio={ratio}
            onChange={setRect}
          >
            <PieceLines
              area={area}
              pieces={pieces.map(({ shown }) => shown)}
              isReversed
            />
          </PictureCropper>
          <p className="text-sm text-muted">
            The numbers show the order to post in: 1 goes first.
            {shape !== "3:4" &&
              " The edges outside the lines are only seen when a post is opened."}
          </p>
          {scale > 1.05 && (
            <p className="text-sm text-warning">
              The posts are enlarged {scale.toFixed(1)} times, so they get
              softer. Use a larger picture or fewer rows.
            </p>
          )}
        </div>
        <div className="mx-auto w-full max-w-68 space-y-3">
          <div className="overflow-hidden rounded-xl border border-border bg-surface p-2">
            <p className="px-1 pb-2 text-sm font-medium">Your profile</p>
            <div className="grid grid-cols-3 gap-0.5">
              {Array.from({ length: Number(later) }, (_, index) => (
                <span
                  key={`later ${index}`}
                  className="flex aspect-[3/4] items-center justify-center bg-surface-muted text-xs text-muted"
                >
                  New
                </span>
              ))}
              {pieces.map(({ shown, turn }) => (
                <PartCanvas
                  key={turn}
                  picture={picture}
                  from={shown}
                  size={{ width: 180, height: 240 }}
                  label={`Post ${turn}`}
                  className="block aspect-[3/4] w-full"
                />
              ))}
            </div>
          </div>
          <InlineSelect
            label="Show with"
            value={later}
            options={LATER}
            onChange={setLater}
          />
          {Number(later) % ACROSS > 0 && (
            <p className="text-sm text-muted">
              Later posts push the picture apart. It lines up again after every
              third one.
            </p>
          )}
        </div>
      </div>
      <SaveWork
        work={JSON.stringify([pieces, shape, format])}
        run={run}
        zipName={`${stemOf(file.name)}-grid.zip`}
        onClear={clear}
      >
        <InlineSelect
          label="Save as"
          value={format}
          options={FORMATS}
          onChange={setFormat}
        />
        <span className="text-sm text-muted tabular-nums">
          {pieces.length} posts of {post.width} × {post.height} pixels
        </span>
      </SaveWork>
    </div>
  );
};

/** Instagram Grid Maker: spreads one picture over several posts of a profile. */
const InstagramGridMaker = () => (
  <SinglePicture title="Drop the picture to spread over your profile">
    {(picture, clear) => (
      <GridMaker key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default InstagramGridMaker;
