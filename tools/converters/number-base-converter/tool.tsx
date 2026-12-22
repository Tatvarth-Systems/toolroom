"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { ValueList } from "@/tools/developer/_kit/value-list";

import {
  describeDigits,
  fitsWidth,
  flipBit,
  formatNumber,
  parseNumber,
  readBits,
  smallestWidth,
  toBits,
  WIDTHS,
  type Width,
} from "./logic";

const NAMES: Record<number, string> = {
  2: "Binary (2)",
  8: "Octal (8)",
  10: "Decimal (10)",
  16: "Hex (16)",
};
const MAIN_BASES = [10, 16, 2, 8];
/** Every base, with the everyday ones first. */
const BASE_OPTIONS = [
  ...MAIN_BASES,
  ...Array.from({ length: 35 }, (_, index) => index + 2).filter(
    (base) => !MAIN_BASES.includes(base),
  ),
].map((base) => ({
  value: String(base),
  label: NAMES[base] ?? `Base ${base}`,
}));

const WIDTH_OPTIONS = [
  { value: "auto", label: "Auto" },
  ...WIDTHS.map((width) => ({ value: String(width), label: String(width) })),
];

/** Row of bits that can be clicked to flip, split into bytes. */
const BitGrid = ({
  bits,
  onFlip,
}: {
  bits: string;
  onFlip: (index: number) => void;
}) => (
  <div className="flex flex-wrap gap-x-3 gap-y-2">
    {(bits.match(/.{8}/g) ?? []).map((byte, byteIndex) => (
      <div key={byteIndex} className="flex">
        {[...byte].map((bit, bitIndex) => {
          const index = byteIndex * 8 + bitIndex;
          return (
            <button
              key={index}
              type="button"
              aria-label={`Bit ${bits.length - 1 - index}`}
              aria-pressed={bit === "1"}
              onClick={() => onFlip(index)}
              className={cn(
                "-ml-px size-8 cursor-pointer border border-border font-mono text-sm first:rounded-l-md last:rounded-r-md hover:border-border-strong",
                bit === "1"
                  ? "bg-accent-soft font-semibold text-accent"
                  : "bg-surface text-muted",
              )}
            >
              {bit}
            </button>
          );
        })}
      </div>
    ))}
  </div>
);

/** Number base converter for bases 2 to 36, with a clickable view of the stored bits. */
const NumberBaseConverter = () => {
  const [input, setInput] = useState("1000");
  const [base, setBase] = useState("10");
  const [otherBase, setOtherBase] = useState("36");
  const [grouped, setGrouped] = useState(true);
  const [widthChoice, setWidthChoice] = useState("auto");

  const result = useMemo(() => parseNumber(input, Number(base)), [input, base]);
  const value = result.ok ? result.value.value : undefined;
  const width =
    widthChoice === "auto" && value !== undefined
      ? smallestWidth(value)
      : ((Number(widthChoice) || 8) as Width);
  const fits = value !== undefined && fitsWidth(value, width);
  const bits = value !== undefined && fits ? toBits(value, width) : "";
  const stored = bits ? readBits(bits) : undefined;

  /** Flips one stored bit and writes the new number back into the input. */
  const flip = (index: number) => {
    if (!result.ok) return;
    const next = readBits(flipBit(bits, index));
    const signed = result.value.value < BigInt(0);
    setInput(
      formatNumber(
        signed ? next.signed : next.unsigned,
        result.value.base,
        false,
      ),
    );
    // A typed prefix such as 0x is gone now, so the menu has to carry the base.
    setBase(String(result.value.base));
    setWidthChoice(String(width));
  };

  return (
    <div className="space-y-5">
      <OptionBar>
        <InlineSelect
          label="From"
          value={base}
          options={BASE_OPTIONS}
          onChange={setBase}
        />
        <InlineSelect
          label="Also show"
          value={otherBase}
          options={BASE_OPTIONS.filter(
            (option) => !MAIN_BASES.includes(Number(option.value)),
          )}
          onChange={setOtherBase}
        />
        <Checkbox
          label="Group digits"
          checked={grouped}
          onChange={(event) => setGrouped(event.target.checked)}
        />
      </OptionBar>

      <TextField
        label="Number"
        value={input}
        onChange={setInput}
        placeholder="e.g. 255, 0xFF or 0b11111111"
        spellCheck={false}
        autoCapitalize="off"
        error={!input.trim() || result.ok ? undefined : result.error}
        hint={
          result.ok && result.value.base !== Number(base)
            ? `Read as base ${result.value.base} because of its prefix.`
            : `Base ${base} uses ${describeDigits(Number(base))}. Spaces, commas and underscores are ignored.`
        }
      />

      {value !== undefined && (
        <>
          <ValueList
            items={[...MAIN_BASES, Number(otherBase)].map((target) => ({
              label: NAMES[target] ?? `Base ${target}`,
              value: formatNumber(value, target, grouped),
            }))}
          />

          <section className="space-y-3" aria-labelledby="bits">
            <div className="flex flex-wrap items-center gap-3">
              <h3 id="bits" className="font-display text-lg font-semibold">
                In memory
              </h3>
              <SegmentedControl
                label="Bits"
                options={WIDTH_OPTIONS}
                value={widthChoice}
                onChange={setWidthChoice}
              />
            </div>
            {stored ? (
              <>
                <BitGrid bits={bits} onFlip={flip} />
                <p className="text-sm text-muted">
                  Click a bit to flip it. These {width} bits mean{" "}
                  <span className="font-medium text-foreground">
                    {formatNumber(stored.unsigned, 10, true)}
                  </span>{" "}
                  unsigned and{" "}
                  <span className="font-medium text-foreground">
                    {formatNumber(stored.signed, 10, true)}
                  </span>{" "}
                  signed.
                </p>
              </>
            ) : (
              <p className="text-sm text-warning">
                This number doesn&apos;t fit in {width} bits.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default NumberBaseConverter;
