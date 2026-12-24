"use client";

import { useEffect, useRef, useState } from "react";
import {
  CircleAlert,
  CircleCheck,
  Download,
  ImageIcon,
  Pause,
  Play,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ExternalLink } from "@/components/ui/external-link";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { downloadBlob } from "@/lib/download";
import { cn } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { PictureCropper } from "@/tools/image/_kit/picture-cropper";
import type { Rect } from "@/tools/image/_kit/size-plan";
import { isOpen, usePictures } from "@/tools/image/_kit/use-pictures";

import { shapeText } from "../_kit/image-sizes";
import { paintZones } from "../_kit/paint-zones";
import { SAFE_ZONES, SCREEN, type SafeZone } from "../_kit/safe-zones";
import { checkArea, clock, placeOn, shareText, type Placing } from "./logic";
import { makeUprightSample } from "./sample";

const ZONES = SAFE_ZONES.map(({ id, name }) => ({ value: id, label: name }));

const PLACINGS = [
  { value: "whole", label: "Show all of it" },
  { value: "fill", label: "Fill the screen" },
] as const satisfies readonly { value: Placing; label: string }[];

/** Half of a phone screen in each direction is plenty for the preview. */
const STILL = { width: SCREEN.width / 2, height: SCREEN.height / 2 };

/** Where the box for checking a text starts. */
const FIRST_AREA: Rect = { x: 190, y: 1330, width: 700, height: 200 };

type Video = { url: string; name: string };
type Shot = { width: number; height: number };

/** Tells a video from a picture, also when the system doesn't know its type. */
const isVideo = ({ type, name }: File): boolean =>
  type.startsWith("video/") || /\.(?:mp4|m4v|mov|webm)$/i.test(name);

/** Draws a picture or a moment of a video on the shape of a phone screen. */
const paintScreen = (
  context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  source: CanvasImageSource,
  size: Shot,
  placing: Placing,
) => {
  const { width, height } = context.canvas;
  const scale = width / SCREEN.width;
  const to = placeOn(size, placing);
  context.fillStyle = "#000000";
  context.fillRect(0, 0, width, height);
  context.imageSmoothingQuality = "high";
  context.drawImage(
    source,
    to.x * scale,
    to.y * scale,
    to.width * scale,
    to.height * scale,
  );
};

/** Shades what an app covers, over whatever lies below. */
const ZoneCanvas = ({ zone }: { zone: SafeZone }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, SCREEN.width, SCREEN.height);
    paintZones(context, zone.parts);
  }, [zone]);
  return (
    <canvas
      ref={canvas}
      width={SCREEN.width}
      height={SCREEN.height}
      role="img"
      aria-label={`Covered areas: ${zone.name}`}
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
};

/** A still picture on the phone screen. */
const StillView = ({
  picture,
  size,
  placing,
}: {
  picture: ImageBitmap;
  size: Shot;
  placing: Placing;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width, height } = size;
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (context) paintScreen(context, picture, { width, height }, placing);
  }, [picture, width, height, placing]);
  return (
    <canvas
      ref={canvas}
      width={SCREEN.width}
      height={SCREEN.height}
      role="img"
      aria-label="Your picture on a phone screen"
      className="block size-full"
    />
  );
};

/** Saves the covered areas as a see-through picture for a video editor. */
const saveTemplate = (zone: SafeZone) => {
  const canvas = document.createElement("canvas");
  canvas.width = SCREEN.width;
  canvas.height = SCREEN.height;
  const context = canvas.getContext("2d");
  if (!context) return;
  paintZones(context, zone.parts);
  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, `safe-zone-${zone.id}-1080x1920.png`);
  }, "image/png");
};

