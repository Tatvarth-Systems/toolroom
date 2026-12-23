"use client";

import { useState } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";

import { FittedPicture } from "../_kit/fitted-picture";
import { EXAMS, type FileKind, type FileRule } from "../_kit/photo-rules";
import { RuleNotes } from "../_kit/rule-notes";
import { makePortraitSample, makeSignatureSample } from "../_kit/sample-id";
import { SinglePicture } from "../_kit/single-picture";
import { sizeText, type Target } from "../_kit/target";
import {
  readTarget,
  TargetFields,
  type TargetText,
} from "../_kit/target-fields";

const KINDS: Record<FileKind, { label: string; title: string }> = {
  photo: { label: "Photo", title: "Drop your photo" },
  signature: { label: "Signature", title: "Drop a photo of your signature" },
  thumb: { label: "Thumb", title: "Drop a photo of the thumb impression" },
  declaration: {
    label: "Declaration",
    title: "Drop a photo of the handwritten declaration",
  },
};

const OWN = "own";
const CHOICES = [
  ...EXAMS.map(({ id, name }) => ({ value: id, label: name })),
  { value: OWN, label: "Another form: my own sizes" },
];

/** Says in one line what the file will be. */
const describe = (rule: FileRule): string =>
  [
    `${rule.width} × ${rule.height} pixels`,
    `JPG, ${sizeText(rule)}`,
    rule.dpi && `${rule.dpi} DPI`,
  ]
    .filter(Boolean)
    .join(" · ");

/** Exam Photo Resizer: brings photo, signature and other scans to the size an exam form asks for. */
const ExamPhotoResizer = () => {
  const [examId, setExamId] = useState(EXAMS[0].id);
  const [picked, setPicked] = useState<FileKind>("photo");
  const [own, setOwn] = useState<Record<"photo" | "signature", TargetText>>({
    photo: { width: "350", height: "450", least: "20", most: "50" },
    signature: { width: "300", height: "100", least: "10", most: "20" },
  });
  const exam = EXAMS.find(({ id }) => id === examId);
  const kinds: FileKind[] = exam
    ? exam.files.map(({ kind }) => kind)
    : ["photo", "signature"];
  const kind = kinds.includes(picked) ? picked : kinds[0];

  /** Finds the rule for one kind of file, or nothing for sizes of one's own. */
  const ruleOf = (one: FileKind): FileRule | undefined =>
    exam?.files.find((file) => file.kind === one);
  /** Finds what one kind of file has to be. */
  const targetOf = (one: FileKind): Target | undefined =>
    exam
      ? ruleOf(one)
      : one === "photo" || one === "signature"
        ? readTarget(own[one]).target
        : undefined;
  const rule = ruleOf(kind);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <SelectField
          label="Exam or form"
          value={examId}
          options={CHOICES}
          onChange={setExamId}
          className="w-full sm:w-72"
        />
        {kinds.length > 1 && (
          <SegmentedControl
            label="File to make"
            value={kind}
            options={kinds.map((value) => ({
              value,
              label: KINDS[value].label,
            }))}
            onChange={setPicked}
            className="flex-wrap"
          />
        )}
      </div>
      {exam && rule && (
        <>
          <p className="font-medium tabular-nums">
            {KINDS[kind].label}: {describe(rule)}
          </p>
          <RuleNotes
            notice={exam.notice}
            asks={
              rule.isStated
                ? rule.asks
                : [
                    ...rule.asks,
                    "The bulletin names no pixels, so a common size is used.",
                  ]
            }
            source={exam.source}
          />
        </>
      )}
      {!exam && (kind === "photo" || kind === "signature") && (
        <TargetFields
          text={own[kind]}
          onChange={(text) => setOwn({ ...own, [kind]: text })}
        />
      )}
      {kinds.map((one) => {
        const target = targetOf(one);
        return (
          <div key={one} hidden={one !== kind}>
            <SinglePicture
              title={KINDS[one].title}
              paste={one === kind}
              makeSample={
                one === "photo" ? makePortraitSample : makeSignatureSample
              }
            >
              {(picture, clear) => (
                <FittedPicture
                  key={picture.id}
                  picture={picture}
                  target={target}
                  name={one}
                  head={ruleOf(one)?.face}
                  isWriting={one !== "photo"}
                  onClear={clear}
                />
              )}
            </SinglePicture>
          </div>
        );
      })}
    </div>
  );
};

export default ExamPhotoResizer;
