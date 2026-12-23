"use client";

import { useState } from "react";

import { SelectField } from "@/components/ui/select-field";

import { FittedPicture } from "../_kit/fitted-picture";
import { stemOf } from "../_kit/formats";
import { EXAMS } from "../_kit/photo-rules";
import { RuleNotes } from "../_kit/rule-notes";
import { makeSignatureSample } from "../_kit/sample-id";
import { SinglePicture } from "../_kit/single-picture";
import { sizeText } from "../_kit/target";
import {
  readTarget,
  TargetFields,
  type TargetText,
} from "../_kit/target-fields";

const FORMS = EXAMS.flatMap(({ files, ...form }) =>
  files
    .filter(({ kind }) => kind === "signature")
    .map((file) => ({ ...form, file })),
);

const CHOICES = [
  { value: "own", label: "My own size" },
  ...FORMS.map(({ id, name, file }) => ({
    value: id,
    label: `${name}: ${file.width} × ${file.height}, ${sizeText(file)}`,
  })),
];

/** Signature Resizer: brings a photo of a signature to exact pixels and a range of KB. */
const SignatureResizer = () => {
  const [formId, setFormId] = useState("own");
  const [text, setText] = useState<TargetText>({
    width: "300",
    height: "100",
    least: "10",
    most: "20",
  });
  const form = FORMS.find(({ id }) => id === formId);
  const target = form?.file ?? readTarget(text).target;

  return (
    <div className="space-y-5">
      <SelectField
        label="Size"
        value={formId}
        options={CHOICES}
        onChange={setFormId}
        className="max-w-lg"
      />
      {form ? (
        <RuleNotes asks={form.file.asks} source={form.source} />
      ) : (
        <TargetFields text={text} onChange={setText} />
      )}
      <SinglePicture
        title="Drop a photo or scan of your signature"
        makeSample={makeSignatureSample}
      >
        {(picture, clear) => (
          <FittedPicture
            key={picture.id}
            picture={picture}
            target={target}
            name={form ? "signature" : `${stemOf(picture.file.name)}-resized`}
            isWriting
            onClear={clear}
          />
        )}
      </SinglePicture>
    </div>
  );
};

export default SignatureResizer;
