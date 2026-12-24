"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Crop } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { InlineSelect } from "@/tools/data/_table/controls";
import { DressedCanvas } from "@/tools/image/_kit/dressed-canvas";
import { stemOf } from "@/tools/image/_kit/formats";
import { PictureCropper } from "@/tools/image/_kit/picture-cropper";
import { runJob } from "@/tools/image/_kit/run-job";
import { SaveWork } from "@/tools/image/_kit/save-work";
import { SinglePicture } from "@/tools/image/_kit/single-picture";
import { wholeOf, type Rect } from "@/tools/image/_kit/size-plan";
import type { OpenPicture } from "@/tools/image/_kit/use-pictures";

import {
  fitTo,
  IMAGE_SIZES,
  SIZE_PLATFORMS,
  type ImageSize,
} from "../_kit/image-sizes";
import { PartCanvas } from "../_kit/part-canvas";
import {
  cropAround,
  recipeFor,
  wholeDress,
  withLimit,
  type PostFormat,
  type Spot,
} from "./logic";

const FORMATS = [
  { value: "jpg", label: "JPG" },
  { value: "png", label: "PNG" },
] as const;

const START = [
  "instagram-portrait",
  "instagram-story",
  "facebook-link",
  "x-post",
];

const SETS: readonly { name: string; has: (size: ImageSize) => boolean }[] = [
  { name: "Posts", has: ({ kind }) => kind === "post" },
  { name: "Stories", has: ({ kind }) => kind === "story" },
  {
    name: "Profiles and covers",
    has: ({ kind }) => kind === "profile" || kind === "cover",
  },
  { name: "None", has: () => false },
];

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-0.02, 0],
  ArrowRight: [0.02, 0],
  ArrowUp: [0, -0.02],
  ArrowDown: [0, 0.02],
};

/** What the visitor changed for one size. */
type Change = { rect?: Rect; isWhole?: boolean };

/** Keeps a place inside the picture. */
const inside = (value: number): number => Math.min(1, Math.max(0, value));

/** Asks for the place in the picture that every crop should keep. */
const SpotPicker = ({
  picture,
  spot,
  onChange,
}: {
  picture: OpenPicture;
  spot: Spot;
  onChange: (spot: Spot) => void;
}) => {
  const { look } = picture;

  /** Takes the place under the pointer. */
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    onChange({
      x: inside((event.clientX - box.left) / box.width),
      y: inside((event.clientY - box.top) / box.height),
    });
  };
  /** Moves the place with the arrow keys. */
  const press = (event: KeyboardEvent) => {
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    onChange({ x: inside(spot.x + step[0]), y: inside(spot.y + step[1]) });
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">
        Press on what matters most in the picture
      </p>
      <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-3">
        <div
          role="group"
          tabIndex={0}
          aria-label={`Most important place: ${Math.round(spot.x * 100)}% from the left, ${Math.round(spot.y * 100)}% from the top. Arrow keys move it.`}
          onPointerDown={(event) => {
            if (event.button !== 0 || !event.isPrimary) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            point(event);
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              point(event);
          }}
          onKeyDown={press}
          className="relative cursor-crosshair touch-pinch-zoom select-none"
          style={{
            aspectRatio: `${look.width} / ${look.height}`,
            width: `min(100%, calc(40vh * ${look.width / look.height}))`,
          }}
        >
          {look.preview && (
            <PartCanvas
              picture={picture}
              from={wholeOf(look)}
              size={look.preview}
              label="Your picture"
              className="block size-full rounded"
            />
          )}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-white bg-accent/40 shadow-[0_0_0_2px_rgb(0_0_0/0.6)]"
            style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};

