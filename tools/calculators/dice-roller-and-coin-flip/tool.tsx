"use client";

import { useState } from "react";
import { Coins, Dices } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { useFigures } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber } from "@/lib/money";
import { cn } from "@/lib/utils";

import {
  DICE,
  flipCoins,
  MOST_COINS,
  MOST_DICE,
  PIPS,
  rollDice,
} from "./logic";

const MODES = [
  { value: "dice", label: "Dice" },
  { value: "coin", label: "Coin" },
] as const;

const KINDS = DICE.map((faces) => ({
  value: String(faces),
  label: `d${faces}`,
}));

/** One die: pips for an ordinary six-sided die, a number for the rest. */
const Die = ({ value, faces }: { value: number; faces: number }) => (
  <li
    aria-label={String(value)}
    className="grid size-16 place-items-center rounded-xl border border-border-strong bg-surface shadow-[0_2px_0_var(--border-strong)]"
  >
    {faces === 6 ? (
      <span aria-hidden="true" className="grid size-11 grid-cols-3">
        {Array.from({ length: 9 }, (_, cell) => (
          <span key={cell} className="grid place-items-center">
            {PIPS[value].includes(cell) && (
              <span className="size-2.5 rounded-full bg-foreground" />
            )}
          </span>
        ))}
      </span>
    ) : (
      <span aria-hidden="true" className="font-mono text-2xl font-semibold">
        {value}
      </span>
    )}
  </li>
);

/** One coin, showing H or T. */
const Coin = ({ heads }: { heads: boolean }) => (
  <li
    aria-label={heads ? "Heads" : "Tails"}
    className={cn(
      "grid size-12 place-items-center rounded-full border-2 text-lg font-semibold",
      heads
        ? "border-accent bg-accent-soft text-accent"
        : "border-border-strong bg-surface text-muted",
    )}
  >
    <span aria-hidden="true">{heads ? "H" : "T"}</span>
  </li>
);

/** Rolls dice and flips coins, keeping a count for the visit. */
const DiceRollerAndCoinFlip = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("dice");
  const [faces, setFaces] = useState("6");
  const { figure } = useFigures({ dice: "2", coins: "1" });
  const [roll, setRoll] = useState<{ faces: number; values: number[] }>();
  const [totals, setTotals] = useState<number[]>([]);
  const [flip, setFlip] = useState<boolean[]>();
  const [tally, setTally] = useState({ heads: 0, tails: 0 });

  const dice = figure("dice", { min: 1, max: MOST_DICE, integer: true });
  const coins = figure("coins", { min: 1, max: MOST_COINS, integer: true });
  const isDice = mode === "dice";
  const count = isDice ? dice.number : coins.number;
  const total = roll?.values.reduce((sum, value) => sum + value, 0) ?? 0;
  const heads = flip?.filter(Boolean).length ?? 0;
  const flips = tally.heads + tally.tails;

  /** Rolls the dice or flips the coins that are chosen. */
  const play = () => {
    if (!count) return;
    if (isDice) {
      const values = rollDice(count, Number(faces));
      const sum = values.reduce((a, b) => a + b, 0);
      setRoll({ faces: Number(faces), values });
      setTotals((current) => [sum, ...current].slice(0, 10));
      return;
    }
    const sides = flipCoins(count);
    const up = sides.filter(Boolean).length;
    setFlip(sides);
    setTally((current) => ({
      heads: current.heads + up,
      tails: current.tails + sides.length - up,
    }));
  };

  return (
    <CalculatorLayout
      inputs={
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            play();
          }}
        >
          <SegmentedControl
            label="Dice or coin"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          {isDice ? (
            <>
              <div className="space-y-1.5">
                <p className="text-sm font-medium">Kind of dice</p>
                <SegmentedControl
                  label="Kind of dice"
                  options={KINDS}
                  value={faces}
                  onChange={setFaces}
                  className="flex-wrap"
                />
              </div>
              <NumberField
                label="How many dice"
                className="max-w-48"
                {...dice.props}
              />
            </>
          ) : (
            <NumberField
              label="How many coins"
              className="max-w-48"
              {...coins.props}
            />
          )}
          <Button type="submit" size="lg" disabled={!count}>
            {isDice ? (
              <Dices aria-hidden="true" />
            ) : (
              <Coins aria-hidden="true" />
            )}
            {isDice ? "Roll" : "Flip"}
          </Button>
        </form>
      }
      results={
        isDice ? (
          roll ? (
            <>
              <ResultHero
                label={
                  roll.values.length === 1
                    ? "You rolled"
                    : `Total of ${roll.values.length}d${roll.faces}`
                }
                value={formatNumber(total)}
              />
              <ul className="flex flex-wrap gap-3">
                {roll.values.map((value, index) => (
                  <Die key={index} value={value} faces={roll.faces} />
                ))}
              </ul>
              {totals.length > 1 && (
                <ResultRows
                  rows={[
                    {
                      label: "Earlier, newest first",
                      value: totals.slice(1).join(", "),
                    },
                  ]}
                />
              )}
            </>
          ) : (
            <ResultEmpty>Press Roll</ResultEmpty>
          )
        ) : flip ? (
          <>
            <ResultHero
              label={
                flip.length === 1 ? "It landed on" : `${flip.length} coins`
              }
              value={
                flip.length === 1
                  ? heads
                    ? "Heads"
                    : "Tails"
                  : `${heads} heads, ${flip.length - heads} tails`
              }
            />
            <ul className="flex max-h-72 flex-wrap gap-2 overflow-y-auto">
              {flip.map((side, index) => (
                <Coin key={index} heads={side} />
              ))}
            </ul>
            <ResultRows
              rows={[
                { label: "Flips so far", value: formatNumber(flips) },
                {
                  label: "Heads so far",
                  value: `${formatNumber(tally.heads)} (${Math.round((tally.heads / flips) * 100)}%)`,
                },
                { label: "Tails so far", value: formatNumber(tally.tails) },
              ]}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFlip(undefined);
                setTally({ heads: 0, tails: 0 });
              }}
            >
              Start the count again
            </Button>
          </>
        ) : (
          <ResultEmpty>Press Flip</ResultEmpty>
        )
      }
    />
  );
};

export default DiceRollerAndCoinFlip;
