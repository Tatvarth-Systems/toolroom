"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { ColorField } from "@/components/ui/color-field";
import { TextField } from "@/components/ui/text-field";
import {
  contrastRatio,
  formatRatio,
  parseColor,
  readableOn,
} from "@/lib/color";

import { ColorExport } from "../_kit/color-export";
import { tokenName } from "../_kit/export-colors";
import { buildScale } from "./logic";

/** Turns one brand color into eleven shades from 50 to 950. */
const ColorScaleGenerator = () => {
  const [base, setBase] = useState("#7c3aed");
  const [name, setName] = useState("brand");
  const scale = buildScale(base);
  /** Finds the shade with a given name. */
  const shade = (step: string) =>
    scale.find((entry) => entry.name === step)!.hex;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:max-w-lg sm:grid-cols-2">
        <ColorField label="Brand color" value={base} onChange={setBase} />
        <TextField
          label="Name"
          value={name}
          onChange={setName}
          autoCapitalize="none"
          spellCheck={false}
          maxLength={30}
          hint={`Used in the code: ${tokenName(name)}-500`}
        />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
        <ol className="overflow-hidden rounded-card border border-border-strong">
          {scale.map(({ name: step, hex, isBase }) => {
            const color = parseColor(hex)!;
            const readable = readableOn(color);
            return (
              <li
                key={step}
                className="flex items-center gap-3 px-4 py-2 text-sm"
                style={{ backgroundColor: hex, color: readable }}
              >
                <span className="w-9 font-semibold tabular-nums">{step}</span>
                <span className="font-mono">{hex}</span>
                {isBase && <Badge>Your color</Badge>}
                <span className="ml-auto text-right tabular-nums">
                  {formatRatio(contrastRatio(color, parseColor(readable)!))}
                  <span className="max-sm:hidden">
                    {readable === "#ffffff" ? " with white" : " with black"}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
        <div
          className="flex flex-col justify-center gap-4 rounded-card border border-border-strong p-5"
          style={{ backgroundColor: shade("50"), color: shade("900") }}
        >
          <p className="text-xs font-semibold" style={{ color: shade("700") }}>
            How it looks together
          </p>
          <p className="text-xl font-semibold">Your order is on its way</p>
          <p className="text-sm" style={{ color: shade("800") }}>
            Shade 50 behind the card, 200 for the border, 700 for the button and
            900 for the heading.
          </p>
          <span
            className="self-start rounded-md px-4 py-2 text-sm font-medium"
            style={{
              backgroundColor: shade("700"),
              color: readableOn(parseColor(shade("700"))!),
            }}
          >
            Track parcel
          </span>
          <span
            className="border-t pt-3 text-xs"
            style={{ borderColor: shade("200"), color: shade("700") }}
          >
            Arrives on Friday
          </span>
        </div>
      </div>
      <ColorExport family={tokenName(name)} colors={scale} />
    </div>
  );
};

export default ColorScaleGenerator;
