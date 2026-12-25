"use client";

import { useMemo, useState } from "react";
import { BellRing, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { Progress } from "@/tools/files/_kit/progress";

import { fadeGain } from "../_kit/blocks";
import { stemOf } from "../_kit/describe";
import type { JobInput } from "../_kit/jobs";
import { MadeMediaPanel } from "../_kit/made-media";
import { SingleMedia } from "../_kit/single-media";
import { LameCredit } from "../_kit/sound-options";
import { Timeline, Waveform } from "../_kit/timeline";
import { TrimControls } from "../_kit/trim-controls";
import type { Range } from "../_kit/types";
import { useAutoJob } from "../_kit/use-auto-job";
import { useFileUrl } from "../_kit/use-file-url";
import { useJob } from "../_kit/use-job";
import type { OpenMedia } from "../_kit/use-media";
import { usePlayer } from "../_kit/use-player";
import { findLoudest, IPHONE_LIMIT } from "./logic";

const PHONES = [
  { value: "mp3", label: "Android (MP3)" },
  { value: "m4a", label: "iPhone, iOS 26 or later (M4A)" },
  { value: "m4r", label: "iPhone, through a computer (M4R)" },
] as const;

const LENGTHS = [15, 20, 30] as const;

/** The editor for one song. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, pcm, info } = entry;
  const { duration } = info;
  const source = useMemo(() => ({ file, pcm }), [file, pcm]);
  const [range, setRange] = useState<Range>({
    start: 0,
    end: Math.min(duration, IPHONE_LIMIT),
  });
  const [phone, setPhone] = useState<(typeof PHONES)[number]["value"]>("mp3");
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(1);
  const [isLoud, setIsLoud] = useState(true);
  const look = useAutoJob(
    "findLevels",
    useMemo(() => ({ source }), [source]),
  );
  const length = range.end - range.start;
  const isTooLong = phone !== "mp3" && length > IPHONE_LIMIT + 0.01;
  const url = useFileUrl(file);
  const player = usePlayer((time) =>
    fadeGain(time - range.start, length, fadeIn, fadeOut),
  );

  const input = useMemo(
    (): JobInput<"makeRingtone"> => ({
      source,
      stem: stemOf(file.name),
      kind: phone,
      range,
      fadeIn,
      fadeOut,
      loud: isLoud,
    }),
    [source, file, phone, range, fadeIn, fadeOut, isLoud],
  );
  const { run, cancel, read } = useJob("makeRingtone");
  const { busy, progress, output, error } = read(input);

  /** Marks a part and puts the player at its start. */
  const mark = (next: Range) => {
    setRange(next);
    player.seek(next.start);
  };

  return (
    <>
      <audio {...player.props} src={url} preload="auto" className="hidden" />
      <Timeline
        duration={duration}
        range={range}
        now={player.now}
        onRange={setRange}
        onSeek={player.seek}
      >
        {look.output ? (
          <Waveform peaks={look.output.peaks} />
        ) : (
          <p className="flex h-full items-center justify-center text-xs text-muted">
            {look.error ?? "Drawing the waveform…"}
          </p>
        )}
      </Timeline>
      <TrimControls
        range={range}
        duration={duration}
        now={player.now}
        isPlaying={player.isPlaying}
        length={length}
        onRange={setRange}
        onSeek={player.seek}
        onPlay={() => player.play([range])}
        onPause={player.pause}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={!look.output}
          onClick={() =>
            mark(
              findLoudest(
                look.output!.levels,
                duration,
                Math.min(IPHONE_LIMIT, length),
              ),
            )
          }
        >
          <Sparkles aria-hidden="true" />
          Find the loudest part
        </Button>
        {LENGTHS.filter((seconds) => seconds <= duration).map((seconds) => (
          <Button
            key={seconds}
            variant="secondary"
            size="sm"
            aria-pressed={Math.abs(length - seconds) < 0.01}
            onClick={() => {
              const start = Math.min(range.start, duration - seconds);
              mark({ start, end: start + seconds });
            }}
          >
            {seconds} seconds
          </Button>
        ))}
      </div>
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <Slider
          label="Fade in"
          unit=" s"
          min={0}
          max={5}
          step={0.5}
          value={fadeIn}
          onChange={setFadeIn}
        />
        <Slider
          label="Fade out"
          unit=" s"
          min={0}
          max={5}
          step={0.5}
          value={fadeOut}
          onChange={setFadeOut}
        />
      </div>
      <div className="space-y-2">
        <OptionBar>
          <InlineSelect
            label="For"
            value={phone}
            options={PHONES}
            onChange={setPhone}
          />
          <Checkbox
            label="Make it loud"
            checked={isLoud}
            onChange={(event) => setIsLoud(event.target.checked)}
          />
        </OptionBar>
        <p className="text-xs text-muted">
          {phone === "mp3" ? (
            <>
              Android phones take MP3 of any length.
              <LameCredit />
            </>
          ) : (
            `iPhones take up to ${IPHONE_LIMIT} seconds.`
          )}
        </p>
      </div>
      {isTooLong && (
        <StatusLine
          error={`This part is too long for an iPhone. Shorten it to ${IPHONE_LIMIT} seconds.`}
        />
      )}
      {busy ? (
        <Progress
          label="Making the ringtone"
          progress={progress}
          onCancel={cancel}
        />
      ) : (
        <Button size="lg" disabled={isTooLong} onClick={() => void run(input)}>
          <BellRing aria-hidden="true" />
          Make ringtone
        </Button>
      )}
      {error && <StatusLine error={error} />}
      {output && <MadeMediaPanel made={output} />}
    </>
  );
};

/** Ringtone Maker: cuts a part out of a song and saves it for a phone. */
const RingtoneMaker = () => (
  <SingleMedia need="sound">{(entry) => <Editor entry={entry} />}</SingleMedia>
);

export default RingtoneMaker;
