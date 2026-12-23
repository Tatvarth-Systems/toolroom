"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { FittedPicture } from "../_kit/fitted-picture";
import { MadeView } from "../_kit/made-view";
import { PASSPORTS } from "../_kit/photo-rules";
import { RuleNotes } from "../_kit/rule-notes";
import { makePortraitSample } from "../_kit/sample-id";
import { SinglePicture } from "../_kit/single-picture";
import type { Rect, Size } from "../_kit/size-plan";
import { sizeText } from "../_kit/target";
import { useJob } from "../_kit/use-job";
import type { OpenPicture } from "../_kit/use-pictures";
import { readDecimal } from "../_kit/whole-number";
import { headText, printTarget } from "./logic";
import { PAPERS, type Paper } from "./sheet-plan";

const OWN = "own";
const CHOICES = [
  ...PASSPORTS.map(({ id, name, print }) => ({
    value: id,
    label: `${name} (${print.width} × ${print.height} mm)`,
  })),
  { value: OWN, label: "Another size" },
];

const COPIES = [
  { value: "all", label: "As many as fit" },
  ...["1", "2", "4", "6", "8"].map((value) => ({ value, label: value })),
];

/** Fills a sheet of photo paper with the marked photo. */
const PrintSheet = ({
  picture,
  crop,
  photo,
}: {
  picture: OpenPicture;
  crop: Rect;
  photo: Size;
}) => {
  const [paper, setPaper] = useState<Paper>("4x6");
  const [copies, setCopies] = useState("all");
  const state = useJob(
    "sheet",
    {
      file: picture.file,
      page: picture.page,
      crop,
      photo,
      paper,
      copies: copies === "all" ? undefined : Number(copies),
    },
    `${picture.id}`,
  );
  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Paper"
          value={paper}
          options={PAPERS}
          onChange={setPaper}
        />
        <InlineSelect
          label="Copies"
          value={copies}
          options={COPIES}
          onChange={setCopies}
        />
      </OptionBar>
      <MadeView state={state} name="passport-photo-sheet">
        <p className="text-sm text-muted">
          {state.output &&
            (state.output.count
              ? `${pluralize(state.output.count, "photo")} on the sheet. `
              : "This photo is too large for the paper. ")}
          Print at 100% or “actual size”, never “fit to page”. Then measure one
          photo with a ruler before you cut along the lines.
        </p>
      </MadeView>
    </div>
  );
};

/** Passport Photo Maker: cuts a photo to an official size with a guide for the head, as a file and as a sheet to print. */
const PassportPhotoMaker = () => {
  const [id, setId] = useState(PASSPORTS[0].id);
  const [own, setOwn] = useState({ width: "35", height: "45" });
  const [hasSheet, setHasSheet] = useState(false);
  const rule = PASSPORTS.find((one) => one.id === id);
  const width = readDecimal(own.width, 10, 150);
  const height = readDecimal(own.height, 10, 150);
  const print =
    rule?.print ??
    (width.value && height.value
      ? { width: width.value, height: height.value }
      : undefined);
  const target = rule?.digital ?? (print && printTarget(print));
  const head = rule?.head ?? ([0.7, 0.8] as const);

  return (
    <div className="space-y-5">
      <SelectField
        label="Photo for"
        value={id}
        options={CHOICES}
        onChange={setId}
        className="max-w-md"
      />
      {rule ? (
        <RuleNotes
          asks={[
            `${rule.background} background. ${headText(rule)}`,
            `The file gets ${rule.digital.width} × ${rule.digital.height} pixels${sizeText(rule.digital) && ` and ${sizeText(rule.digital)}`}.`,
            ...rule.notes,
          ]}
          source={rule.source}
        />
      ) : (
        <div className="grid max-w-md grid-cols-2 gap-4">
          <NumberField
            label="Width"
            suffix="mm"
            value={own.width}
            error={width.error}
            onChange={(value) => setOwn({ ...own, width: value })}
          />
          <NumberField
            label="Height"
            suffix="mm"
            value={own.height}
            error={height.error}
            onChange={(value) => setOwn({ ...own, height: value })}
          />
        </div>
      )}
      <SinglePicture title="Drop your photo" makeSample={makePortraitSample}>
        {(picture, clear) => (
          <FittedPicture
            key={picture.id}
            picture={picture}
            target={target}
            name="passport-photo"
            head={head}
            onClear={clear}
          >
            {(crop) =>
              print && (
                <>
                  <Checkbox
                    label={`Make a sheet to print, with photos of ${print.width} × ${print.height} mm`}
                    checked={hasSheet}
                    onChange={(event) => setHasSheet(event.target.checked)}
                  />
                  {hasSheet && (
                    <PrintSheet picture={picture} crop={crop} photo={print} />
                  )}
                </>
              )
            }
          </FittedPicture>
        )}
      </SinglePicture>
    </div>
  );
};

export default PassportPhotoMaker;