/** Shows which parts of a picture or video the apps cover with their buttons and texts. */
const SafeZoneChecker = () => {
  const pictures = usePictures({ single: true, preview: 1920 });
  const player = useRef<HTMLVideoElement>(null);
  const [video, setVideo] = useState<Video>();
  const [videoSize, setVideoSize] = useState<Shot>();
  const [videoError, setVideoError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState({ now: 0, all: 0 });
  const [zoneId, setZoneId] = useState("all");
  const [placing, setPlacing] = useState<Placing>("whole");
  const [still, setStill] = useState<ImageBitmap>();
  const [area, setArea] = useState<Rect>(FIRST_AREA);

  const zone = SAFE_ZONES.find(({ id }) => id === zoneId) ?? SAFE_ZONES[0];
  const [entry] = pictures.entries;
  const picture = entry && isOpen(entry) ? entry : undefined;
  const size = video ? videoSize : picture?.look;
  const isUpright = size && Math.abs(size.width / size.height - 9 / 16) < 0.005;

  // Gives the memory of the last video back.
  useEffect(
    () => () => {
      if (video) URL.revokeObjectURL(video.url);
    },
    [video],
  );

  /** Forgets everything about the last file. */
  const reset = () => {
    setVideo(undefined);
    setVideoSize(undefined);
    setVideoError(false);
    setIsPlaying(false);
    setTime({ now: 0, all: 0 });
    setStill(undefined);
    pictures.clear();
  };
  /** Opens a picture or a video. */
  const open = ([file]: File[]) => {
    if (!file) return;
    reset();
    if (isVideo(file))
      setVideo({ url: URL.createObjectURL(file), name: file.name });
    else pictures.add([file]);
  };

  /** Freezes what is on the screen, with the covered areas, so that a text can be marked on it. */
  const mark = () => {
    const source = video ? player.current : picture?.look.preview;
    if (!source || !size) return;
    player.current?.pause();
    const canvas = new OffscreenCanvas(STILL.width, STILL.height);
    const context = canvas.getContext("2d");
    if (!context) return;
    paintScreen(context, source, size, placing);
    paintZones(context, zone.parts);
    setStill(canvas.transferToImageBitmap());
  };

  if (!video && !picture)
    return (
      <div className="space-y-3">
        <FileDrop
          accept="video/*,image/*,.heic,.heif,.mov"
          onFiles={open}
          title="Drop an upright video or picture"
          hint="MP4, MOV and WebM, or JPG, PNG, WebP and HEIC. It stays on your device."
          className="py-12"
        />
        {entry ? (
          entry.error ? (
            <StatusLine error={`${entry.file.name}: ${entry.error}`} />
          ) : (
            <p role="status" className="text-sm text-muted">
              Opening {entry.file.name}…
            </p>
          )
        ) : (
          <p className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted">
            Nothing at hand?
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                void makeUprightSample().then((file) => open([file]))
              }
            >
              <ImageIcon aria-hidden="true" />
              Try a sample
            </Button>
          </p>
        )}
      </div>
    );

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] md:gap-8">
      <div className="min-w-0 space-y-3">
        {still ? (
          <PictureCropper
            picture={still}
            size={SCREEN}
            rect={area}
            onChange={setArea}
          >
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-semibold text-white [text-shadow:0_1px_3px_#000]">
              Your text
            </span>
          </PictureCropper>
        ) : (
          <div
            className="relative mx-auto aspect-[9/16] overflow-hidden rounded-2xl bg-black"
            style={{ width: "min(100%, calc(70vh * 9 / 16))" }}
          >
            {video ? (
              <video
                ref={player}
                src={video.url}
                muted
                loop
                playsInline
                preload="auto"
                aria-label="Your video on a phone screen"
                onLoadedMetadata={({ currentTarget: target }) => {
                  // A file with sound only, or in a format without support, has no picture.
                  if (!target.videoWidth) return setVideoError(true);
                  setVideoSize({
                    width: target.videoWidth,
                    height: target.videoHeight,
                  });
                  setTime({ now: 0, all: target.duration });
                }}
                onError={() => setVideoError(true)}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onTimeUpdate={({ currentTarget: target }) =>
                  setTime({ now: target.currentTime, all: target.duration })
                }
                className={cn(
                  "size-full",
                  placing === "fill" ? "object-cover" : "object-contain",
                )}
              />
            ) : (
              picture?.look.preview && (
                <StillView
                  picture={picture.look.preview}
                  size={picture.look}
                  placing={placing}
                />
              )
            )}
            {!videoError && <ZoneCanvas zone={zone} />}
          </div>
        )}
        {video && !still && !videoError && (
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="icon"
              aria-label={isPlaying ? "Pause" : "Play"}
              onClick={() =>
                isPlaying
                  ? player.current?.pause()
                  : void player.current?.play().catch(() => undefined)
              }
            >
              {isPlaying ? (
                <Pause aria-hidden="true" />
              ) : (
                <Play aria-hidden="true" />
              )}
            </Button>
            <input
              type="range"
              aria-label="Position in the video"
              min={0}
              max={Number.isFinite(time.all) ? time.all : 0}
              step={0.05}
              value={time.now}
              onChange={(event) => {
                if (player.current)
                  player.current.currentTime = Number(event.target.value);
              }}
              className="min-w-0 flex-1 accent-accent"
            />
            <span className="text-xs text-muted tabular-nums">
              {clock(time.now)}
            </span>
          </div>
        )}
      </div>

      <div className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 text-sm">
            <p className="truncate font-medium">
              {video?.name ?? picture?.file.name}
            </p>
            {size && (
              <p className="text-muted">
                {size.width} × {size.height}, {shapeText(size)}
              </p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={reset}>
            Another file
          </Button>
        </div>
        {videoError ? (
          <StatusLine error="Your browser can’t play this video. Many iPhones record in HEVC, which not every browser supports. Try Safari, or export the video as MP4 with H.264." />
        ) : (
          <>
            {!still && (
              <>
                <SelectField
                  label="Where you will post"
                  value={zoneId}
                  options={ZONES}
                  onChange={setZoneId}
                />
                {size && !isUpright && (
                  <div className="space-y-2">
                    <p className="text-sm text-warning">
                      This isn’t 9:16, so an app shows bars or crops it.
                    </p>
                    <SegmentedControl
                      label="Placing on the screen"
                      value={placing}
                      options={PLACINGS}
                      onChange={setPlacing}
                    />
                  </div>
                )}
              </>
            )}
            <div className="space-y-1 rounded-lg border border-border bg-surface-muted/40 px-4 py-3 text-sm">
              <p className="font-medium">
                {zone.basis === "official"
                  ? "Official figures"
                  : "Approximate figures"}
              </p>
              <p className="text-muted">
                {zone.note}
                {zone.source && (
                  <>
                    {" "}
                    <ExternalLink
                      href={zone.source}
                      showIcon
                      className="underline underline-offset-4 hover:text-foreground"
                    >
                      Source
                    </ExternalLink>
                  </>
                )}
              </p>
            </div>
            {still ? (
              <section
                aria-label="Check of the marked text"
                className="space-y-3"
              >
                <p className="text-sm">
                  Move the box over your text, logo or a face.
                </p>
                <ul className="space-y-2 text-sm" aria-live="polite">
                  {checkArea(area).map(({ id, name, share }) => (
                    <li key={id} className="flex items-center gap-2">
                      {share ? (
                        <CircleAlert
                          className="size-4 shrink-0 text-warning"
                          aria-hidden="true"
                        />
                      ) : (
                        <CircleCheck
                          className="size-4 shrink-0 text-success"
                          aria-hidden="true"
                        />
                      )}
                      <span className="flex-1">{name}</span>
                      <span className="font-medium tabular-nums">
                        {shareText(share)}
                      </span>
                    </li>
                  ))}
                </ul>
                <Button variant="secondary" onClick={() => setStill(undefined)}>
                  Back to the preview
                </Button>
              </section>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button disabled={!size} onClick={mark}>
                  Check a text or logo
                </Button>
                <Button variant="secondary" onClick={() => saveTemplate(zone)}>
                  <Download aria-hidden="true" />
                  Save as overlay
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SafeZoneChecker;
