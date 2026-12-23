"use client";

import { useState, type CSSProperties } from "react";

import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { FileDrop } from "@/tools/data/_table/file-drop";

import { CodeOutput } from "../_kit/code-output";
import { FONT_STACKS, stackOf } from "../_kit/font-stacks";
import { Slider } from "../_kit/slider";
import {
  axisSettings,
  familyList,
  fontFace,
  missingIn,
  textRule,
  type Axis,
  type TextStyle,
} from "./logic";
import { useFonts, type OpenedFont } from "./use-fonts";

type Slot = Omit<TextStyle, "font" | "weight"> & {
  /** A font of the device, or the id of an opened file. */
  choice: string;
  weight: number;
};

const VIEWS = [
  { value: "page", label: "Page" },
  { value: "letters", label: "Letters" },
  { value: "sizes", label: "Sizes" },
] as const;

const SLOTS = [
  { value: "heading", label: "Heading" },
  { value: "body", label: "Body text" },
] as const;

type SlotName = (typeof SLOTS)[number]["value"];

const LETTERS = [
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "abcdefghijklmnopqrstuvwxyz",
  "0123456789",
  "ÀÁÂÃÄÅÆÇÈÉÊËÑÖØŒÜŠŽß",
  "àáâãäåæçèéêëñöøœüšžı",
  "₹$€£¥%&@#*!?.,:;“”‘’–—()[]{}/+=×÷",
];

const LOOKALIKES = "Il1| O0o rn m cl d 5S 8B 2Z";

const WATERFALL = [12, 14, 16, 20, 28, 40, 56, 80];

/** Stands in for the axes of a file that can't be read, since it may hold several weights. */
const MAYBE_WEIGHT: Axis = {
  tag: "wght",
  name: "Weight",
  min: 100,
  start: 400,
  max: 900,
};

/** Returns the axes that can be adjusted for an opened font. */
const axesOf = (font: OpenedFont): readonly Axis[] =>
  font.info ? font.info.axes : [MAYBE_WEIGHT];

