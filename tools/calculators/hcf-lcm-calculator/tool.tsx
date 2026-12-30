"use client";

import { useMemo, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";
import { numberLocale } from "@/lib/money";

import { calculateHcfLcm, readWholeNumbers, writeFactors } from "./logic";

/** HCF and LCM calculator that shows the prime factor method. */
const HcfLcmCalculator = () => {
  const [text, setText] = useState("12, 18, 30");
  const { numbers, error, result } = useMemo(() => {
    const read = readWholeNumbers(text);
    return {
      ...read,
      result: read.numbers && calculateHcfLcm(read.numbers),
    };
  }, [text]);

  return (
    <CalculatorLayout
      inputs={
        <>
          <TextField
            label="Whole numbers"
            value={text}
            onChange={setText}
            error={error}
            hint="Two or more, separated by commas or spaces"
            inputMode="text"
          />
          <FigureActions onClear={() => setText("")} />
        </>
      }
      results={
        result && numbers ? (
          <>
            <ResultHero
              label="HCF (GCD)"
              value={result.hcf.toLocaleString(numberLocale())}
              note={
                result.hcf === BigInt(1)
                  ? "No factor except 1 divides them all"
                  : "The largest number that divides them all"
              }
            />
            <ResultHero
              label="LCM"
              value={result.lcm.toLocaleString(numberLocale())}
              note="The smallest number they all divide into"
            />
            <ResultRows
              rows={result.factors.map(({ value, primes }) => ({
                label: value.toLocaleString(numberLocale()),
                value:
                  primes.length === 1 && primes[0].power === 1
                    ? "Prime"
                    : writeFactors(primes),
              }))}
            />
            <CopyButton
              value={`HCF: ${result.hcf}\nLCM: ${result.lcm}`}
              label="Copy both"
            />
          </>
        ) : (
          <ResultEmpty>Enter two or more whole numbers</ResultEmpty>
        )
      }
      working={result && <Working steps={result.steps} />}
    />
  );
};

export default HcfLcmCalculator;
