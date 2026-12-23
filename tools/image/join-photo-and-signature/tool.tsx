"use client";

import { useState } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { StatusLine } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import { MadeView } from "../_kit/made-view";
import { PictureDrop } from "../_kit/picture-drop";
import { Thumb } from "../_kit/picture-list";
import { makePortraitSample, makeSignatureSample } from "../_kit/sample-id";
import { useSizeChoice } from "../_kit/size-choice";
import { wholeOf } from "../_kit/size-plan";
import { recipeFor } from "../_kit/target";
import { useJob } from "../_kit/use-job";
import { isOpen, usePictures, type PicturesState } from "../_kit/use-pictures";

const SIDES = [
  { value: "below", label: "Signature below" },
  { value: "beside", label: "Signature beside" },
] as const;

/** Asks for one of the two pictures, or shows the one that was chosen. */
const Slot = ({
  pictures,
  label,
  title,
  makeSample,
}: {
  pictures: PicturesState;
  label: string;
  title: string;
  makeSample: () => Promise<File>;
}) => {
  const [entry] = pictures.entries;
  return (
    <section aria-label={label} className="min-w-0 space-y-2">
      <h2 className="text-sm font-medium">{label}</h2>
      {entry && !entry.error ? (
        <div className="flex items-center gap-3 rounded-lg border border-border p-3">
          {isOpen(entry) && <Thumb picture={entry} />}
          <span className="min-w-0 flex-1 truncate text-sm">
            {isOpen(entry) ? entry.file.name : `Opening ${entry.file.name}…`}
          </span>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Remove ${label.toLowerCase()}`}
            onClick={pictures.clear}
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <>
          <PictureDrop
            pictures={pictures}
            title={title}
            multiple={false}
            makeSample={makeSample}
          />
          {entry?.error && (
            <StatusLine error={`${entry.file.name}: ${entry.error}`} />
          )}
        </>
      )}
    </section>
  );
};

/** Join Photo and Signature: puts both on one white picture for forms with a single upload. */
const JoinPhotoAndSignature = () => {
  const [hasPhoto, setHasPhoto] = useState(false);
  // A pasted picture goes to the first box that is still empty.
  const photos = usePictures({ single: true, paste: !hasPhoto });
  const signs = usePictures({ single: true, paste: hasPhoto });
  if (hasPhoto !== photos.entries.length > 0) setHasPhoto(!hasPhoto);
  const [side, setSide] = useState<(typeof SIDES)[number]["value"]>("below");
  const [shares, setShares] = useState({ below: 28, beside: 100 });
  const [isClean, setIsClean] = useState(true);
  const { target, isReady, controls } = useSizeChoice();
  const [photo] = photos.entries.filter(isOpen);
  const [sign] = signs.entries.filter(isOpen);

  const state = useJob(
    "join",
    photo && sign && isReady
      ? {
          photo: { file: photo.file, page: photo.page },
          sign: { file: sign.file, page: sign.page },
          ink: isClean ? { strength: 60, color: "#000000" } : undefined,
          side,
          share: shares[side] / 100,
          recipe: target
            ? { ...recipeFor(target, wholeOf(target), true), crop: undefined }
            : { format: "jpg", quality: 92 },
        }
      : undefined,
    `${photo?.id} ${sign?.id}`,
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Slot
          pictures={photos}
          label="Photo"
          title="Drop your photo"
          makeSample={makePortraitSample}
        />
        <Slot
          pictures={signs}
          label="Signature"
          title="Drop your signature"
          makeSample={makeSignatureSample}
        />
      </div>
      {photo && sign && (
        <>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <SegmentedControl
              label="Place of the signature"
              value={side}
              options={SIDES}
              onChange={setSide}
            />
            <Checkbox
              label="Turn gray paper white and the ink black"
              checked={isClean}
              onChange={(event) => setIsClean(event.target.checked)}
            />
          </div>
          <div className="max-w-sm">
            <Slider
              label="Room for the signature"
              value={shares[side]}
              min={10}
              max={150}
              unit="%"
              onChange={(share) => setShares({ ...shares, [side]: share })}
            />
          </div>
          {controls}
          <MadeView
            state={state}
            name="photo-and-signature"
            hint={isReady ? undefined : "Enter width and height first."}
          />
        </>
      )}
    </div>
  );
};

export default JoinPhotoAndSignature;
