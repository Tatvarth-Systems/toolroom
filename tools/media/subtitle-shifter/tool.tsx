"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, StatusLine } from "@/tools/data/_table/controls";

import { readSeconds, writeTime } from "../_kit/clock";
import {
  CueDrop,
  CueSummary,
  EncodingChoice,
  type CueFile,
} from "../_kit/cue-file";
import {
  fitTiming,
  plainText,
  retime,
  type Cue,
  type ReadCues,
  type Timing,
} from "../_kit/cues";
import { SaveCues } from "../_kit/save-cues";
import { TimeField } from "../_kit/time-field";
import {
  describeTiming,
  RATES,
  rateTiming,
  shiftFile,
  type Rate,
} from "./logic";

const WAYS = [
  { value: "move", label: "Always off by the same" },
  { value: "points", label: "Drifts apart" },
  { value: "rate", label: "Other frame rate" },
] as const;

const DIRECTIONS = [
  { value: "later", label: "Show later" },
  { value: "earlier", label: "Show earlier" },
] as const;

/** Longest delay that makes sense, in seconds. */
const LONGEST = 36_000;

/** Chooses one subtitle and says when it should begin. */
const Point = ({
  label,
  cues,
  place,
  target,
  onPlace,
  onTarget,
}: {
  label: string;
  cues: readonly Cue[];
  place: number;
  target: number;
  onPlace: (place: number) => void;
  onTarget: (time: number) => void;
}) => {
  const options = useMemo(
    () =>
      cues.map(({ start, text }, index) => ({
        value: String(index),
        label: `${writeTime(start, 1)}  ${plainText(text).replace(/\s+/g, " ").slice(0, 60)}`,
      })),
    [cues],
  );
  return (
    <div className="space-y-3 rounded-lg border border-border p-3">
      <InlineSelect
        label={label}
        value={String(place)}
        options={options}
        onChange={(value) => onPlace(Number(value))}
      />
      <TimeField label="Is spoken at" value={target} onChange={onTarget} />
    </div>
  );
};

