"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { numberLocale } from "@/lib/money";
import { useHydrated } from "@/lib/use-hydrated";
import { OutputPanel } from "@/tools/data/_table/output-panel";
import { WholeNumberInput } from "@/tools/developer/_kit/whole-number-input";

import { LengthSlider } from "../_kit/length-slider";
import { SecretDisplay } from "../_kit/secret-display";
import { SecretField } from "../_kit/secret-field";
import {
  generatePins,
  MAX_COUNT,
  MAX_LENGTH,
  MIN_LENGTH,
  pinProblems,
} from "./logic";

/** Checks a PIN the visitor already uses against the patterns people try first. */
const PinCheck = () => {
  const [pin, setPin] = useState("");
  const typed = pin.trim();
  const error =
    typed && !/^\d+$/.test(typed)
      ? "A PIN has digits only."
      : typed.length > MAX_LENGTH
        ? `Type at most ${MAX_LENGTH} digits.`
        : undefined;
  const ready = !error && typed.length >= MIN_LENGTH;
  const problems = ready ? pinProblems(typed) : [];

  return (
    <section
      aria-label="Check a PIN"
      className="space-y-3 rounded-lg border border-border p-4"
    >
      <SecretField
        label="Check a PIN you already use"
        value={pin}
        onChange={setPin}
        numeric
        error={error}
        hint="It stays on this page and isn't stored."
      />
      {ready && (
        <div role="status" className="text-sm">
          {problems.length ? (
            <>
              <p className="font-medium text-danger">Easy to guess</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            </>
          ) : (
            <p>
              <span className="font-medium text-success">
                No common pattern found.
              </span>{" "}
              Make sure it isn&apos;t part of your phone, vehicle or house
              number either.
            </p>
          )}
        </div>
      )}
    </section>
  );
};

/** PIN generator that skips birthdays, runs and other first guesses, with a check for existing PINs. */
const PinGenerator = () => {
  const hydrated = useHydrated();
  const [length, setLength] = useState(4);
  const [count, setCount] = useState(1);
  const [avoid, setAvoid] = useState(true);
  const [round, setRound] = useState(0);

  const pins = useMemo(() => {
    // Listing the round makes the button draw new PINs with the same options.
    void round;
    return hydrated ? generatePins(length, count, avoid) : [];
  }, [hydrated, length, count, avoid, round]);

  const newButton = (
    <Button size="sm" onClick={() => setRound((current) => current + 1)}>
      <RefreshCw aria-hidden="true" />
      {count > 1 ? "New PINs" : "New PIN"}
    </Button>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-5">
        <LengthSlider
          label="Digits"
          value={length}
          min={MIN_LENGTH}
          max={MAX_LENGTH}
          onChange={setLength}
        />
        <Checkbox
          label="Avoid birthdays, runs and other easy guesses"
          checked={avoid}
          onChange={(event) => setAvoid(event.target.checked)}
        />
        <div>
          <WholeNumberInput
            label="How many"
            value={count}
            min={1}
            max={MAX_COUNT}
            onChange={setCount}
          />
        </div>
        <PinCheck />
      </div>

      <div className="space-y-5">
        {count > 1 ? (
          <>
            <OutputPanel
              id="pins"
              label="PINs, all different"
              value={pins.join("\n")}
              filename="pins.txt"
              mime="text/plain"
              placeholder="PINs appear here"
            />
            {newButton}
          </>
        ) : (
          <SecretDisplay label="Your PIN" value={pins[0] ?? ""}>
            <CopyButton value={pins[0] ?? ""} label="Copy PIN" />
            {newButton}
          </SecretDisplay>
        )}
        <p className="text-sm text-muted">
          {(10 ** length).toLocaleString(numberLocale())} PINs of this length
          are possible. A PIN is only safe where wrong tries are limited, as on
          a bank card or a phone.
        </p>
      </div>
    </div>
  );
};

export default PinGenerator;
