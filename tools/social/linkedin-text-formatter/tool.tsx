"use client";

import { useState } from "react";
import {
  ArrowRight,
  Bold,
  Check,
  Code,
  Italic,
  List,
  ListOrdered,
  RemoveFormatting,
  Strikethrough,
  Underline,
} from "lucide-react";

import { CopyButton } from "@/components/ui/copy-button";

import { countFor } from "../_kit/count";
import { toggleStyle, toPlain, type LetterStyle } from "../_kit/letter-styles";
import { LimitBar } from "../_kit/limit-bar";
import { FOLDS, textLimit } from "../_kit/platforms";
import { PostPreview } from "../_kit/post-preview";
import {
  linesAt,
  replaceWith,
  wordAt,
  WritingBox,
  type FormatButton,
} from "../_kit/writing-box";
import { toggleList, type ListKind } from "./logic";

/** Makes a button that changes the style of the selected words. */
const styleButton = (
  label: string,
  icon: FormatButton["icon"],
  style: LetterStyle,
): FormatButton => ({
  label,
  icon,
  run: (selection) =>
    replaceWith(wordAt(selection), (part) => toggleStyle(part, style)),
});

/** Makes a button that turns the selected lines into a list. */
const listButton = (
  label: string,
  icon: FormatButton["icon"],
  kind: ListKind,
): FormatButton => ({
  label,
  icon,
  run: (selection) =>
    replaceWith(linesAt(selection), (part) => toggleList(part, kind)),
});

const BUTTONS: readonly FormatButton[] = [
  styleButton("Bold", <Bold />, "bold-sans"),
  styleButton("Italic", <Italic />, "italic-sans"),
  styleButton(
    "Bold and italic",
    <span className="font-serif text-base font-bold italic">B</span>,
    "bold-italic-sans",
  ),
  styleButton("Underline", <Underline />, "underline"),
  styleButton("Strikethrough", <Strikethrough />, "strike"),
  styleButton("Typewriter", <Code />, "mono"),
  listButton("Bullet list", <List />, "bullets"),
  listButton("Numbered list", <ListOrdered />, "numbers"),
  listButton("Arrow list", <ArrowRight />, "arrows"),
  listButton("Check list", <Check />, "checks"),
  {
    label: "Remove formatting",
    icon: <RemoveFormatting />,
    run: ({ text, start, end }) =>
      replaceWith(
        start === end
          ? { text, start: 0, end: text.length }
          : { text, start, end },
        toPlain,
      ),
  },
];

const SAMPLE = `𝗪𝗲 𝗰𝘂𝘁 𝗼𝘂𝗿 𝗺𝗲𝗲𝘁𝗶𝗻𝗴𝘀 𝗶𝗻 𝗵𝗮𝗹𝗳. Here is what replaced them.

• A written update every Monday, five lines at most
• One open call on Wednesday for anything stuck
• Decisions noted where everyone can find them

The hard part was not the tools. It was trusting that people would 𝘳𝘦𝘢𝘥.

What would you drop from your calendar first?`;

/** A writing box for LinkedIn posts with bold, italic and lists. */
const LinkedinTextFormatter = () => {
  const [text, setText] = useState("");
  const { limit, count } = textLimit("linkedin");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <WritingBox
          label="Your post"
          value={text}
          onChange={setText}
          buttons={BUTTONS}
          placeholder="Write your post, select some words and press B…"
          sample={SAMPLE}
          hint="Select words and press a button. Press it again to take the style off."
        />
        <LimitBar
          label="LinkedIn post"
          count={countFor(text, count)}
          limit={limit}
        />
        <CopyButton
          value={text}
          label="Copy for LinkedIn"
          variant="primary"
          size="md"
        />
      </div>
      <PostPreview
        text={text}
        fold={FOLDS.linkedin}
        label="Preview in the feed (approximate)"
      />
    </div>
  );
};

export default LinkedinTextFormatter;
