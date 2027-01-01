"use client";

import { NumberField } from "@/components/ui/number-field";

import { readLimit } from "../compress-image-to-size/logic";
import { ROOMY, type Target } from "./target";
import { readWhole } from "./whole-number";

export type TargetText = {
  width: string;
  height: string;
  least: string;
  most: string;
};

/** Reads typed sizes. Without a complete size there is no target yet. */
export const readTarget = (text: TargetText) => {
  const width = readWhole(text.width, 10, 6000);
  const height = readWhole(text.height, 10, 6000);
  const limit =
    text.most.trim() || text.least.trim()
      ? readLimit(text.most.trim() || String(ROOMY), text.least, "KB")
      : undefined;
  const errors = {
    width: width.error,
    height: height.error,
    least: limit?.errors.least,
    most: limit?.errors.most,
  };
  const target: Target | undefined =
    width.value && height.value && !Object.values(errors).some(Boolean)
      ? {
          width: width.value,
          height: height.value,
          ...(limit && {
            most: Number(text.most.replace(/[\s,]/g, "")) || undefined,
            least: Number(text.least.replace(/[\s,]/g, "")) || undefined,
          }),
        }
      : undefined;
  return { errors, target };
};

/** Boxes for a size of one's own in pixels and KB. */
export const TargetFields = ({
  text,
  onChange,
}: {
  text: TargetText;
  onChange: (text: TargetText) => void;
}) => {
  const { errors } = readTarget(text);
  /** Gives one of the boxes. */
  const field = (
    key: keyof TargetText,
    label: string,
    suffix: string,
    placeholder?: string,
  ) => (
    <NumberField
      label={label}
      suffix={suffix}
      value={text[key]}
      placeholder={placeholder}
      error={errors[key]}
      onChange={(value) => onChange({ ...text, [key]: value })}
    />
  );
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {field("width", "Width", "px")}
      {field("height", "Height", "px")}
      {field("least", "Smallest file", "KB", "None")}
      {field("most", "Largest file", "KB", "None")}
    </div>
  );
};
