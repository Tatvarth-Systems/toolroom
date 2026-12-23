"use client";

import { useState } from "react";

import { SelectField } from "@/components/ui/select-field";

import type { Target } from "./target";
import { readTarget, TargetFields, type TargetText } from "./target-fields";

const CHOICES = [
  { value: "same", label: "As large as the photo" },
  { value: "id", label: "35 × 45 mm for print, 413 × 531 pixels" },
  { value: "own", label: "My own size" },
] as const;

type Choice = (typeof CHOICES)[number]["value"];

const ID_PHOTO: Target = { width: 413, height: 531, dpi: 300 };

/** Keeps the size of a new picture: that of the photo, an ID photo, or one that is typed. */
export const useSizeChoice = () => {
  const [choice, setChoice] = useState<Choice>("same");
  const [text, setText] = useState<TargetText>({
    width: "350",
    height: "450",
    least: "",
    most: "50",
  });
  const target =
    choice === "own"
      ? readTarget(text).target
      : choice === "id"
        ? ID_PHOTO
        : undefined;
  return {
    target,
    /** False while a typed size isn't complete. */
    isReady: choice !== "own" || Boolean(target),
    controls: (
      <>
        <SelectField
          label="Size of the new picture"
          value={choice}
          options={CHOICES}
          onChange={(value) => setChoice(value as Choice)}
          className="max-w-md"
        />
        {choice === "own" && <TargetFields text={text} onChange={setText} />}
      </>
    ),
  };
};
