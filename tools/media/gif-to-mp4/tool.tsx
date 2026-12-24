"use client";

import { useMemo, useState } from "react";
import { Film } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { formatBytes } from "@/tools/data/_table/format";
import { Progress } from "@/tools/files/_kit/progress";
import { SampleButton } from "@/tools/files/_kit/sample-button";
import { makeSampleGif } from "@/tools/image/gif-frame-extractor/sample";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";

import { stemOf } from "../_kit/describe";
import type { JobInput } from "../_kit/jobs";
import { MadeMediaPanel } from "../_kit/made-media";
import { MovingPicture } from "../_kit/moving-picture";
import { VideoSupport } from "../_kit/support";
import { useAutoJob } from "../_kit/use-auto-job";
import { useJob } from "../_kit/use-job";
import { useWarmUp } from "../_kit/use-warm-up";
import { VIDEO_QUALITIES, type VideoQuality } from "../_kit/video-quality";
import { turnsFor, videoSize } from "./logic";
import type { GifFacts } from "./make";

const KINDS = [
  { value: "mp4", label: "MP4" },
  { value: "webm", label: "WebM" },
] as const;

const LENGTHS = [
  { value: "0", label: "Once through" },
  { value: "3", label: "At least 3 seconds" },
  { value: "5", label: "At least 5 seconds" },
  { value: "10", label: "At least 10 seconds" },
  { value: "30", label: "At least 30 seconds" },
  { value: "60", label: "At least 1 minute" },
] as const;

const SIZES = [
  { value: "0", label: "Like the GIF" },
  { value: "480", label: "Enlarge to 480p" },
  { value: "720", label: "Enlarge to 720p" },
  { value: "1080", label: "Enlarge to 1080p" },
] as const;

const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#000000", label: "Black" },
] as const;

/** The settings for one GIF. */
const Editor = ({ file, facts }: { file: File; facts: GifFacts }) => {
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("mp4");
  const [least, setLeast] = useState<(typeof LENGTHS)[number]["value"]>(
    facts.seconds < 3 ? "3" : "0",
  );
  const [short, setShort] = useState<(typeof SIZES)[number]["value"]>("0");
  const [quality, setQuality] = useState<VideoQuality>("high");
  const [background, setBackground] = useState("#ffffff");
  const settings = {
    kind,
    quality,
    least: Number(least),
    short: Number(short) || undefined,
    background,
  };
  const size = videoSize(facts, settings.short);
  const turns = turnsFor(facts.seconds, settings.least);
  const key = JSON.stringify(settings);
  const [work, setWork] = useState<{
    key: string;
    job: JobInput<"gifToVideo">;
  } | null>(null);
  const { run, cancel, read } = useJob("gifToVideo");
  const { busy, progress, output, error } = read(
    work?.key === key ? work.job : null,
  );

  /** Makes the video. */
  const start = async () => {
    const job = { ...settings, file, stem: stemOf(file.name) };
    setWork({ key, job });
    await run(job);
  };

  return (
    <>
      <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-4">
        <MovingPicture data={file} alt="Your GIF" />
      </div>
      <OptionBar>
        <InlineSelect
          label="Save as"
          value={kind}
          options={KINDS}
          onChange={setKind}
        />
        <InlineSelect
          label="Length"
          value={least}
          options={LENGTHS}
          onChange={setLeast}
        />
        <InlineSelect
          label="Size"
          value={short}
          options={SIZES}
          onChange={setShort}
        />
        <InlineSelect
          label="Quality"
          value={quality}
          options={VIDEO_QUALITIES}
          onChange={setQuality}
        />
        <ColorChoice
          label="Behind see-through parts"
          value={background}
          colors={COLORS}
          onChange={setBackground}
        />
      </OptionBar>
      <p role="status" className="text-sm text-muted tabular-nums">
        {size.width} × {size.height} pixels,{" "}
        {Math.round(turns * facts.seconds * 10) / 10} seconds
        {turns > 1 && `, the GIF plays ${turns} times`}
      </p>
      {busy ? (
        <Progress
          label="Making the video"
          progress={progress}
          onCancel={cancel}
        />
      ) : (
        <Button size="lg" onClick={() => void start()}>
          <Film aria-hidden="true" />
          Make video
        </Button>
      )}
      {error && <StatusLine error={error} />}
      {output && <MadeMediaPanel made={output} before={file.size} />}
    </>
  );
};

/** GIF to MP4: turns a GIF into a video. */
const GifToMp4 = () => {
  const [chosen, setChosen] = useState<{ id: number; file: File }>();
  const [failure, setFailure] = useState<string>();
  const facts = useAutoJob(
    "inspectGif",
    useMemo(() => (chosen ? { file: chosen.file } : null), [chosen]),
  );
  useWarmUp();

  /** Opens a GIF. */
  const open = (file: File) => {
    setFailure(undefined);
    setChosen((before) => ({ id: (before?.id ?? 0) + 1, file }));
  };

  return (
    <div className="space-y-5">
      <VideoSupport />
      {chosen && (
        <div className="space-y-0.5">
          <p className="text-sm font-medium break-all">{chosen.file.name}</p>
          <p role="status" className="text-xs text-muted tabular-nums">
            {facts.output
              ? `GIF · ${Math.round(facts.output.seconds * 100) / 100} s · ${facts.output.frames} pictures · ${facts.output.width} × ${facts.output.height} · ${formatBytes(chosen.file.size)}`
              : !facts.error && "Opening…"}
          </p>
        </div>
      )}
      {chosen && facts.output && (
        <Editor key={chosen.id} file={chosen.file} facts={facts.output} />
      )}
      {(facts.error ?? failure) && (
        <StatusLine error={facts.error ?? failure} />
      )}
      <FileDrop
        accept="image/gif,.gif"
        onFiles={([file]) => open(file)}
        title={
          chosen ? "Drop another GIF to replace this one" : "Drop a GIF here"
        }
        hint="It stays on your device."
        className={chosen ? "py-4" : "py-12"}
      />
      {!chosen && (
        <div className="flex justify-center">
          <SampleButton
            onClick={() =>
              void makeSampleGif()
                .then(open)
                .catch((problem: Error) => setFailure(problem.message))
            }
          />
        </div>
      )}
    </div>
  );
};

export default GifToMp4;
