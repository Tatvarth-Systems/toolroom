"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import {
  formatNumber,
  readNumber,
  formatRupees as rupees,
  type NumberRules,
} from "@/lib/money";

import {
  awardTender,
  isWithin,
  LOCAL_BAND,
  MSE_BAND,
  rankBids,
  type Bid,
  type Reason,
} from "./logic";

const MOST_BIDS = 15;
const KINDS = [
  { value: "neither", label: "Neither" },
  { value: "mse", label: "MSE" },
  { value: "local", label: "Class-I local supplier" },
  { value: "both", label: "MSE and Class-I local" },
] as const;

type Kind = (typeof KINDS)[number]["value"];
type Row = { price: string; loading: string; kind: Kind; refuses: boolean };

const BLANK: Row = { price: "", loading: "", kind: "neither", refuses: false };
const EXAMPLE: Row[] = [
  { ...BLANK, price: "9600", loading: "400" },
  { ...BLANK, price: "11000", kind: "local" },
  { ...BLANK, price: "11200", kind: "mse" },
  { ...BLANK, price: "11300", loading: "200", kind: "local" },
];
const REASONS: Readonly<Record<Reason, string>> = {
  l1: "L1",
  mse: "MSE",
  local: "Local",
  balance: "L1, rest",
};

/** Names a bidder by a letter, so that no firm has to be named. */
const nameOf = (index: number) => `Bidder ${String.fromCharCode(65 + index)}`;

/** Reads a figure, with limits written the Indian way. */
const read = (text: string, rules: NumberRules = {}) =>
  readNumber(text, { locale: "en-IN", max: 1e12, ...rules });

