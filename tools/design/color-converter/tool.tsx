"use client";

import { useState } from "react";
import { Pipette } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import {
  contrastRatio,
  formatRatio,
  parseColor,
  readableOn,
  toHex,
  type Color,
} from "@/lib/color";
import { useHydrated } from "@/lib/use-hydrated";
import { ValueList } from "@/tools/developer/_kit/value-list";

import { Slider } from "../_kit/slider";
import { describeColor } from "./logic";

const START = "#ea580c";
const EXAMPLES = ["tomato", "hsl(172 66% 40%)", "oklch(0.55 0.2 290)"];
const WHITE: Color = { r: 1, g: 1, b: 1, alpha: 1 };
const BLACK: Color = { r: 0, g: 0, b: 0, alpha: 1 };

/** The browser's screen color picker, which TypeScript doesn't know yet and only some browsers have. */
type EyeDropperWindow = Window & {
  EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
};

/** Converts a color between HEX, RGB, HSL, OKLCH and other formats. */
const ColorConverter = () => {
  const [text, setText] = useState(START);
  // The last readable color stays on screen while the next one is being typed.
  const [color, setColor] = useState<Color>(() => parseColor(START)!);
  const hydrated = useHydrated();
  const canPick = hydrated && "EyeDropper" in window;
  const invalid = text.trim() !== "" && !parseColor(text);
  const solid = { ...color, alpha: 1 };

  /** Takes typed or pasted text and follows it once it is a color. */
  const type = (next: string) => {
    setText(next);
    const parsed = parseColor(next);
    if (parsed) setColor(parsed);
  };

  /** Lets the visitor pick a color anywhere on the screen. */
  const pickFromScreen = async () => {
    const { EyeDropper } = window as EyeDropperWindow;
    // Pressing Esc rejects the promise, which only means that nothing was picked.
    const picked = await new EyeDropper!().open().catch(() => undefined);
    if (picked) type(picked.sRGBHex);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-8">
      <div className="space-y-5">
        <TextField
          label="Color"
          value={text}
          onChange={type}
          autoCapitalize="none"
          spellCheck={false}
          error={
            invalid
              ? "This isn't a color yet. Try #1d4ed8, rgb(29 78 216) or a name such as teal."
              : undefined
          }
          hint="HEX, RGB, HSL, HSV, HWB, OKLCH, CMYK or a CSS name"
        />
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <Button
              key={example}
              variant="ghost"
              size="sm"
              onClick={() => type(example)}
            >
              {example}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <input
            type="color"
            aria-label="Open the color picker"
            value={toHex(solid)}
            onChange={(event) => type(event.target.value)}
            className="h-12 w-full cursor-pointer rounded-md border border-border bg-surface p-1"
          />
          {canPick && (
            <Button variant="secondary" onClick={pickFromScreen}>
              <Pipette aria-hidden="true" />
              Pick from screen
            </Button>
          )}
        </div>
        <Slider
          label="Opacity"
          unit="%"
          min={0}
          max={100}
          value={Math.round(color.alpha * 100)}
          onChange={(percent) => {
            const next = { ...color, alpha: percent / 100 };
            setColor(next);
            setText(toHex(next));
          }}
        />
      </div>
      <div className="min-w-0 space-y-4">
        <div className="overflow-hidden rounded-card border border-border-strong bg-checker">
          <div
            className="flex min-h-28 items-end p-4"
            style={{ backgroundColor: toHex(color) }}
          >
            {color.alpha > 0.6 && (
              <span
                className="font-mono text-lg font-semibold"
                style={{ color: readableOn(solid) }}
              >
                {toHex(color)}
              </span>
            )}
          </div>
        </div>
        <ValueList items={describeColor(color)} />
        <p className="text-sm text-muted">
          Contrast as a solid color: {formatRatio(contrastRatio(solid, WHITE))}{" "}
          with white, {formatRatio(contrastRatio(solid, BLACK))} with black.
          Body text needs at least 4.5:1.
        </p>
      </div>
    </div>
  );
};

export default ColorConverter;
