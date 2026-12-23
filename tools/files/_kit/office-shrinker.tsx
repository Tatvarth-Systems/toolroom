"use client";

import { useMemo, useState } from "react";
import { Minimize2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { downloadBlob } from "@/lib/download";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes, formatCount } from "@/tools/data/_table/format";
import { ChoiceCards } from "@/tools/pdf/_kit/choice-cards";

import { amountOf } from "./amount";
import { Failures } from "./failures";
import { FolderDrop } from "./folder-drop";
import { GatheredFiles } from "./gathered-files";
import { MadeFiles } from "./made-files";
import { makeOfficeSample } from "./office-sample-file";
import { Progress } from "./progress";
import { SampleButton } from "./sample-button";
import { SHARES, type Level, type ShrinkResult } from "./shrink-plan";
import { useFiles } from "./use-files";
import { useJob } from "./use-job";

const LEVELS: readonly { value: Level; label: string; hint: string }[] = [
  {
    value: "print",
    label: "For printing",
    hint: "220 pixels per inch. Sharp on paper.",
  },
  {
    value: "screen",
    label: "For screens",
    hint: "150 pixels per inch. Good on a projector and at home.",
  },
  {
    value: "email",
    label: "Smallest",
    hint: "96 pixels per inch. For sending, a little soft when enlarged.",
  },
];

/** Says what came out for one file, and what still takes space in it. */
const Outcome = ({ result }: { result: ShrinkResult }) => {
  const { name, before, data, changed, pictures, shares, signed } = result;
  const saved = 1 - data.size / before;
  const media = shares.videos + shares.sounds;
  return (
    <li className="space-y-3 rounded-lg border border-border p-4 text-sm">
      <div>
        <p className="font-medium break-all">{name}</p>
        <p className="text-muted">
          {data.size < before
            ? `${formatBytes(before)} before, ${formatBytes(data.size)} now: ${Math.max(1, Math.round(saved * 100))}% smaller. ${formatCount(changed)} of ${amountOf(pictures, "picture")} changed.`
            : `${formatBytes(before)}. It can't be made smaller this way, so this is your original.`}
        </p>
      </div>
      <dl className="divide-y divide-border">
        {SHARES.filter(({ share }) => shares[share] > 0).map(
          ({ share, label }) => (
            <div key={share} className="flex justify-between gap-3 py-1">
              <dt className="text-muted">{label}</dt>
              <dd className="tabular-nums">{formatBytes(shares[share])}</dd>
            </div>
          ),
        )}
      </dl>
      {media > data.size / 4 && (
        <p>
          Most of what is left are videos or sounds, which stay as they are.
          Compress Media in PowerPoint, under File and Info, makes them smaller.
        </p>
      )}
      {signed && (
        <p className="text-warning">
          The original has a digital signature. This copy has none, because any
          change ends it.
        </p>
      )}
    </li>
  );
};

/** Makes Word or PowerPoint files smaller by their pictures. The two tools differ only in words. */
export const OfficeShrinker = ({
  kind,
  accept,
  title,
}: {
  kind: "word" | "powerpoint";
  accept: string;
  title: string;
}) => {
  const state = useFiles();
  const { files } = state;
  const [level, setLevel] = useState<Level>("screen");
  const [cut, setCut] = useState(false);
  const { run, cancel, read } = useJob("shrink");
  const input = useMemo(
    () =>
      files.length
        ? { files: files.map(({ file }) => file), level, cut }
        : null,
    [files, level, cut],
  );
  const { busy, progress, output, error } = read(input);

  /** Makes the files smaller and saves the result when there is only one. */
  const start = async () => {
    if (!input) return;
    const result = await run(input);
    if (result?.made.length === 1 && isSmaller(result.made[0]))
      downloadBlob(result.made[0].data, result.made[0].name);
  };
  const smaller = output?.made.filter(isSmaller) ?? [];

  return (
    <div className="space-y-5">
      <FolderDrop
        folders={false}
        office
        accept={accept}
        onFiles={state.add}
        title={state.empty ? title : "Drop more files"}
        hint="Everything happens on your device. Your original stays as it is."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && (
          <SampleButton
            onClick={() => void makeOfficeSample(kind).then(state.add)}
          />
        )}
      </FolderDrop>
      {!state.empty && (
        <>
          <GatheredFiles state={state} />
          <ChoiceCards
            label="How sharp should pictures stay?"
            value={level}
            options={LEVELS}
            onChange={setLevel}
          />
          <div>
            <Checkbox
              label="Also delete the hidden parts of cropped pictures"
              checked={cut}
              onChange={() => setCut(!cut)}
            />
            <p className="mt-1 text-xs text-muted">
              Makes the file smaller, and nobody can bring those parts back. You
              can&apos;t undo a crop in the copy either.
            </p>
          </div>
          {busy ? (
            <Progress
              label="Making pictures smaller"
              progress={progress}
              onCancel={cancel}
            />
          ) : (
            <Button size="lg" disabled={!input} onClick={() => void start()}>
              <Minimize2 aria-hidden="true" />
              Make smaller
            </Button>
          )}
          {error && <StatusLine error={error} />}
          {output && <Failures items={output.failed} />}
          {smaller.length > 0 && (
            <MadeFiles
              files={smaller}
              saved={output?.made.length === 1}
              summary="Look through the copy before you delete the original."
            />
          )}
          {output && output.made.length > 0 && (
            <ul className="space-y-3" aria-label="Results">
              {output.made.map((result) => (
                <Outcome key={result.name} result={result} />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
};

/** Tells whether a file could be made smaller. */
const isSmaller = ({ data, before }: ShrinkResult): boolean =>
  data.size < before;
