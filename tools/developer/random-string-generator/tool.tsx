"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { useHydrated } from "@/lib/use-hydrated";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { formatCount } from "@/tools/data/_table/format";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import { WholeNumberInput } from "../_kit/whole-number-input";
import {
  buildAlphabet,
  describeStrength,
  entropyBits,
  generateKeys,
  generateStrings,
  MAX_COUNT,
  MAX_LENGTH,
  type CharacterSet,
  type KeyFormat,
} from "./logic";

const MODES = [
  { value: "string", label: "Random string" },
  { value: "key", label: "Secret key" },
] as const;

const SETS = [
  { value: "upper", label: "A–Z" },
  { value: "lower", label: "a–z" },
  { value: "digits", label: "0–9" },
  { value: "symbols", label: "Symbols" },
] as const satisfies readonly { value: CharacterSet; label: string }[];

const KEY_SIZES = [
  { value: "16", label: "128 bits (16 bytes)" },
  { value: "24", label: "192 bits (24 bytes)" },
  { value: "32", label: "256 bits (32 bytes)" },
  { value: "48", label: "384 bits (48 bytes)" },
  { value: "64", label: "512 bits (64 bytes)" },
] as const;

const KEY_FORMATS = [
  { value: "hex", label: "Hex" },
  { value: "base64", label: "Base64" },
  { value: "base64url", label: "Base64URL" },
] as const satisfies readonly { value: KeyFormat; label: string }[];

/** Random string and secret key generator with chosen characters, length and a plain strength note. */
const RandomStringGenerator = () => {
  const hydrated = useHydrated();
  const [mode, setMode] = useState<"string" | "key">("string");
  const [sets, setSets] = useState<CharacterSet[]>([
    "upper",
    "lower",
    "digits",
  ]);
  const [extra, setExtra] = useState("");
  const [skipLookAlikes, setSkipLookAlikes] = useState(false);
  const [length, setLength] = useState(32);
  const [count, setCount] = useState(5);
  const [keySize, setKeySize] =
    useState<(typeof KEY_SIZES)[number]["value"]>("32");
  const [keyFormat, setKeyFormat] = useState<KeyFormat>("hex");
  const [round, setRound] = useState(0);

  const alphabet = useMemo(
    () => buildAlphabet(sets, extra, skipLookAlikes),
    [sets, extra, skipLookAlikes],
  );
  const strings = useMemo(() => {
    // Listing the round makes the button draw new values with the same options.
    void round;
    if (!hydrated || (mode === "string" && !alphabet.length)) return [];
    return mode === "string"
      ? generateStrings(alphabet, length, count)
      : generateKeys(Number(keySize), keyFormat, count);
  }, [hydrated, mode, alphabet, length, count, keySize, keyFormat, round]);
  const bits =
    mode === "string"
      ? entropyBits(alphabet.length, length)
      : Number(keySize) * 8;

  /** Adds or removes one set of characters. */
  const toggleSet = (set: CharacterSet) =>
    setSets((current) =>
      current.includes(set)
        ? current.filter((item) => item !== set)
        : [...current, set],
    );

  return (
    <div className="space-y-5">
      <OptionBar>
        <SegmentedControl
          label="What to make"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        {mode === "string" ? (
          <WholeNumberInput
            label="Length"
            value={length}
            min={1}
            max={MAX_LENGTH}
            onChange={setLength}
          />
        ) : (
          <>
            <InlineSelect
              label="Size"
              value={keySize}
              options={KEY_SIZES}
              onChange={setKeySize}
            />
            <InlineSelect
              label="Format"
              value={keyFormat}
              options={KEY_FORMATS}
              onChange={setKeyFormat}
            />
          </>
        )}
        <WholeNumberInput
          label="How many"
          value={count}
          min={1}
          max={MAX_COUNT}
          onChange={setCount}
        />
        <Button
          size="sm"
          className="ml-auto"
          onClick={() => setRound((current) => current + 1)}
        >
          <RefreshCw aria-hidden="true" />
          Generate
        </Button>
      </OptionBar>

      {mode === "string" && (
        <div className="grid items-end gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
          <fieldset className="flex flex-wrap gap-x-4 gap-y-2 sm:pb-2.5">
            <legend className="sr-only">Characters to use</legend>
            {SETS.map(({ value, label }) => (
              <Checkbox
                key={value}
                label={label}
                checked={sets.includes(value)}
                onChange={() => toggleSet(value)}
              />
            ))}
            <Checkbox
              label="Skip look-alikes (0 O 1 l I)"
              checked={skipLookAlikes}
              onChange={(event) => setSkipLookAlikes(event.target.checked)}
            />
          </fieldset>
          <TextField
            label="Extra characters"
            value={extra}
            onChange={setExtra}
            placeholder="e.g. _-"
            spellCheck={false}
            autoCapitalize="off"
          />
        </div>
      )}

      <OutputPanel
        id="random-output"
        label={mode === "string" ? "Strings" : "Keys"}
        value={strings.join("\n")}
        filename={mode === "string" ? "strings.txt" : "keys.txt"}
        mime="text/plain"
        placeholder={
          alphabet.length
            ? "Results appear here"
            : "Choose at least one kind of character"
        }
      />

      {strings.length > 0 && (
        <p role="status" className="text-sm text-muted">
          Each one has{" "}
          <span className="font-medium text-foreground">
            {formatCount(bits)} bits
          </span>{" "}
          of randomness: {describeStrength(bits)}.
        </p>
      )}
    </div>
  );
};

export default RandomStringGenerator;