/** Buttons to choose the sizes, sorted by platform. */
const SizePicker = ({
  chosen,
  onChange,
}: {
  chosen: readonly string[];
  onChange: (chosen: string[]) => void;
}) => (
  <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium">Sizes to make</span>
      {SETS.map(({ name, has }) => (
        <Button
          key={name}
          variant="secondary"
          size="sm"
          onClick={() => onChange(IMAGE_SIZES.filter(has).map(({ id }) => id))}
        >
          {name}
        </Button>
      ))}
    </div>
    <div className="grid gap-x-6 gap-y-3 rounded-lg border border-border bg-surface p-3 sm:grid-cols-2">
      {SIZE_PLATFORMS.map((name) => (
        <div key={name} role="group" aria-label={name} className="space-y-1.5">
          <p className="text-xs text-muted">{name}</p>
          <div className="flex flex-wrap gap-1.5">
            {IMAGE_SIZES.filter(({ platform }) => platform === name).map(
              ({ id, use, width, height }) => {
                const isOn = chosen.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isOn}
                    title={`${width} × ${height}`}
                    onClick={() =>
                      onChange(
                        isOn
                          ? chosen.filter((other) => other !== id)
                          : [...chosen, id],
                      )
                    }
                    className={cn(
                      "min-h-8 cursor-pointer rounded-md border px-2.5 text-sm transition-colors",
                      isOn
                        ? "border-accent bg-accent-soft font-medium"
                        : "border-border text-muted hover:text-foreground",
                    )}
                  >
                    {use}
                  </button>
                );
              },
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
);

/** One size as it will be saved, with a button to change it. */
const SizeCard = ({
  picture,
  size,
  crop,
  isActive,
  onAdjust,
}: {
  picture: OpenPicture;
  size: ImageSize;
  /** Area that is used, or nothing for the whole picture. */
  crop?: Rect;
  isActive: boolean;
  onAdjust: () => void;
}) => {
  const { look } = picture;
  const shrink = Math.min(1, 480 / Math.max(size.width, size.height));
  const label = `${size.platform}, ${size.use}`;
  const scale = crop ? fitTo(crop, size).scale : 1;
  return (
    <li
      className={cn(
        "flex flex-col gap-2 rounded-lg border bg-surface p-3",
        isActive ? "border-accent" : "border-border",
      )}
    >
      <div className="flex h-44 items-center justify-center rounded-md bg-surface-muted p-2">
        {crop ? (
          <PartCanvas
            picture={picture}
            from={crop}
            size={{
              width: Math.round(size.width * shrink),
              height: Math.round(size.height * shrink),
            }}
            label={label}
            className={cn(
              "max-h-full max-w-full",
              size.isRound && "rounded-full",
            )}
          />
        ) : (
          look.preview && (
            <DressedCanvas
              picture={look.preview}
              size={look}
              outfit={{ dress: wholeDress(size) }}
              label={label}
              className={cn(
                "max-h-full max-w-full",
                size.isRound && "rounded-full",
              )}
            />
          )
        )}
      </div>
      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0 text-sm">
          <p className="font-medium">{size.platform}</p>
          <p className="text-muted">{size.use}</p>
          <p className="text-xs text-muted tabular-nums">
            {size.width} × {size.height}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          aria-pressed={isActive}
          aria-label={`Adjust ${label}`}
          onClick={onAdjust}
        >
          <Crop aria-hidden="true" />
          Adjust
        </Button>
      </div>
      {scale > 1.05 && (
        <p className="text-xs text-warning">
          Enlarged {scale.toFixed(1)} times, so it gets softer.
        </p>
      )}
    </li>
  );
};

/** Makes the chosen sizes from one opened picture. */
const Resizer = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const { look, file, page } = picture;
  const [chosen, setChosen] = useState<readonly string[]>(START);
  const [spot, setSpot] = useState<Spot>({ x: 0.5, y: 0.5 });
  const [changes, setChanges] = useState<Readonly<Record<string, Change>>>({});
  const [activeId, setActiveId] = useState<string>();
  const [format, setFormat] = useState<PostFormat>("jpg");
  /** How many files are done, while they are being made. */
  const [progress, setProgress] = useState<number>();
  const editor = useRef<HTMLDivElement>(null);

  const sizes = IMAGE_SIZES.filter(({ id }) => chosen.includes(id));
  const active = sizes.find(({ id }) => id === activeId);
  useEffect(() => {
    if (active) editor.current?.scrollIntoView({ block: "nearest" });
  }, [active]);

  /** Gives the area for a size: the one set by hand, or the one around the important place. */
  const rectOf = (size: ImageSize): Rect =>
    changes[size.id]?.rect ?? cropAround(look, size, spot);
  /** Gives the area to use, or nothing when the whole picture is kept. */
  const cropOf = (size: ImageSize): Rect | undefined =>
    changes[size.id]?.isWhole ? undefined : rectOf(size);
  /** Remembers a change for one size. */
  const change = (id: string, next: Change) =>
    setChanges((current) => ({
      ...current,
      [id]: { ...current[id], ...next },
    }));

  const orders = sizes.map((size) => ({
    id: size.id,
    most: size.most,
    recipe: recipeFor(size, cropOf(size), format),
  }));

  /** Makes one file after another. */
  const run = async () => {
    const made = [];
    for (const [index, { id, most, recipe }] of orders.entries()) {
      setProgress(index);
      let one = await runJob("make", { file, page, recipe });
      if (most && one.data.length > most)
        one = await runJob("make", {
          file,
          page,
          recipe: withLimit(recipe, most),
        });
      made.push({
        ...one,
        name: `${stemOf(file.name)}-${id}-${one.width}x${one.height}.${one.format}`,
      });
    }
    return made;
  };

  return (
    <div className="space-y-6">
      <SizePicker chosen={chosen} onChange={setChosen} />
      <div ref={editor} className="scroll-mt-24">
        {active && look.preview ? (
          <section
            aria-label={`Adjust ${active.platform}, ${active.use}`}
            className="space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium">
                {active.platform}: {active.use}
              </p>
              <Button size="sm" onClick={() => setActiveId(undefined)}>
                Done
              </Button>
            </div>
            {!changes[active.id]?.isWhole && (
              <PictureCropper
                picture={look.preview}
                size={look}
                rect={rectOf(active)}
                ratio={active.width / active.height}
                onChange={(rect) => change(active.id, { rect })}
              />
            )}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-accent"
                  checked={Boolean(changes[active.id]?.isWhole)}
                  onChange={(event) =>
                    change(active.id, { isWhole: event.target.checked })
                  }
                />
                Keep the whole picture, with blurred edges
              </label>
              {changes[active.id]?.rect && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => change(active.id, { rect: undefined })}
                >
                  Follow the important place again
                </Button>
              )}
            </div>
          </section>
        ) : (
          <SpotPicker picture={picture} spot={spot} onChange={setSpot} />
        )}
      </div>
      {sizes.length ? (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sizes.map((size) => (
            <SizeCard
              key={size.id}
              picture={picture}
              size={size}
              crop={cropOf(size)}
              isActive={size.id === activeId}
              onAdjust={() =>
                setActiveId(size.id === activeId ? undefined : size.id)
              }
            />
          ))}
        </ul>
      ) : (
        <p role="status" className="text-sm text-muted">
          Choose at least one size.
        </p>
      )}
      <SaveWork
        work={JSON.stringify([picture.id, orders])}
        run={
          sizes.length
            ? () => run().finally(() => setProgress(undefined))
            : undefined
        }
        zipName={`${stemOf(file.name)}-social.zip`}
        onClear={clear}
      >
        <InlineSelect
          label="Save as"
          value={format}
          options={FORMATS}
          onChange={setFormat}
        />
        <span className="text-sm text-muted">
          {progress !== undefined
            ? `${progress} of ${sizes.length} done`
            : sizes.length === 1
              ? "1 picture"
              : `${sizes.length} pictures`}
        </span>
      </SaveWork>
    </div>
  );
};

/** Turns one photo into the sizes of many platforms. */
const SocialImageResizer = () => (
  <SinglePicture title="Drop a photo to make every size from it" preview={1400}>
    {(picture, clear) => (
      <Resizer key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default SocialImageResizer;