/** Ranks bids with loading and finds who may match L1 under India's purchase preferences. */
const TenderL1Comparison = () => {
  const [rows, setRows] = useState(EXAMPLE);
  const [amount, setAmount] = useState("50");
  const [split, setSplit] = useState("yes");
  const [isWhole, setIsWhole] = useState(true);
  const [hasMse, setHasMse] = useState(true);
  const [hasLocal, setHasLocal] = useState(true);

  /** Changes one part of one bid. */
  const change = (index: number, part: Partial<Row>) =>
    setRows((current) =>
      current.map((row, at) => (at === index ? { ...row, ...part } : row)),
    );
  const quantity = read(amount, { exclusiveMin: true, integer: isWhole });
  const checked = rows.map(({ price, loading }) => ({
    price: read(price, { exclusiveMin: true }),
    loading: read(loading, { min: -1e12 }),
  }));
  const isReady =
    rows.length > 1 &&
    quantity.value !== undefined &&
    checked.every(
      ({ price, loading }) => price.value !== undefined && !loading.error,
    );
  const bids: Bid[] = isReady
    ? rows.map(({ kind, refuses }, index) => ({
        id: nameOf(index),
        price:
          checked[index].price.value! + (checked[index].loading.value ?? 0),
        isMse: hasMse && (kind === "mse" || kind === "both"),
        isLocal: hasLocal && (kind === "local" || kind === "both"),
        refuses,
      }))
    : [];
  const isLow = bids.some(({ price }) => price <= 0);
  const ranked = isLow ? [] : rankBids(bids);
  const awards = awardTender(ranked, {
    quantity: quantity.value ?? 0,
    isDivisible: split === "yes",
    isWhole,
  });
  const lowest = ranked[0];
  const matched = awards.filter(({ reason }) => /mse|local/.test(reason));
  /** Says why a bidder may match, or by how much the price is too high. */
  const standing = ({ price, isMse, isLocal, refuses }: Bid) => {
    if (price === lowest.price) return "";
    const isInside =
      (isMse && isWithin(price, lowest.price, MSE_BAND)) ||
      (isLocal && isWithin(price, lowest.price, LOCAL_BAND));
    if (!isMse && !isLocal) return "No preference";
    if (!isInside) return "Outside the band";
    return refuses ? "Refused to match" : "Within the band";
  };
  const checks: Check[] = lowest
    ? [
        ...(ranked[1]?.price === lowest.price
          ? [
              {
                level: "missing" as const,
                text: "Two bids share the lowest price. The tender says how to choose between them. This page takes the one entered first.",
              },
            ]
          : []),
        ...(new Set(matched.map(({ id }) => id)).size < matched.length
          ? [
              {
                level: "advice" as const,
                text: "One bidder gets both shares, as an MSE and as a local supplier. The Goods Manual of 2024 provides for this.",
              },
            ]
          : []),
        ...(matched.length
          ? [
              {
                level: "advice" as const,
                text: `The shares hold only when each bidder agrees in writing to ${rupees(lowest.price)}. Tick “Won't match” for one that refuses.`,
              },
            ]
          : []),
      ]
    : [];
  const summary = awards.map(
    ({ id, quantity: given, reason }) =>
      `${id}: ${formatNumber(given, 3)} (${REASONS[reason]})`,
  );

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Quantity"
                value={amount}
                error={quantity.error}
                onChange={setAmount}
              />
              <SelectField
                label="Can the order be split?"
                value={split}
                onChange={setSplit}
                options={[
                  { value: "yes", label: "Yes, divisible" },
                  { value: "no", label: "No, one supplier" },
                ]}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Checkbox
                checked={isWhole}
                onChange={(event) => setIsWhole(event.target.checked)}
                label="Whole units only"
              />
              <Checkbox
                checked={hasMse}
                onChange={(event) => setHasMse(event.target.checked)}
                label="MSE preference applies (not in works contracts)"
              />
              <Checkbox
                checked={hasLocal}
                onChange={(event) => setHasLocal(event.target.checked)}
                label="Local supplier preference applies"
              />
            </div>
            <section aria-label="Bids" className="space-y-4">
              {rows.map((row, index) => (
                <div
                  key={index}
                  role="group"
                  aria-label={nameOf(index)}
                  className="space-y-3 rounded-card border border-border p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-sans text-sm font-medium tracking-normal">
                      {nameOf(index)}
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${nameOf(index)}`}
                      onClick={() =>
                        setRows(rows.filter((_, at) => at !== index))
                      }
                    >
                      <X aria-hidden="true" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 items-start gap-3">
                    <NumberField
                      label="Price a unit"
                      prefix="₹"
                      value={row.price}
                      error={checked[index].price.error}
                      onChange={(price) => change(index, { price })}
                    />
                    <NumberField
                      label="Loading a unit"
                      prefix="₹"
                      value={row.loading}
                      error={checked[index].loading.error}
                      onChange={(loading) => change(index, { loading })}
                    />
                  </div>
                  <SelectField
                    label="The bidder is"
                    value={row.kind}
                    onChange={(kind) => change(index, { kind: kind as Kind })}
                    options={KINDS}
                  />
                  {row.kind !== "neither" && (
                    <Checkbox
                      checked={row.refuses}
                      onChange={(event) =>
                        change(index, { refuses: event.target.checked })
                      }
                      label="Won't match the L1 price"
                    />
                  )}
                </div>
              ))}
              <Button
                variant="secondary"
                size="sm"
                disabled={rows.length >= MOST_BIDS}
                onClick={() => setRows([...rows, BLANK])}
              >
                <Plus aria-hidden="true" />
                Add bidder
              </Button>
            </section>
            <FigureActions
              onClear={() => {
                setRows([BLANK, BLANK]);
                setAmount("");
              }}
            />
          </>
        }
        results={
          lowest ? (
            <>
              <ResultHero
                label="Lowest price, L1"
                value={lowest.id}
                note={`${rupees(lowest.price)} a unit, loaded`}
              />
              <FigureTable
                caption="Who gets what"
                head={["Bidder", "Quantity", "Why"]}
                rows={awards.map(({ id, quantity: given, reason }) => [
                  id,
                  formatNumber(given, 3),
                  REASONS[reason],
                ])}
                note={`Everyone is paid ${rupees(lowest.price)}. Order value: ${rupees(lowest.price * quantity.value!)}.`}
              />
              <CheckList checks={checks} />
              <CopyButton label="Copy the result" value={summary.join("\n")} />
            </>
          ) : (
            <ResultEmpty>
              {isLow
                ? "A loaded price must be above zero"
                : "Enter the quantity and at least two prices"}
            </ResultEmpty>
          )
        }
      />
      {lowest && (
        <FigureTable
          caption="Ranking"
          head={["Rank", "Bidder", "Loaded price", "Above L1", "Preference"]}
          rows={ranked.map((bid, index) => [
            `L${index + 1}`,
            bid.id,
            rupees(bid.price),
            `${formatNumber((bid.price / lowest.price - 1) * 100, 2)}%`,
            standing(bid) || "–",
          ])}
          note={`MSEs may match up to L1 + ${MSE_BAND}%, Class-I local suppliers up to L1 + ${LOCAL_BAND}%. A help for the committee: the tender document and your purchase manual decide.`}
        />
      )}
    </div>
  );
};

export default TenderL1Comparison;