/** Shows a heading and body font together, from files on the device or from its own fonts. */
const FontPreviewer = () => {
  const { fonts, failed, open } = useFonts();
  const [slots, setSlots] = useState<Record<SlotName, Slot>>({
    heading: {
      choice: "georgia",
      size: 44,
      lineHeight: 1.15,
      spacing: -0.01,
      weight: 700,
      axes: {},
    },
    body: {
      choice: "system",
      size: 17,
      lineHeight: 1.6,
      spacing: 0,
      weight: 400,
      axes: {},
    },
  });
  const [active, setActive] = useState<SlotName>("heading");
  const [view, setView] = useState<"page" | "letters" | "sizes">("page");
  const [title, setTitle] = useState("A garden on the seventh floor");
  const [body, setBody] = useState(
    "It began with three pots of basil on a windowsill. Ten years later, tomatoes climb the railings, bees visit from the park, and the neighbors come up on Fridays with bread and cheese. “You don’t need land,” she says. “You need a bucket, some sun and the will to water it.” The whole thing cost ₹4,250 in its first year.",
  );
  const [ink, setInk] = useState("#1c1917");
  const [paper, setPaper] = useState("#fffdf8");

  const slot = slots[active];

  /** Finds the opened file behind a choice, if it is one. */
  const fileOf = (choice: string) => fonts.find(({ id }) => id === choice);

  /** Changes part of the slot being edited. */
  const change = (part: Partial<Slot>) =>
    setSlots({ ...slots, [active]: { ...slot, ...part } });

  /** Turns a slot into finished values, for the page or for the code. */
  const styleOf = ({ choice, ...rest }: Slot, forCode: boolean): TextStyle => {
    const font = fileOf(choice);
    if (!font) return { ...rest, font: stackOf(choice), axes: {} };
    return {
      ...rest,
      font: forCode ? familyList(font.family) : `"${font.id}", sans-serif`,
      // Without this, browsers would thicken a font that has only one weight.
      weight: 400,
    };
  };

  /** Returns the style of a slot for the preview. */
  const look = (name: SlotName, size?: number): CSSProperties => {
    const style = styleOf(slots[name], false);
    return {
      fontFamily: style.font,
      fontSize: size ?? style.size,
      lineHeight: style.lineHeight,
      letterSpacing: `${style.spacing}em`,
      fontWeight: style.axes.wght ?? style.weight,
      fontVariationSettings: axisSettings(style.axes) || undefined,
    };
  };

  /** Opens files and puts them to use right away. */
  const add = async (files: File[]) => {
    const isFirst = !fonts.length;
    const [first, second] = await open(files);
    if (!first) return;
    setSlots((old) => ({
      heading: { ...old.heading, choice: first.id, axes: {} },
      body:
        second || isFirst
          ? { ...old.body, choice: (second ?? first).id, axes: {} }
          : old.body,
    }));
  };

  const used = SLOTS.map(({ value }) => fileOf(slots[value].choice));
  const activeFont = fileOf(slot.choice);
  const options = [
    ...fonts.map(({ id, family }) => ({ value: id, label: family })),
    ...FONT_STACKS,
  ];
  const code = [
    ...[...new Set(used)].flatMap((font) =>
      font
        ? fontFace({
            ...font,
            axes:
              font.info?.axes ??
              (SLOTS.some(
                ({ value }) =>
                  slots[value].choice === font.id && slots[value].axes.wght,
              )
                ? [MAYBE_WEIGHT]
                : []),
          })
        : [],
    ),
    textRule("body", styleOf(slots.body, true)),
    textRule("h1", styleOf(slots.heading, true)),
  ].join("\n\n");

  return (
    <div className="space-y-6">
      <FileDrop
        accept=".ttf,.otf,.woff,.woff2"
        multiple
        onFiles={(files) => void add(files)}
        title={fonts.length ? "Drop more fonts" : "Drop font files here"}
        hint="TTF, OTF, WOFF or WOFF2. They stay on this device and are not installed."
        className="py-6"
      />
      {failed.length > 0 && (
        <p role="alert" className="text-sm text-danger">
          {`Couldn’t open ${failed.join(", ")}. Collections (.ttc) and damaged files don’t work in browsers.`}
        </p>
      )}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            label="Preview"
            options={VIEWS}
            value={view}
            onChange={setView}
          />
          {view !== "page" && (
            <p className="text-sm text-muted">
              {active === "heading" ? "Heading font" : "Body font"}
            </p>
          )}
        </div>
        <div
          className="overflow-hidden rounded-card border border-border-strong p-6 wrap-break-word sm:p-10"
          style={{ backgroundColor: paper, color: ink }}
        >
          {view === "page" && (
            <div className="max-w-[65ch] space-y-5">
              <p style={look("heading")}>{title || "Heading"}</p>
              <p className="whitespace-pre-line" style={look("body")}>
                {body}
              </p>
            </div>
          )}
          {view === "letters" && (
            <div className="space-y-4">
              {LETTERS.map((row) => (
                <p key={row} style={look(active, 28)}>
                  {row}
                </p>
              ))}
              <p className="border-t border-current/20 pt-4 text-sm">
                Easy to mix up?
              </p>
              <p style={look(active, 28)}>{LOOKALIKES}</p>
            </div>
          )}
          {view === "sizes" && (
            <ul className="space-y-3">
              {WATERFALL.map((size) => (
                <li key={size} className="flex items-baseline gap-4">
                  <span className="w-8 shrink-0 text-xs tabular-nums opacity-70">
                    {size}
                  </span>
                  <span className="min-w-0 truncate" style={look(active, size)}>
                    {title || "Heading"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {[...new Set(used)].map((font) => {
          const missing =
            font?.info &&
            missingIn(LETTERS.join("") + title + body, font.info.has);
          return (
            font && (
              <p key={font.id} role="status" className="text-sm text-muted">
                <span className="font-medium text-foreground">
                  {font.family}:
                </span>{" "}
                {font.info
                  ? `${font.info.glyphs.toLocaleString("en-US")} shapes. ${
                      missing?.length
                        ? `Not in this font, so another one steps in: ${missing.join(" ")}`
                        : "Has every character shown here."
                    }`
                  : "This file is too tightly packed to list its contents, but it displays normally."}
              </p>
            )
          );
        })}
      </div>
      <div className="space-y-5 rounded-lg border border-border p-4">
        <SegmentedControl
          label="Text to adjust"
          options={SLOTS}
          value={active}
          onChange={setActive}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            label="Font"
            options={options}
            value={slot.choice}
            onChange={(choice) => change({ choice, axes: {} })}
          />
          <Slider
            label="Size"
            unit="px"
            min={10}
            max={120}
            value={slot.size}
            onChange={(size) => change({ size })}
          />
          <Slider
            label="Line height"
            min={0.8}
            max={2.4}
            step={0.05}
            value={slot.lineHeight}
            onChange={(lineHeight) => change({ lineHeight })}
          />
          <Slider
            label="Letter spacing"
            unit="em"
            min={-0.1}
            max={0.3}
            step={0.01}
            value={slot.spacing}
            onChange={(spacing) => change({ spacing })}
          />
          {activeFont ? (
            axesOf(activeFont).map(({ tag, name, min, max, start }) => (
              <Slider
                key={tag}
                label={
                  activeFont.info ? name : `${name}, if the file holds several`
                }
                min={min}
                max={max}
                step={max - min > 20 ? 1 : 0.01}
                value={slot.axes[tag] ?? start}
                onChange={(value) =>
                  change({ axes: { ...slot.axes, [tag]: value } })
                }
              />
            ))
          ) : (
            <Slider
              label="Weight"
              min={100}
              max={900}
              step={100}
              value={slot.weight}
              onChange={(weight) => change({ weight })}
            />
          )}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Heading text"
          value={title}
          onChange={setTitle}
          maxLength={200}
          className="sm:col-span-2"
        />
        <TextField
          label="Body text"
          rows={4}
          value={body}
          onChange={setBody}
          maxLength={5000}
          className="sm:col-span-2"
        />
        <ColorField label="Text color" value={ink} onChange={setInk} />
        <ColorField label="Background" value={paper} onChange={setPaper} />
      </div>
      <CodeOutput label="CSS" code={code} />
    </div>
  );
};

export default FontPreviewer;
