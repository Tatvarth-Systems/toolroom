"use client";

import { useState, type CSSProperties } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { round } from "@/lib/color";

import { CodeOutput } from "../_kit/code-output";
import { FONT_STACKS, stackOf } from "../_kit/font-stacks";
import { Slider } from "../_kit/slider";
import {
  buildScale,
  exportScale,
  FORMATS,
  RATIOS,
  SCREENS,
  type Format,
} from "./logic";

const VIEWS = [
  { value: "steps", label: "All sizes" },
  { value: "page", label: "On a page" },
] as const;

const DEVICES = [
  { value: "size", label: "Desktop" },
  { value: "phone", label: "Phone" },
] as const;

const UNITS = [
  { value: "rem", label: "rem" },
  { value: "px", label: "px" },
] as const;

const RATIO_OPTIONS = RATIOS.map(({ value, label }) => ({
  value: String(value),
  label: `${value} · ${label}`,
}));

/** Builds a set of font sizes from one size and one ratio. */
const TypeScaleGenerator = () => {
  const [base, setBase] = useState(16);
  const [ratio, setRatio] = useState("1.25");
  const [up, setUp] = useState(5);
  const [down, setDown] = useState(2);
  const [whole, setWhole] = useState(false);
  const [fluid, setFluid] = useState(true);
  const [phoneBase, setPhoneBase] = useState(16);
  const [phoneRatio, setPhoneRatio] = useState("1.2");
  const [view, setView] = useState<"steps" | "page">("steps");
  const [device, setDevice] = useState<"size" | "phone">("size");
  const [headingFont, setHeadingFont] = useState("georgia");
  const [bodyFont, setBodyFont] = useState("system");
  const [text, setText] = useState("Fresh bread from seven");
  const [format, setFormat] = useState<Format>("css");
  const [unit, setUnit] = useState<"rem" | "px">("rem");

  const steps = buildScale({
    base,
    ratio: Number(ratio),
    up,
    down,
    whole,
    phone: fluid ? { base: phoneBase, ratio: Number(phoneRatio) } : undefined,
  });
  const shown = fluid ? device : "size";

  /** Styles text with the step closest to the one asked for. */
  const look = (index: number): CSSProperties => {
    const step = steps[up - Math.max(-down, Math.min(up, index))];
    return {
      fontSize: step[shown],
      lineHeight: step.lineHeight,
      fontFamily: stackOf(index > 0 ? headingFont : bodyFont),
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <SegmentedControl
          label="Preview"
          options={VIEWS}
          value={view}
          onChange={setView}
        />
        {fluid && (
          <SegmentedControl
            label="Screen"
            options={DEVICES}
            value={device}
            onChange={setDevice}
          />
        )}
      </div>
      {view === "steps" ? (
        <ol
          tabIndex={0}
          aria-label="All sizes"
          className="max-h-160 divide-y divide-border overflow-auto rounded-card border border-border-strong bg-surface"
        >
          {steps.map((step) => (
            <li
              key={step.name}
              className="flex items-center gap-4 px-4 py-2 sm:gap-6"
            >
              <span className="w-20 shrink-0 text-xs text-muted tabular-nums">
                <span className="block font-medium text-foreground">
                  {step.name}
                </span>
                {step[shown]}px
                <span className="block">{round(step[shown] / 16, 3)}rem</span>
              </span>
              <span
                className="min-w-0 truncate"
                style={look(step.index)}
                aria-hidden={step.index !== 0}
              >
                {text || "Text"}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <div
          className="space-y-4 overflow-hidden rounded-card border border-border-strong bg-surface p-6 wrap-break-word"
          style={{ maxWidth: shown === "phone" ? 360 : undefined }}
        >
          <p className="text-muted" style={look(-1)}>
            Open Tuesday to Sunday
          </p>
          <p className="font-bold" style={look(4)}>
            {text || "Text"}
          </p>
          <p style={look(1)}>
            Our bakery sits on a quiet corner behind the station, and the oven
            has not gone cold in thirty years.
          </p>
          <p className="font-bold" style={look(2)}>
            How we bake
          </p>
          <p className="max-w-[65ch]" style={look(0)}>
            The dough rests for a full day before it goes into the oven. That
            takes patience, but it gives the crust its color and the bread a
            flavor that lasts until the weekend. We use four ingredients: flour,
            water, salt and time.
          </p>
          <p className="text-muted" style={look(-2)}>
            Contains wheat. Baked where nuts are handled.
          </p>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Slider
          label="Body text"
          unit="px"
          min={12}
          max={24}
          value={base}
          onChange={setBase}
        />
        <SelectField
          label="Ratio"
          options={RATIO_OPTIONS}
          value={ratio}
          onChange={setRatio}
        />
        <Slider
          label="Larger sizes"
          min={1}
          max={8}
          value={up}
          onChange={setUp}
        />
        <Slider
          label="Smaller sizes"
          min={0}
          max={3}
          value={down}
          onChange={setDown}
        />
      </div>
      <div className="space-y-5 rounded-lg border border-border p-4">
        <Checkbox
          label="Use a calmer scale on phones"
          checked={fluid}
          onChange={(event) => setFluid(event.target.checked)}
        />
        {fluid && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <Slider
                label="Body text on phones"
                unit="px"
                min={12}
                max={24}
                value={phoneBase}
                onChange={setPhoneBase}
              />
              <SelectField
                label="Ratio on phones"
                options={RATIO_OPTIONS}
                value={phoneRatio}
                onChange={setPhoneRatio}
              />
            </div>
            <p className="text-sm text-muted">
              Sizes grow smoothly between screens {SCREENS.minScreen}px and{" "}
              {SCREENS.maxScreen}px wide.
            </p>
          </>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <SelectField
          label="Heading font"
          options={FONT_STACKS}
          value={headingFont}
          onChange={setHeadingFont}
        />
        <SelectField
          label="Body font"
          options={FONT_STACKS}
          value={bodyFont}
          onChange={setBodyFont}
        />
        <TextField
          label="Sample text"
          value={text}
          onChange={setText}
          maxLength={80}
        />
      </div>
      <div className="flex flex-wrap items-end gap-5">
        <SelectField
          label="Code format"
          options={FORMATS}
          value={format}
          onChange={(value) => setFormat(value as Format)}
          className="w-48"
        />
        <SegmentedControl
          label="Unit"
          options={UNITS}
          value={unit}
          onChange={setUnit}
        />
        <Checkbox
          label="Round to whole pixels"
          checked={whole}
          onChange={(event) => setWhole(event.target.checked)}
          className="h-10"
        />
      </div>
      <CodeOutput
        label={FORMATS.find(({ value }) => value === format)!.label}
        code={exportScale(steps, format, unit)}
      />
    </div>
  );
};

export default TypeScaleGenerator;
