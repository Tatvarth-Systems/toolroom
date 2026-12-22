"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { InlineSelect } from "@/tools/data/_table/controls";
import { OutputPanel } from "@/tools/data/_table/output-panel";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";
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
  generatePassphrase,
  MAX_COUNT,
  MAX_WORDS,
  MIN_WORDS,
  passphraseBits,
  type PassphraseOptions,
  type Separator,
} from "./logic";

const SEPARATORS = [
  { value: "-", label: "Hyphen (-)" },
  { value: " ", label: "Space" },
  { value: ".", label: "Full stop (.)" },
  { value: "_", label: "Underscore (_)" },
] as const satisfies readonly { value: Separator; label: string }[];

/** Loads the word list in the browser only, so the server bundle never carries it. */
const loadWords = () => (import.meta.env.SSR ? null : import("./words"));

/** Passphrase generator: random words that are easy to remember and slow to guess. */
const PassphraseGenerator = () => {
  const list = useBrowserModule(loadWords);
  const [options, setOptions] = useState<PassphraseOptions>({
    words: 6,
    separator: "-",
    capitals: false,
    digit: false,
  });
  const [count, setCount] = useState(1);
  const [round, setRound] = useState(0);

  const phrases = useMemo(() => {
    // Listing the round makes the button draw new words with the same options.
    void round;
    return list
      ? Array.from({ length: count }, () =>
          generatePassphrase(list.WORDS, options),
        )
      : [];
  }, [list, options, count, round]);
  const bits = passphraseBits(options);

  /** Changes some of the options. */
  const change = (next: Partial<PassphraseOptions>) =>
    setOptions((current) => ({ ...current, ...next }));

  const newButton = (
    <Button size="sm" onClick={() => setRound((current) => current + 1)}>
      <RefreshCw aria-hidden="true" />
      {count > 1 ? "New passphrases" : "New passphrase"}
    </Button>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-5">
        <LengthSlider
          label="Words"
          value={options.words}
          min={MIN_WORDS}
          max={MAX_WORDS}
          onChange={(words) => change({ words })}
        />
        <InlineSelect
          label="Between words"
          value={options.separator}
          options={SEPARATORS}
          onChange={(separator) => change({ separator })}
        />
        <div className="flex flex-wrap gap-x-5 gap-y-2.5">
          <Checkbox
            label="Start words with a capital"
            checked={options.capitals}
            onChange={(event) => change({ capitals: event.target.checked })}
          />
          <Checkbox
            label="Add a digit"
            checked={options.digit}
            onChange={(event) => change({ digit: event.target.checked })}
          />
        </div>
        <WholeNumberInput
          label="How many"
          value={count}
          min={1}
          max={MAX_COUNT}
          onChange={setCount}
        />
      </div>

      <div className="space-y-5">
        {count > 1 ? (
          <>
            <OutputPanel
              id="passphrases"
              label="Passphrases"
              value={phrases.join("\n")}
              filename="passphrases.txt"
              mime="text/plain"
              placeholder="Loading the word list…"
            />
            {newButton}
          </>
        ) : (
          <SecretDisplay label="Your passphrase" value={phrases[0] ?? ""}>
            <CopyButton value={phrases[0] ?? ""} label="Copy passphrase" />
            {newButton}
          </SecretDisplay>
        )}
        <div className="space-y-2">
          <StrengthMeter level={levelFromBits(bits)} note={`${bits} bits`} />
          <p className="text-sm text-muted">
            At 10 billion guesses a second, by someone who knows the word list
            and your settings, finding it would take{" "}
            {describeDuration(secondsToGuess(bits, FAST_GUESSES))} on average.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PassphraseGenerator;
