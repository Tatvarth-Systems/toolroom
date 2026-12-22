"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";
import { useHydrated } from "@/lib/use-hydrated";
import { OutputPanel } from "@/tools/data/_table/output-panel";
import { WholeNumberInput } from "@/tools/developer/_kit/whole-number-input";

import {
  describeDuration,
  FAST_GUESSES,
  levelFromBits,
  secondsToGuess,
} from "../_kit/guess-time";
import { LengthSlider } from "../_kit/length-slider";
import { SecretDisplay } from "../_kit/secret-display";
import { StrengthMeter } from "../_kit/strength-meter";
import {
  COMMON_SYMBOLS,
  generatePasswords,
  MAX_COUNT,
  MAX_LENGTH,
  MIN_LENGTH,
  passwordBits,
  type CharacterSet,
  type PasswordOptions,
} from "./logic";

const SETS = [
  { value: "upper", label: "Capitals (A–Z)" },
  { value: "lower", label: "Small letters (a–z)" },
  { value: "digits", label: "Digits (0–9)" },
  { value: "symbols", label: "Symbols" },
] as const satisfies readonly { value: CharacterSet; label: string }[];

const START: PasswordOptions = {
  length: 16,
  sets: ["upper", "lower", "digits", "symbols"],
  commonSymbols: false,
  skipLookAlikes: false,
  exclude: "",
};

/** Ready settings for the jobs people most often need a password for. */
const PRESETS: readonly { label: string; options: PasswordOptions }[] = [
  { label: "Most accounts", options: START },
  {
    label: "Fussy website",
    options: { ...START, length: 12, commonSymbols: true },
  },
  {
    label: "Wi-Fi or TV, easy to type",
    options: {
      ...START,
      length: 16,
      sets: ["lower", "digits"],
      skipLookAlikes: true,
    },
  },
  { label: "Extra long", options: { ...START, length: 32 } },
];

/** Password generator with ready presets, site rules and an honest strength figure. */
const PasswordGenerator = () => {
  const hydrated = useHydrated();
  const [options, setOptions] = useState(START);
  const [count, setCount] = useState(1);
  const [round, setRound] = useState(0);

  const passwords = useMemo(() => {
    // Listing the round makes the button draw new passwords with the same options.
    void round;
    return hydrated ? generatePasswords(options, count).filter(Boolean) : [];
  }, [hydrated, options, count, round]);
  const bits = useMemo(() => passwordBits(options), [options]);

  /** Changes some of the options. */
  const change = (next: Partial<PasswordOptions>) =>
    setOptions((current) => ({ ...current, ...next }));

  /** Adds or removes one kind of character. */
  const toggleSet = (set: CharacterSet) =>
    change({
      sets: options.sets.includes(set)
        ? options.sets.filter((item) => item !== set)
        : [...options.sets, set],
    });

  const newButton = (
    <Button size="sm" onClick={() => setRound((current) => current + 1)}>
      <RefreshCw aria-hidden="true" />
      {count > 1 ? "New passwords" : "New password"}
    </Button>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Presets">
          {PRESETS.map(({ label, options: preset }) => (
            <Button
              key={label}
              variant="secondary"
              size="sm"
              onClick={() => setOptions(preset)}
            >
              {label}
            </Button>
          ))}
        </div>
        <LengthSlider
          label="Length"
          value={options.length}
          min={MIN_LENGTH}
          max={MAX_LENGTH}
          onChange={(length) => change({ length })}
        />
        <fieldset className="grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-medium">Use</legend>
          {SETS.map(({ value, label }) => (
            <Checkbox
              key={value}
              label={label}
              checked={options.sets.includes(value)}
              onChange={() => toggleSet(value)}
            />
          ))}
          <Checkbox
            label="Skip look-alikes (0 O 1 l I)"
            checked={options.skipLookAlikes}
            onChange={(event) =>
              change({ skipLookAlikes: event.target.checked })
            }
          />
          <Checkbox
            label={
              <>
                Only <code className="font-mono">{COMMON_SYMBOLS}</code>
              </>
            }
            aria-label="Only symbols that most websites accept"
            disabled={!options.sets.includes("symbols")}
            checked={options.commonSymbols}
            onChange={(event) =>
              change({ commonSymbols: event.target.checked })
            }
          />
        </fieldset>
        <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
          <TextField
            label="Leave out these characters"
            value={options.exclude}
            onChange={(exclude) => change({ exclude })}
            placeholder="e.g. & < %"
            spellCheck={false}
            autoCapitalize="off"
          />
          <WholeNumberInput
            label="How many"
            value={count}
            min={1}
            max={MAX_COUNT}
            onChange={setCount}
          />
        </div>
      </div>

      <div className="space-y-5">
        {count > 1 ? (
          <>
            <OutputPanel
              id="passwords"
              label="Passwords"
              value={passwords.join("\n")}
              filename="passwords.txt"
              mime="text/plain"
              placeholder="Choose at least one kind of character"
            />
            {newButton}
          </>
        ) : (
          <SecretDisplay label="Your password" value={passwords[0] ?? ""}>
            <CopyButton value={passwords[0] ?? ""} label="Copy password" />
            {newButton}
          </SecretDisplay>
        )}
        {bits > 0 ? (
          <div className="space-y-2">
            <StrengthMeter level={levelFromBits(bits)} note={`${bits} bits`} />
            <p className="text-sm text-muted">
              At 10 billion guesses a second, finding it would take{" "}
              {describeDuration(secondsToGuess(bits, FAST_GUESSES))} on average.
            </p>
          </div>
        ) : (
          <p role="alert" className="text-sm text-danger">
            There are too few characters left to choose from. Tick at least one
            kind, or leave out fewer.
          </p>
        )}
      </div>
    </div>
  );
};

export default PasswordGenerator;
