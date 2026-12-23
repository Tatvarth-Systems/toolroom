"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import { CutWorkspace } from "../_kit/cut-workspace";
import { ENGINE_SIZE, loadEngine, type Engine } from "../_kit/engine";
import type { Matte } from "../_kit/person";
import { PictureDrop } from "../_kit/picture-drop";
import { runJob } from "../_kit/run-job";
import { makePortraitSample } from "../_kit/sample-id";
import { isOpen, usePictures, type Entry } from "../_kit/use-pictures";

type Found = { matte?: Matte; error?: string };

/** Finds the people in each picture, one picture after another. */
const usePeople = (
  entries: readonly Entry[],
  engine?: Engine,
): ReadonlyMap<number, Found> => {
  const [found, setFound] = useState<ReadonlyMap<number, Found>>(new Map());
  const next = entries.filter(isOpen).find(({ id }) => !found.has(id));
  const [id, file, page] = [next?.id, next?.file, next?.page];
  useEffect(() => {
    if (!engine || id === undefined || !file) return;
    const control = new AbortController();
    /** Looks at one picture and keeps the result. */
    const work = async () => {
      const result = await runJob(
        "person",
        { file, page, engine },
        control.signal,
      )
        .then((matte): Found => ({ matte }))
        .catch((problem: Error): Found => ({ error: problem.message }));
      if (!control.signal.aborted)
        setFound((all) => new Map(all).set(id, result));
    };
    void work();
    return () => control.abort();
  }, [engine, id, file, page]);
  return found;
};

/** Remove Background: cuts people out of photos. */
const RemoveBackground = () => {
  const pictures = usePictures({ preview: 1600 });
  const [engine, setEngine] = useState<Engine>();
  const [share, setShare] = useState<number>();
  const [error, setError] = useState<string>();
  const [tight, setTight] = useState(10);
  const found = usePeople(pictures.entries, engine);

  /** Loads what is needed, and starts. */
  const start = async () => {
    setError(undefined);
    setShare(0);
    try {
      setEngine(await loadEngine(setShare));
    } catch (problem) {
      setError((problem as Error).message);
    }
    setShare(undefined);
  };

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop photos of people"
        makeSample={makePortraitSample}
      />
    );

  if (!engine)
    return (
      <div className="space-y-4 rounded-lg border border-border p-5">
        <p>
          To find people, this page loads a program of {ENGINE_SIZE} once. It
          works on your device, and your photos aren&apos;t sent anywhere.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Button
            size="lg"
            disabled={share !== undefined}
            onClick={() => void start()}
          >
            {share === undefined ? (
              <UserRound aria-hidden="true" />
            ) : (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            )}
            Remove the background
          </Button>
          {share !== undefined && (
            <>
              <progress
                aria-label="Loading"
                value={share}
                max={1}
                className="h-2 w-40 accent-accent"
              />
              <span className="text-sm text-muted tabular-nums">
                {Math.round(share * 100)}%
              </span>
            </>
          )}
          <Button variant="ghost" className="ml-auto" onClick={pictures.clear}>
            Start over
          </Button>
        </div>
        <StatusLine error={error} />
      </div>
    );

  const problems = new Map(
    [...found].flatMap(([id, { error: problem }]) =>
      problem ? [[id, problem] as const] : [],
    ),
  );
  const isWorking = pictures.entries.some(
    (entry) => !entry.error && !found.has(entry.id),
  );
  return (
    <div className="space-y-5">
      {isWorking && (
        <p role="status" className="flex items-center gap-2 text-sm text-muted">
          <LoaderCircle
            className="size-4 animate-spin text-accent"
            aria-hidden="true"
          />
          Looking for people…
        </p>
      )}
      <CutWorkspace
        pictures={pictures}
        cutFor={({ id }) => {
          const matte = found.get(id)?.matte;
          return matte && { by: "person", matte, tight };
        }}
        problems={problems}
        canBlur
        suffix="cutout"
        zipName="cutouts.zip"
      >
        {() => (
          <div className="max-w-sm">
            <Slider
              label="Cut closer to the person"
              unit="%"
              min={0}
              max={100}
              value={tight}
              onChange={setTight}
            />
          </div>
        )}
      </CutWorkspace>
      <PictureDrop pictures={pictures} title="Add more photos" compact />
    </div>
  );
};

export default RemoveBackground;
