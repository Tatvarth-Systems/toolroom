"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { CircleCheck, TriangleAlert } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { OptionBar } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { plural } from "@/tools/text/_kit/format";
import { InlineText } from "@/tools/text/_kit/inline-text";
import { ProseInput } from "@/tools/text/_kit/prose-input";
import { TextOutput } from "@/tools/text/_kit/text-output";

import {
  findProblems,
  fixChapters,
  readChapters,
  readLength,
  writeChapters,
} from "./logic";

const SAMPLE = `Welcome 0:00
What you need - 0:45
[2:10] Mixing the dough
5:30 First rise
00:09:15:12 Shaping
12:40 Baking and tasting`;

/** Brings timestamps into the form that YouTube turns into chapters, and checks its rules. */
const YoutubeChaptersGenerator = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [sort, setSort] = useState(true);
  const [addStart, setAddStart] = useState(true);
  const [shiftText, setShiftText] = useState("0");
  const [lengthText, setLengthText] = useState("");

  const shift = Number(shiftText.trim() || 0);
  const isShiftWrong = !Number.isInteger(shift);
  const length = readLength(lengthText);
  const isLengthWrong = lengthText.trim() !== "" && length === undefined;

  const read = useMemo(() => readChapters(text), [text]);
  const chapters = useMemo(
    () =>
      fixChapters(read.chapters, {
        sort,
        addStart,
        shift: isShiftWrong ? 0 : shift,
      }),
    [read, sort, addStart, shift, isShiftWrong],
  );
  const problems = useMemo(
    () => findProblems(chapters, length),
    [chapters, length],
  );

  return (
    <div className="space-y-4">
      <OptionBar>
        <Checkbox
          label="Sort by time"
          checked={sort}
          onChange={(event) => setSort(event.target.checked)}
        />
        <Checkbox
          label="Add a start at 00:00"
          checked={addStart}
          onChange={(event) => setAddStart(event.target.checked)}
        />
        <InlineText
          label="Shift by seconds"
          value={shiftText}
          onChange={setShiftText}
        />
        <InlineText
          label="Video length"
          value={lengthText}
          onChange={setLengthText}
          placeholder="12:30"
        />
      </OptionBar>
      {(isShiftWrong || isLengthWrong) && (
        <p role="status" className="text-sm text-danger">
          {isShiftWrong
            ? "Shift needs a whole number of seconds, such as 8 or -3."
            : "Write the video length like 12:30 or 1:02:30."}
        </p>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <ProseInput
          source={source}
          label="Times and titles, one per line"
          placeholder={"0:00 Intro\n1:25 First topic\n4:10 Second topic"}
          sample={SAMPLE}
        />
        <TextOutput
          label="For your video description"
          value={writeChapters(chapters)}
          placeholder="Your chapter list shows up here"
          filename="chapters.txt"
          mono
        />
      </div>
      <div role="status" className="space-y-2 text-sm">
        {chapters.length > 0 &&
          (problems.length ? (
            <div className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3">
              <p className="flex items-center gap-1.5 font-medium text-warning">
                <TriangleAlert className="size-4" aria-hidden="true" />
                YouTube won&apos;t show these as chapters yet
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {problems.slice(0, 20).map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="flex items-center gap-1.5 text-success">
              <CircleCheck className="size-4" aria-hidden="true" />
              {plural(chapters.length, "chapter")}, and the list follows
              YouTube&apos;s rules
            </p>
          ))}
        {read.ignored.length > 0 && (
          <p className="text-muted">
            Left out, because there is no time in{" "}
            {read.ignored.length === 1 ? "line" : "lines"}{" "}
            {read.ignored.slice(0, 20).join(", ")}
            {read.ignored.length > 20 && " and more"}.
          </p>
        )}
      </div>
    </div>
  );
};

export default YoutubeChaptersGenerator;