/** Corrects the times of one file. */
const Shifter = ({ file, read }: { file: CueFile; read: ReadCues }) => {
  const { cues } = read;
  const [way, setWay] = useState<(typeof WAYS)[number]["value"]>("move");
  const [seconds, setSeconds] = useState("2");
  const [direction, setDirection] =
    useState<(typeof DIRECTIONS)[number]["value"]>("later");
  const [isPartly, setIsPartly] = useState(false);
  const [from, setFrom] = useState(0);
  const [places, setPlaces] = useState<[number, number]>([0, cues.length - 1]);
  const [targets, setTargets] = useState<[number, number]>([
    cues[0].start,
    cues[cues.length - 1].start,
  ]);
  const [made, setMade] = useState<Rate>("25");
  const [wanted, setWanted] = useState<Rate>("23.976");

  const amount = readSeconds(seconds, 0, LONGEST);
  const timing = useMemo((): Timing | undefined => {
    if (way === "rate") return rateTiming(made, wanted);
    if (way === "points")
      return fitTiming([cues[places[0]].start, cues[places[1]].start], targets);
    return amount === undefined
      ? undefined
      : { factor: 1, shift: direction === "later" ? amount : -amount };
  }, [way, made, wanted, cues, places, targets, amount, direction]);
  const start = way === "move" && isPartly ? from : 0;
  const result = useMemo(
    () => timing && shiftFile({ source: file.source, read }, timing, start),
    [file.source, read, timing, start],
  );
  // Three from the start and two from the end show whether both fit.
  const samples =
    cues.length > 5 ? [...cues.slice(0, 3), ...cues.slice(-2)] : cues;

  return (
    <div className="space-y-5">
      <SegmentedControl
        label="What is wrong"
        value={way}
        options={WAYS}
        onChange={setWay}
        className="max-sm:flex max-sm:flex-col"
      />
      {way === "move" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-end gap-3">
            <NumberField
              label="Move by"
              suffix="seconds"
              value={seconds}
              onChange={setSeconds}
              className="w-40"
              error={
                amount === undefined ? "Write a number such as 1.5" : undefined
              }
            />
            <SegmentedControl
              label="Direction"
              value={direction}
              options={DIRECTIONS}
              onChange={setDirection}
            />
          </div>
          <p className="text-sm text-muted">
            Words come up before they are spoken? Show them later.
          </p>
          <Checkbox
            label="Only from a certain moment on"
            checked={isPartly}
            onChange={(event) => setIsPartly(event.target.checked)}
          />
          {isPartly && (
            <TimeField label="From" value={from} onChange={setFrom} />
          )}
        </div>
      )}
      {way === "points" && (
        <div className="space-y-3">
          <p className="text-sm text-muted">
            Choose two subtitles, one near the start and one near the end. Look
            up in the video when each is spoken.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {([0, 1] as const).map((index) => (
              <Point
                key={index}
                label={index ? "Late one" : "Early one"}
                cues={cues}
                place={places[index]}
                target={targets[index]}
                onPlace={(place) => {
                  setPlaces(
                    (all) => all.with(index, place) as [number, number],
                  );
                  setTargets(
                    (all) =>
                      all.with(index, cues[place].start) as [number, number],
                  );
                }}
                onTarget={(time) =>
                  setTargets((all) => all.with(index, time) as [number, number])
                }
              />
            ))}
          </div>
        </div>
      )}
      {way === "rate" && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-4">
            <InlineSelect
              label="Subtitles made for"
              value={made}
              options={RATES}
              onChange={setMade}
            />
            <InlineSelect
              label="Your video has"
              value={wanted}
              options={RATES}
              onChange={setWanted}
            />
          </div>
          <p className="text-sm text-muted">
            Right if the first words fit and later ones are off by more and
            more: about 2.5 minutes in an hour between 25 and 23.976.
          </p>
        </div>
      )}
      {!timing && way === "points" && (
        <StatusLine error="These two can't be matched. Choose different subtitles, the early one first, with times in the same order." />
      )}
      {result && timing && (
        <>
          <StatusLine success={describeTiming(timing)} />
          {result.dropped > 0 && (
            <p className="text-sm text-warning">
              {result.dropped} would end before the video begins and{" "}
              {result.dropped === 1 ? "is" : "are"} left out.
            </p>
          )}
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-muted text-xs text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Before</th>
                  <th className="px-3 py-2 font-medium">After</th>
                  <th className="px-3 py-2 font-medium">Text</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {samples.map((cue, index) => {
                  const [after] = retime([cue], timing, start);
                  return (
                    <tr key={index}>
                      <td className="px-3 py-2 text-muted tabular-nums">
                        {writeTime(cue.start, 2)}
                      </td>
                      <td className="px-3 py-2 font-medium tabular-nums">
                        {after ? writeTime(after.start, 2) : "Left out"}
                      </td>
                      <td className="px-3 py-2">{plainText(cue.text)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <SaveCues
            cues={result.cues}
            own={result.own}
            name={`${file.stem}-synced`}
            start={read.format}
          />
        </>
      )}
    </div>
  );
};

/** Subtitle Shifter: brings subtitles back in step with the voices. */
const SubtitleShifter = () => {
  const [file, setFile] = useState<CueFile>();
  return (
    <div className="space-y-5">
      {file && (
        <>
          <CueSummary file={file} />
          <EncodingChoice file={file} onChange={setFile} />
          {file.read && (
            <Shifter
              key={`${file.id} ${file.encoding}`}
              file={file}
              read={file.read}
            />
          )}
        </>
      )}
      <CueDrop isEmpty={!file} onFiles={([next]) => setFile(next)} />
    </div>
  );
};

export default SubtitleShifter;
