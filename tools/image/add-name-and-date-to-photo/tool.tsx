"use client";

import { useState } from "react";
import { Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import { writeDate, type DateStyle } from "../_kit/caption-plan";
import { stemOf } from "../_kit/formats";
import { MadeView } from "../_kit/made-view";
import { makePortraitSample } from "../_kit/sample-id";
import { SinglePicture } from "../_kit/single-picture";
import { useSizeChoice } from "../_kit/size-choice";
import { wholeOf } from "../_kit/size-plan";
import { recipeFor } from "../_kit/target";
import { useJob } from "../_kit/use-job";
import type { OpenPicture } from "../_kit/use-pictures";

const PLACES = [
  { value: "below", label: "Below the photo" },
  { value: "over", label: "Over the lower edge" },
] as const;

const STYLES = [
  { value: "dashes", label: "31-12-2026" },
  { value: "slashes", label: "31/12/2026" },
  { value: "words", label: "31 Dec 2026" },
] as const satisfies readonly { value: DateStyle; label: string }[];

const LABELS = [
  { value: "", label: "Nothing" },
  { value: "Date: ", label: "Date:" },
  { value: "DOP: ", label: "DOP: (date of photo)" },
  { value: "DOB: ", label: "DOB: (date of birth)" },
] as const;

/** Writes on one opened photo. */
const Captioner = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [style, setStyle] = useState<DateStyle>("dashes");
  const [label, setLabel] = useState<(typeof LABELS)[number]["value"]>("");
  const [place, setPlace] = useState<(typeof PLACES)[number]["value"]>("below");
  const [share, setShare] = useState(18);
  const { target, isReady, controls } = useSizeChoice();
  const day = writeDate(date, style);
  const lines = [name.trim(), day && `${label}${day}`].filter(Boolean);

  const state = useJob(
    "caption",
    lines.length && isReady
      ? {
          file: picture.file,
          page: picture.page,
          lines,
          place,
          share: share / 100,
          ratio: target && target.width / target.height,
          // Without a crop, the whole picture with its strip is used.
          recipe: target
            ? { ...recipeFor(target, wholeOf(target)), crop: undefined }
            : { format: "jpg", quality: 92 },
        }
      : undefined,
    `${picture.id}`,
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Name"
          value={name}
          onChange={setName}
          maxLength={60}
          spellCheck={false}
        />
        <DateField label="Date" value={date} onChange={setDate} />
      </div>
      <SegmentedControl
        label="Place of the text"
        value={place}
        options={PLACES}
        onChange={setPlace}
      />
      <OptionBar>
        <InlineSelect
          label="Date written as"
          value={style}
          options={STYLES}
          onChange={setStyle}
        />
        <InlineSelect
          label="In front of the date"
          value={label}
          options={LABELS}
          onChange={setLabel}
        />
      </OptionBar>
      <div className="max-w-sm">
        <Slider
          label="Height of the strip"
          value={share}
          min={8}
          max={35}
          unit="%"
          onChange={setShare}
        />
      </div>
      {controls}
      <MadeView
        state={state}
        name={`${stemOf(picture.file.name)}-with-name`}
        hint={
          lines.length
            ? isReady
              ? undefined
              : "Enter width and height first."
            : "Type a name or choose a date."
        }
      />
      <Button variant="ghost" onClick={clear}>
        <Eraser aria-hidden="true" />
        Another picture
      </Button>
    </div>
  );
};

/** Add Name and Date to Photo: writes both on a white strip under an ID photo. */
const AddNameAndDateToPhoto = () => (
  <SinglePicture title="Drop your photo" makeSample={makePortraitSample}>
    {(picture, clear) => (
      <Captioner key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default AddNameAndDateToPhoto;
