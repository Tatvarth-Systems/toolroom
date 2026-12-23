"use client";

import { InlineText } from "@/tools/text/_kit/inline-text";

import { safeName } from "./file-name";

/** Small box for the name of the new file, without its extension. */
export const FileNameField = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) => (
  <InlineText
    label="File name"
    value={value}
    onChange={onChange}
    className="w-52 font-sans text-sm"
  />
);

/** Turns what was typed into a full file name. */
export const pdfName = (typed: string, fallback: string): string =>
  `${safeName(typed.replace(/\.pdf$/i, "")) || fallback}.pdf`;
